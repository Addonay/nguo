import { ConvexHttpClient } from "convex/browser";
import { PUBLIC_CONVEX_URL } from "$app/env/public";
import { api } from "@nguo/backend/api";
import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async ({ locals }) => {
  const client = new ConvexHttpClient(PUBLIC_CONVEX_URL);
  if (locals.convexToken) {
    client.setAuth(locals.convexToken);
  }

  try {
    const [initialCatalog, initialShopper] = await Promise.all([
      client.query(api.store.catalog, {}),
      client.query(api.store.shopper, { session: locals.sessionId }),
    ]);

    return {
      sessionId: locals.sessionId,
      initialCatalog,
      initialShopper,
      initialUser: locals.user,
    };
  } catch {
    return {
      sessionId: locals.sessionId,
      initialCatalog: {
        products: [],
        categories: [],
        collections: [],
        stock: {},
      },
      initialShopper: {
        bag: [],
        saved: [],
        history: [],
      },
      initialUser: locals.user,
    };
  }
};
