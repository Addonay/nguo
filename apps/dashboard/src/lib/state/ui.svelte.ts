export class StudioUI {
  mobileMenu = $state(false);
  authMode = $state<"signin" | "signup">("signin");
  error = $state("");
}
