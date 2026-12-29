export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: "admin" | "operator" | null;
  isStudio: boolean;
} | null;

export class AuthStore {
  user = $state<AuthUser>(null);
  loaded = $state(false);

  hydrate(user: AuthUser) {
    this.user = user;
    this.loaded = true;
  }
}
