// PREVIEW ONLY. Answers Convex calls in-process from seed data so the store
// can be deployed without a Convex backend. Not for main.
import seed from "../../../../../packages/backend/convex/seed.json";
import { createDemoBackend } from "./demo-convex.js";

export const DEMO_CONVEX_URL = "https://demo-convex.invalid";
export const DEMO_CONVEX_SITE_URL = "https://demo-convex-site.invalid";

const backend = createDemoBackend(seed);
const realFetch = globalThis.fetch;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export function installDemoFetch() {
  if ((globalThis as { __nguoDemo?: boolean }).__nguoDemo) return;
  (globalThis as { __nguoDemo?: boolean }).__nguoDemo = true;
  globalThis.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (url.startsWith(DEMO_CONVEX_URL)) {
      const { pathname } = new URL(url);
      if (!/^\/api\/(query|mutation|action)$/.test(pathname)) return json({}, 404);
      const raw = init?.body ?? (input instanceof Request ? await input.text() : "{}");
      const { path, args } = JSON.parse(String(raw));
      const out = await backend.handle(path, args?.[0]);
      return json(out, out.status === "success" ? 200 : 560);
    }
    if (url.startsWith(DEMO_CONVEX_SITE_URL)) {
      return json({ message: "Accounts are turned off in this preview." }, 503);
    }
    return realFetch(input, init);
  };
}
