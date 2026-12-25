import { bindings, defineConfig } from "cf/config";

const SITE_URL = (process.env.SITE_URL || "https://sienna.iglustar.io").replace(/\/+$/, "");

export default defineConfig({
	worker: {
		name: "sienna-studio",
		compatibilityDate: "2026-12-01",
		entrypoint: "./worker/index.ts",
		workersDev: false,
		domains: ["sienna.iglustar.io", "sienna.ichim.me"],
		observability: {
			enabled: true,
		},
		assets: {
			notFoundHandling: "404-page",
			runWorkerFirst: [
				"/",
				"/privacy",
				"/terms",
				"/try",
				"/reset",
				"/api/*",
				"/i/*",
				"/samples/*",
				"/openapi.json",
				"/mcp",
				"/llms.txt",
				"/.well-known/*",
				"/robots.txt",
				"/sitemap.xml",
			],
		},
		env: {
			ASSETS: bindings.assets(),
			SITE_URL: bindings.text(SITE_URL),
			// The Pro waitlist. The first deploy creates the database from its name.
			DB: bindings.d1({ name: "sienna-waitlist" }),
		},
	},
});
