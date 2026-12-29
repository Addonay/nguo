import type { Handle } from "@sveltejs/kit/hooks";
import { PUBLIC_CONVEX_SITE_URL, PUBLIC_CONVEX_URL } from "$app/env/public";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@nguo/backend/api";
import { installDemoFetch } from "#lib/server/demo-fetch.ts";

// Preview build: answer Convex calls from seed data in-process.
installDemoFetch();

const SESSION_COOKIE = "nguo-session";
const UUID_RE = /^[a-f0-9-]{36}$/;

async function readConvexJwtFromCookie(cookieHeader: string): Promise<string | null> {
  if (!cookieHeader) return null;
  try {
    const res = await fetch(`${PUBLIC_CONVEX_SITE_URL}/api/auth/convex/token`, {
      headers: {
        cookie: cookieHeader,
        accept: "application/json",
      },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { token?: string };
    return data.token ?? null;
  } catch {
    return null;
  }
}

export const handle: Handle = async ({ event, resolve }) => {
  let sessionId = event.cookies.get(SESSION_COOKIE) ?? "";
  if (!UUID_RE.test(sessionId)) {
    sessionId = crypto.randomUUID();
    event.cookies.set(SESSION_COOKIE, sessionId, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: event.url.protocol === "https:",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  event.locals.sessionId = sessionId;

  const cookieHeader = event.request.headers.get("cookie") ?? "";
  const token = await readConvexJwtFromCookie(cookieHeader);
  event.locals.convexToken = token;

  if (token) {
    try {
      const client = new ConvexHttpClient(PUBLIC_CONVEX_URL);
      client.setAuth(token);
      event.locals.user = await client.query(api.auth.currentUser, {});
    } catch {
      event.locals.user = null;
    }
  } else {
    event.locals.user = null;
  }

  return resolve(event);
};
