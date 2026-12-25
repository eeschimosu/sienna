/*
  The server half of Pro: Stripe Checkout in, signed licence key out. Nothing is stored here. Stripe
  keeps the order, and the key is signed again from it whenever the buyer comes back.

  Sales open only when all three are set: PRO_SALES ("open", or "test" with a test key),
  STRIPE_SECRET_KEY of the same kind, and PRO_SIGNING_KEY (Ed25519, PKCS #8, base64).
*/
import { PRO_PLANS, SUITE_PASS, type SuiteApp } from "./pro";

export interface ProEnv {
  PRO_SALES?: string;
  STRIPE_SECRET_KEY?: string;
  PRO_SIGNING_KEY?: string;
}

export interface ProLicence {
  v: 1;
  app: SuiteApp | "suite";
  /** First 16 hex digits of the hashed Stripe session, enough for support to find the order. */
  order: string;
  issued: number;
  expires?: number;
  test?: true;
}

const KEY_KIND = { open: /^[sr]k_live_/, test: /^[sr]k_test_/ };
const RENEWAL_GRACE_S = 7 * 86_400;

export function saleState(env: ProEnv): "open" | "test" | "closed" {
  const sale = env.PRO_SALES?.trim();
  if ((sale !== "open" && sale !== "test") || !env.PRO_SIGNING_KEY?.trim()) return "closed";
  return KEY_KIND[sale].test(env.STRIPE_SECRET_KEY?.trim() ?? "") ? sale : "closed";
}

const json = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });

const base64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");

/** `payload.signature`, both base64url. The apps check it offline with the public half of the key. */
export async function signLicence(licence: ProLicence, signingKey: string): Promise<string> {
  const pkcs8 = Uint8Array.from(atob(signingKey.trim()), (char) => char.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", pkcs8, { name: "Ed25519" }, false, ["sign"]);
  const payload = base64url(new TextEncoder().encode(JSON.stringify(licence)));
  const signature = await crypto.subtle.sign({ name: "Ed25519" }, key, new TextEncoder().encode(payload));
  return `${payload}.${base64url(new Uint8Array(signature))}`;
}

interface StripeSession {
  id: string;
  created: number;
  livemode: boolean;
  payment_status: string;
  metadata?: { iglustar_pro?: string } | null;
  payment_intent?: { latest_charge?: { refunded?: boolean } | null } | null;
  subscription?: { status: string; items: { data: { current_period_end?: number }[] } } | null;
}

/** Null when the order earns no licence: unpaid, refunded, ended, or for something else entirely. */
export async function licenceFor(session: StripeSession): Promise<ProLicence | null> {
  const app = session.metadata?.iglustar_pro ?? "";
  if (session.payment_status !== "paid" || (app !== "suite" && !Object.keys(PRO_PLANS).includes(app))) return null;
  if (session.payment_intent?.latest_charge?.refunded) return null;
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(session.id)));
  const licence: ProLicence = {
    v: 1,
    app: app as ProLicence["app"],
    order: Array.from(digest.slice(0, 8), (byte) => byte.toString(16).padStart(2, "0")).join(""),
    issued: session.created,
  };
  if (!session.livemode) licence.test = true;
  if (app !== "suite") return licence;
  // While a renewal payment fails the period has already moved on, so only a paid-up year counts
  const { subscription } = session;
  const paidUntil = subscription?.status === "active" ? subscription.items.data[0]?.current_period_end : undefined;
  return paidUntil ? { ...licence, expires: paidUntil + RENEWAL_GRACE_S } : null;
}

async function readBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const body: unknown = await request.json();
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** Answers /api/pro, /api/pro/checkout and /api/pro/license. Null for any other path. */
export async function handlePro(
  request: Request,
  env: ProEnv,
  app: SuiteApp,
  siteUrl: string,
  fetchImpl: (url: string, init: RequestInit) => Promise<Response> = (url, init) => fetch(url, init),
): Promise<Response | null> {
  const path = new URL(request.url).pathname;
  if (!["/api/pro", "/api/pro/checkout", "/api/pro/license"].includes(path)) return null;
  const sale = saleState(env);
  if (path === "/api/pro") {
    if (request.method !== "GET" && request.method !== "HEAD") return json({ error: "method_not_allowed" }, 405);
    return json({ sale, currency: "EUR", app: PRO_PLANS[app].priceEur, suite: SUITE_PASS.priceEur });
  }
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  if (sale === "closed") {
    return json({ error: "not_on_sale", message: "Pro is not on sale yet. Nothing was charged." }, 503);
  }

  const body = await readBody(request);
  const stripe = (resource: string, init: RequestInit = {}) =>
    fetchImpl(`https://api.stripe.com/v1/checkout/sessions${resource}`, {
      ...init,
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY?.trim()}` },
    });

  if (path === "/api/pro/license") {
    const refused = json(
      { error: "no_licence", message: "This order has no licence. Write to us if that is wrong." },
      404,
    );
    const id = typeof body.session === "string" ? body.session : "";
    if (!/^cs_(live|test)_[A-Za-z0-9]{20,200}$/.test(id)) return refused;
    const res = await stripe(`/${id}?expand[]=subscription&expand[]=payment_intent.latest_charge`);
    if (res.status === 404) return refused;
    if (!res.ok) {
      return json({ error: "stripe", message: "Stripe did not answer. Your order is safe. Please try again." }, 502);
    }
    const session = (await res.json()) as StripeSession;
    const licence = session.livemode === (sale === "open") ? await licenceFor(session) : null;
    if (!licence) return refused;
    return json({
      key: await signLicence(licence, env.PRO_SIGNING_KEY ?? ""),
      app: licence.app,
      renews: licence.expires ? new Date((licence.expires - RENEWAL_GRACE_S) * 1000).toISOString() : null,
    });
  }

  const suite = body.item === "suite";
  if (!suite && body.item !== "app") return json({ error: "bad_request", message: "Choose Pro or All-Access." }, 400);
  const form = new URLSearchParams({
    mode: suite ? "subscription" : "payment",
    success_url: `${siteUrl}/?pro_session={CHECKOUT_SESSION_ID}#pro`,
    cancel_url: `${siteUrl}/#pro`,
    "metadata[iglustar_pro]": suite ? "suite" : app,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": "eur",
    "line_items[0][price_data][unit_amount]": String((suite ? SUITE_PASS : PRO_PLANS[app]).priceEur * 100),
    "line_items[0][price_data][product_data][name]": suite ? SUITE_PASS.name : `${PRO_PLANS[app].name} Pro`,
  });
  if (suite) form.set("line_items[0][price_data][recurring][interval]", "year");
  const res = await stripe("", { method: "POST", body: form });
  const { url } = res.ok ? ((await res.json()) as { url?: string }) : {};
  return url
    ? json({ url })
    : json({ error: "stripe", message: "Stripe did not answer. Nothing was charged. Please try again." }, 502);
}
