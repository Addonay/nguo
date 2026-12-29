import { defineEnvVars } from "@sveltejs/kit/env";

export const variables = defineEnvVars({
  PUBLIC_CONVEX_URL: {
    public: true,
    schema: (value) => value || "https://demo-convex.invalid",
    description: "Convex deployment URL.",
  },
  PUBLIC_CONVEX_SITE_URL: {
    public: true,
    schema: (value) => value || "https://demo-convex-site.invalid",
    description: "Convex HTTP actions site URL for Better Auth.",
  },
  PUBLIC_DASHBOARD_URL: {
    public: true,
    schema: (value) => value || "http://localhost:5174/",
    description: "Studio dashboard URL.",
  },
});
