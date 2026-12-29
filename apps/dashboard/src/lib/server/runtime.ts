import { ConvexHttpClient } from "convex/browser";
import { ConvexError } from "convex/values";
import { Effect, Layer } from "effect";
import { PUBLIC_CONVEX_SITE_URL, PUBLIC_CONVEX_URL } from "$app/env/public";
import { api } from "@nguo/backend/api";
import {
  AuthGateway,
  AuthGatewayError,
  StoreGateway,
  StoreGatewayError,
  createDomainRuntime,
} from "@nguo/domain";
import type { RequestEvent } from "@sveltejs/kit";

function toStoreError(operation: string, cause: unknown): StoreGatewayError {
  if (cause instanceof ConvexError) {
    return new StoreGatewayError({
      operation,
      transient: false,
      message: String(cause.data),
    });
  }
  return new StoreGatewayError({
    operation,
    transient: true,
    message:
      cause instanceof Error && cause.message
        ? cause.message
        : `Unable to reach the studio backend during ${operation}.`,
  });
}

function getSetCookies(headers: Headers): string[] {
  const withGetter = headers as Headers & { getSetCookie?: () => string[] };
  if (typeof withGetter.getSetCookie === "function") {
    return withGetter.getSetCookie();
  }
  const single = headers.get("set-cookie");
  return single ? [single] : [];
}

export function applySetCookies(
  event: RequestEvent,
  setCookies: readonly string[],
) {
  for (const header of setCookies) {
    const parts = header.split(";").map((s) => s.trim());
    const [pair, ...attrs] = parts;
    const eq = pair.indexOf("=");
    if (eq <= 0) continue;
    const name = pair.slice(0, eq);
    const value = decodeURIComponent(pair.slice(eq + 1));

    let path = "/";
    let httpOnly = false;
    let maxAge: number | undefined;
    let sameSite: "lax" | "strict" | "none" = "lax";

    for (const attr of attrs) {
      const lower = attr.toLowerCase();
      if (lower === "httponly") httpOnly = true;
      else if (lower.startsWith("path=")) path = attr.slice(5) || "/";
      else if (lower.startsWith("max-age=")) {
        const parsed = Number(attr.slice(8));
        if (Number.isFinite(parsed)) maxAge = parsed;
      } else if (lower.startsWith("samesite=")) {
        const v = lower.slice(9);
        if (v === "lax" || v === "strict" || v === "none") sameSite = v;
      }
    }

    event.cookies.set(name, value, {
      path,
      httpOnly,
      sameSite,
      secure: event.url.protocol === "https:",
      ...(maxAge !== undefined ? { maxAge } : {}),
    });
  }
}

export function createStudioRequestRuntime(
  event: RequestEvent,
  overrideToken?: string | null,
) {
  const convex = new ConvexHttpClient(PUBLIC_CONVEX_URL);
  const token = overrideToken ?? event.locals.convexToken;
  if (token) {
    convex.setAuth(token);
  }

  const origin = event.url.origin;
  const host = event.url.host;
  const proto = event.url.protocol.replace(/:$/, "");
  const cookieHeader = event.request.headers.get("cookie") ?? "";

  const storeLayer = Layer.succeed(
    StoreGateway,
    StoreGateway.of({
      checkout: (cmd) =>
        Effect.tryPromise({
          try: () => convex.mutation(api.store.checkout, cmd),
          catch: (e) => toStoreError("checkout", e),
        }),
      changeBag: (cmd) =>
        Effect.tryPromise({
          try: () => convex.mutation(api.store.change, cmd),
          catch: (e) => toStoreError("changeBag", e),
        }),
      adjustStock: (cmd) =>
        Effect.tryPromise({
          try: () => convex.mutation(api.store.adjust, cmd),
          catch: (e) => toStoreError("adjustStock", e),
        }),
      updateStage: (cmd) =>
        Effect.tryPromise({
          try: () =>
            convex.mutation(api.store.status, {
              id: cmd.orderId as never,
              stage: cmd.stage,
            }),
          catch: (e) => toStoreError("updateStage", e),
        }),
      redeemInvite: (code) =>
        Effect.tryPromise({
          try: () => convex.mutation(api.store.redeemStudioInvite, { code }),
          catch: (e) => toStoreError("redeemInvite", e),
        }),
    }),
  );

  const authPost = (
    operation: string,
    path: string,
    body: Record<string, unknown>,
  ) =>
    Effect.tryPromise({
      try: async () => {
        const res = await fetch(`${PUBLIC_CONVEX_SITE_URL}${path}`, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            origin,
            "x-better-auth-forwarded-host": host,
            "x-better-auth-forwarded-proto": proto,
            ...(cookieHeader ? { cookie: cookieHeader } : {}),
          },
          body: JSON.stringify(body),
        });
        const data = (await res.json().catch(() => ({}))) as {
          message?: string;
          user?: { id: string; email: string; name: string };
        };
        if (!res.ok) {
          throw new AuthGatewayError({
            operation,
            status: res.status,
            message: data.message || "Authentication failed.",
          });
        }
        return {
          user: data.user ?? { id: "", email: "", name: "" },
          setCookies: getSetCookies(res.headers),
        };
      },
      catch: (e) =>
        e instanceof AuthGatewayError
          ? e
          : new AuthGatewayError({
              operation,
              message: "Unable to reach the authentication service.",
            }),
    });

  const authLayer = Layer.succeed(
    AuthGateway,
    AuthGateway.of({
      signInEmail: (input) =>
        authPost("signInEmail", "/api/auth/sign-in/email", {
          email: input.email,
          password: input.password,
        }),
      signUpEmail: (input) =>
        authPost("signUpEmail", "/api/auth/sign-up/email", {
          name: input.name,
          email: input.email,
          password: input.password,
        }),
      signOut: () =>
        authPost("signOut", "/api/auth/sign-out", {}).pipe(
          Effect.map((res) => res.setCookies),
        ),
    }),
  );

  return createDomainRuntime(storeLayer, authLayer);
}

export async function fetchJwtFromSetCookies(
  setCookies: readonly string[],
): Promise<string | null> {
  const cookieHeader = setCookies.map((c) => c.split(";")[0]).join("; ");
  if (!cookieHeader) return null;
  try {
    const res = await fetch(`${PUBLIC_CONVEX_SITE_URL}/api/auth/convex/token`, {
      headers: { cookie: cookieHeader, accept: "application/json" },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { token?: string };
    return data.token ?? null;
  } catch {
    return null;
  }
}
