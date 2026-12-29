import { ConvexClient } from "convex/browser";
import { PUBLIC_CONVEX_URL } from "$app/env/public";

export async function fetchConvexJwt(): Promise<string | null> {
  try {
    const res = await fetch("/api/auth/convex/token", {
      credentials: "include",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { token?: string | null };
    return data.token ?? null;
  } catch {
    return null;
  }
}

export class ConvexConnection {
  client: ConvexClient | null = null;
  connected = $state(false);
  ready = $state(false);

  open() {
    const client = (this.client = new ConvexClient(PUBLIC_CONVEX_URL));
    this.refreshAuth();
    const stopConn = client.subscribeToConnectionState((state) => {
      this.connected = state.isWebSocketConnected;
    });
    return () => {
      stopConn();
      this.client = null;
      this.connected = false;
      this.ready = false;
      void client.close();
    };
  }

  refreshAuth() {
    this.client?.setAuth(async () => fetchConvexJwt());
  }
}
