import { createContext } from "svelte";
import { api } from "@nguo/backend/api";
import { ConvexConnection } from "./convex.svelte.ts";
import { CatalogStore, type CatalogSnapshot } from "./catalog.svelte.ts";
import { CartStore, type ShopperSnapshot } from "./cart.svelte.ts";
import { AuthStore, type AuthUser } from "./auth.svelte.ts";
import { StoreUI } from "./ui.svelte.ts";

export class StoreApp {
  readonly connection = new ConvexConnection();
  readonly catalog = new CatalogStore();
  readonly cart = new CartStore(this.catalog);
  readonly auth = new AuthStore();
  readonly ui = new StoreUI();
  sessionId = "";

  hydrate(data: {
    sessionId: string;
    initialCatalog: CatalogSnapshot;
    initialShopper: ShopperSnapshot;
    initialUser: AuthUser;
  }) {
    this.sessionId = data.sessionId;
    this.catalog.hydrate(data.initialCatalog);
    this.cart.hydrate(data.initialShopper);
    this.auth.hydrate(data.initialUser);
  }

  connect() {
    const closeConnection = this.connection.open();
    const client = this.connection.client;
    if (!client) return closeConnection;

    const stopCatalog = client.onUpdate(
      api.store.catalog,
      {},
      (snapshot) => {
        this.catalog.hydrate(snapshot);
        this.connection.ready = true;
      },
      () => {
        this.ui.error = "Unable to sync catalog from local Convex.";
      },
    );

    const stopShopper = client.onUpdate(
      api.store.shopper,
      { session: this.sessionId },
      (snapshot) => {
        this.cart.hydrate(snapshot);
        this.connection.ready = true;
      },
      () => {
        this.ui.error = "Unable to sync your shopping bag from local Convex.";
      },
    );

    const stopUser = client.onUpdate(
      api.auth.currentUser,
      {},
      (user) => {
        this.auth.hydrate(user);
      },
      () => {
        this.auth.hydrate(null);
      },
    );

    return () => {
      stopCatalog();
      stopShopper();
      stopUser();
      closeConnection();
    };
  }
}

export const [useStore, setStore] = createContext<StoreApp>();
export { FOOTER_TOPICS, type FooterTopic } from "./ui.svelte.ts";
