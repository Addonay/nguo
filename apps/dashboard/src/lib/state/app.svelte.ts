import { createContext } from "svelte";
import { api } from "@nguo/backend/api";
import type { StudioOrderDTO } from "@nguo/domain";
import { StudioConnection } from "./convex.svelte.ts";
import { StudioStore, type CatalogSnapshot } from "./studio.svelte.ts";
import { StudioUI } from "./ui.svelte.ts";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: "admin" | "operator" | null;
  isStudio: boolean;
} | null;

export class StudioApp {
  readonly connection = new StudioConnection();
  readonly data = new StudioStore();
  readonly ui = new StudioUI();

  user = $state<AuthUser>(null);
  authLoaded = $state(false);
  private stopOrders: (() => void) | null = null;

  hydrate(payload: {
    initialCatalog: CatalogSnapshot;
    initialOrders: StudioOrderDTO[];
    initialUser: AuthUser;
  }) {
    this.data.hydrateCatalog(payload.initialCatalog);
    this.data.hydrateOrders(payload.initialOrders);
    this.user = payload.initialUser;
    this.authLoaded = true;
  }

  private syncOrders(isStudio: boolean) {
    const client = this.connection.client;
    if (!client) return;
    if (!isStudio) {
      this.stopOrders?.();
      this.stopOrders = null;
      this.data.hydrateOrders([]);
      return;
    }
    if (this.stopOrders) return;
    this.stopOrders = client.onUpdate(
      api.store.orders,
      {},
      (orders) => {
        this.data.hydrateOrders(orders as StudioOrderDTO[]);
        this.connection.ready = true;
      },
      () => {
        this.ui.error = "Unable to sync studio orders from local Convex.";
      },
    );
  }

  connect() {
    const closeConnection = this.connection.open();
    const client = this.connection.client;
    if (!client) return closeConnection;

    const stopCatalog = client.onUpdate(
      api.store.catalog,
      {},
      (snapshot) => {
        this.data.hydrateCatalog(snapshot);
        if (!this.user?.isStudio) this.connection.ready = true;
      },
      () => {
        this.ui.error = "Unable to connect to local Convex backend.";
      },
    );

    const stopUser = client.onUpdate(
      api.auth.currentUser,
      {},
      (user) => {
        this.user = user;
        this.authLoaded = true;
        this.syncOrders(Boolean(user?.isStudio));
      },
      () => {
        this.user = null;
        this.authLoaded = true;
        this.syncOrders(false);
      },
    );

    return () => {
      stopCatalog();
      stopUser();
      this.stopOrders?.();
      this.stopOrders = null;
      closeConnection();
    };
  }
}

export const [useStudio, setStudio] = createContext<StudioApp>();
