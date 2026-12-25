import assert from "node:assert/strict";
import { describe, it } from "vitest";
import { PRO_PLANS, SUITE_PASS, proSection, type SuiteApp } from "../src/suite-pro/pro";
import { handlePro, saleState } from "../src/suite-pro/pro-worker";

const SITE = "https://flapboard.iglustar.io";
const SESSION = `cs_live_${"a1B2".repeat(8)}`;
const fromBase64url = (text: string) =>
  Uint8Array.from(atob(text.replaceAll("-", "+").replaceAll("_", "/")), (char) => char.charCodeAt(0));

async function openShop() {
  const pair = (await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const pkcs8 = new Uint8Array((await crypto.subtle.exportKey("pkcs8", pair.privateKey)) as ArrayBuffer);
  return {
    publicKey: pair.publicKey,
    env: {
      PRO_SALES: "open",
      STRIPE_SECRET_KEY: ["sk", "live", "x"].join("_"),
      PRO_SIGNING_KEY: btoa(String.fromCharCode(...pkcs8)),
    },
  };
}

const post = (path: string, body: unknown) =>
  new Request(`${SITE}${path}`, { method: "POST", body: JSON.stringify(body) });

const paid = (over: Record<string, unknown> = {}) => ({
  id: SESSION,
  created: 1_800_000_000,
  livemode: true,
  payment_status: "paid",
  metadata: { iglustar_pro: "flapboard" },
  payment_intent: { latest_charge: { refunded: false } },
  subscription: null,
  ...over,
});

describe("Pro", () => {
  it("sells nothing until the switch, a matching Stripe key and the signing key are all set", async () => {
    const { env } = await openShop();
    assert.equal(saleState(env), "open");
    for (const missing of [
      { PRO_SALES: undefined },
      { PRO_SALES: "yes" },
      { PRO_SALES: "test" },
      { STRIPE_SECRET_KEY: undefined },
      { STRIPE_SECRET_KEY: ["sk", "test", "x"].join("_") },
      { PRO_SIGNING_KEY: undefined },
    ]) {
      assert.equal(saleState({ ...env, ...missing }), "closed");
    }
    const never = () => assert.fail("Stripe must not be called while sales are closed");
    const status = await handlePro(new Request(`${SITE}/api/pro`), {}, "flapboard", SITE, never);
    assert.deepEqual(await status!.json(), { sale: "closed", currency: "EUR", app: 19, suite: 49 });
    for (const [path, body] of [
      ["/api/pro/checkout", { item: "app" }],
      ["/api/pro/license", { session: SESSION }],
    ] as const) {
      const res = await handlePro(post(path, body), {}, "flapboard", SITE, never);
      assert.equal(res!.status, 503);
      assert.match(((await res!.json()) as { message: string }).message, /Nothing was charged/);
    }
    assert.equal(await handlePro(new Request(`${SITE}/api/health`), {}, "flapboard", SITE), null);
  });

  it("asks Stripe for the listed price, once for the app and yearly for all of them", async () => {
    const { env } = await openShop();
    const sent: URLSearchParams[] = [];
    const stripe = async (_url: string, init: RequestInit) => {
      sent.push(new URLSearchParams(String(init.body)));
      return Response.json({ url: "https://checkout.stripe.com/c/pay/x" });
    };
    for (const item of ["app", "suite"]) {
      const res = await handlePro(post("/api/pro/checkout", { item, price: 1 }), env, "flapboard", SITE, stripe);
      assert.deepEqual(await res!.json(), { url: "https://checkout.stripe.com/c/pay/x" });
    }
    const pick = (form: URLSearchParams) =>
      ["mode", "metadata[iglustar_pro]", "line_items[0][price_data][unit_amount]", "line_items[0][price_data][recurring][interval]"].map(
        (name) => form.get(name),
      );
    assert.deepEqual(pick(sent[0]!), ["payment", "flapboard", "1900", null]);
    assert.deepEqual(pick(sent[1]!), ["subscription", "suite", "4900", "year"]);
    const wrong = await handlePro(post("/api/pro/checkout", { item: "gold" }), env, "flapboard", SITE, stripe);
    assert.equal(wrong!.status, 400);
    assert.equal(sent.length, 2);
  });

  it("signs a key that the public half accepts, and refuses orders that did not pay for one", async () => {
    const { env, publicKey } = await openShop();
    const ask = async (session: Record<string, unknown>, id = SESSION) =>
      (await handlePro(post("/api/pro/license", { session: id }), env, "flapboard", SITE, async () => Response.json(session)))!;

    const once = (await (await ask(paid())).json()) as { key: string; renews: string | null };
    const [payload, signature] = once.key.split(".") as [string, string];
    const signed = new TextEncoder().encode(payload);
    assert.ok(await crypto.subtle.verify({ name: "Ed25519" }, publicKey, fromBase64url(signature), signed));
    const licence = JSON.parse(new TextDecoder().decode(fromBase64url(payload))) as Record<string, unknown>;
    assert.equal(licence.app, "flapboard");
    assert.equal(licence.expires, undefined);
    assert.equal(once.renews, null);
    assert.ok(!JSON.stringify(licence).includes(SESSION));

    const year = (status: string) =>
      paid({
        metadata: { iglustar_pro: "suite" },
        payment_intent: null,
        subscription: { status, items: { data: [{ current_period_end: 1_831_536_000 }] } },
      });
    const suite = (await (await ask(year("active"))).json()) as { app: string; renews: string };
    assert.equal(suite.app, "suite");
    assert.equal(suite.renews, new Date(1_831_536_000_000).toISOString());

    for (const refused of [
      paid({ payment_status: "unpaid" }),
      paid({ payment_intent: { latest_charge: { refunded: true } } }),
      paid({ metadata: {} }),
      paid({ metadata: { iglustar_pro: "toString" } }),
      paid({ livemode: false }),
      year("past_due"),
      year("canceled"),
    ]) {
      assert.equal((await ask(refused)).status, 404);
    }
    assert.equal((await ask(paid(), "../customers")).status, 404);
  });

  it("shows every plan with its price, and says that nothing is on sale", () => {
    for (const app of Object.keys(PRO_PLANS) as SuiteApp[]) {
      const html = proSection(app);
      assert.ok(PRO_PLANS[app].priceEur >= 19 && PRO_PLANS[app].priceEur <= 29);
      assert.ok(html.includes(`&euro;${PRO_PLANS[app].priceEur}</strong> once`));
      assert.ok(html.includes(`&euro;${SUITE_PASS.priceEur}</strong> a year`));
      assert.ok(html.includes("&euro;173"));
      assert.ok(html.includes("not on sale yet"));
      assert.equal(html.includes("MIT licence"), PRO_PLANS[app].mit);
      assert.doesNotMatch(html, /style=|<script|onclick/);
    }
  });
});
