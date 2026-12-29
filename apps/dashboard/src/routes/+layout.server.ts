import { ConvexHttpClient } from "convex/browser";
import { PUBLIC_CONVEX_URL } from "$app/env/public";
import { api } from "@nguo/backend/api";
import type { StudioOrderDTO } from "@nguo/domain";
import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async ({ locals }) => {
  const client = new ConvexHttpClient(PUBLIC_CONVEX_URL);
  if (locals.convexToken) {
    client.setAuth(locals.convexToken);
  }

  try {
    const initialCatalog = await client.query(api.store.catalog, {});
    const initialOrders = locals.user?.isStudio
      ? ((await client.query(api.store.orders, {})) as StudioOrderDTO[])
      : [];

    return {
      initialCatalog,
      initialOrders,
      initialUser: locals.user,
    };
  } catch {
    return {
      initialCatalog: {
        products: [],
        categories: [],
        collections: [],
        stock: {},
      },
      initialOrders: [],
      initialUser: locals.user,
    };
  }
};
