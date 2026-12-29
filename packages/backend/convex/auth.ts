import { createClient, type GenericCtx } from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import { betterAuth } from "better-auth/minimal";
import { components } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";
import { env, query } from "./_generated/server";
import authConfig from "./auth.config";

export const authComponent = createClient<DataModel>(components.betterAuth);

const LOCAL_ORIGINS = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://127.0.0.1:3211",
];

export const createAuth = (ctx: GenericCtx<DataModel>) => {
  const secret = env.BETTER_AUTH_SECRET?.trim();
  if (!secret) {
    throw new Error("BETTER_AUTH_SECRET is not set on this Convex deployment.");
  }
  const siteUrl = env.SITE_URL ?? "http://localhost:5173";
  const dashboardUrl = env.DASHBOARD_URL ?? "http://localhost:5174";

  return betterAuth({
    secret,
    baseURL: {
      allowedHosts: [
        "localhost:5173",
        "localhost:5174",
        "127.0.0.1:5173",
        "127.0.0.1:5174",
        "127.0.0.1:3211",
        new URL(siteUrl).host,
        new URL(dashboardUrl).host,
      ],
      fallback: siteUrl,
    },
    trustedOrigins: Array.from(
      new Set([...LOCAL_ORIGINS, siteUrl, dashboardUrl]),
    ),
    database: authComponent.adapter(ctx),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
    },
    plugins: [convex({ authConfig })],
  });
};

export const currentUser = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) return null;
    const staff = await ctx.db
      .query("staff")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();
    return {
      id: user._id,
      email: user.email,
      name: user.name,
      role: staff?.role ?? null,
      isStudio: Boolean(staff),
    };
  },
});
