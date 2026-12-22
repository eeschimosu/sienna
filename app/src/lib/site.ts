const rawSiteUrl =
  (import.meta.env.VITE_SITE_URL as string | undefined) || "https://sienna.ichim.me";

export const SITE_URL = rawSiteUrl.replace(/\/+$/, "");
export const SITE_HOST = (() => {
  try {
    return new URL(SITE_URL).host;
  } catch {
    return "sienna.ichim.me";
  }
})();
