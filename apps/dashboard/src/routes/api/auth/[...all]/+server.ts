import type { RequestHandler } from "./$types";
import { PUBLIC_CONVEX_SITE_URL } from "$app/env/public";

async function proxy(request: Request): Promise<Response> {
  const requestUrl = new URL(request.url);
  const nextUrl = `${PUBLIC_CONVEX_SITE_URL}${requestUrl.pathname}${requestUrl.search}`;
  const headers = new Headers(request.headers);
  headers.delete("transfer-encoding");
  headers.delete("content-length");
  headers.delete("connection");
  headers.set("accept-encoding", "application/json");
  headers.set("host", new URL(PUBLIC_CONVEX_SITE_URL).host);
  headers.delete("x-forwarded-host");
  headers.delete("x-forwarded-proto");
  headers.set("x-better-auth-forwarded-host", requestUrl.host);
  headers.set(
    "x-better-auth-forwarded-proto",
    requestUrl.protocol.replace(/:$/, ""),
  );

  const init: RequestInit = {
    headers,
    method: request.method,
    redirect: "manual",
  };
  if (request.method !== "GET" && request.method !== "HEAD") {
    const body = await request.arrayBuffer();
    if (body.byteLength > 0) init.body = body;
  }

  const upstream = await fetch(nextUrl, init);
  if (
    request.method === "GET" &&
    requestUrl.pathname === "/api/auth/convex/token" &&
    upstream.status === 401
  ) {
    return new Response(JSON.stringify({ token: null }), {
      status: 200,
      headers: {
        "content-type": "application/json",
        "cache-control": "no-store",
      },
    });
  }
  return upstream;
}

export const GET: RequestHandler = ({ request }) => proxy(request);
export const POST: RequestHandler = ({ request }) => proxy(request);
