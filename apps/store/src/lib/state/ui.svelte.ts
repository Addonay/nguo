export const FOOTER_TOPICS = {
  "Shopping guide":
    "Select a piece, choose a size and add it to your bag. Use the heart on a product page to save it for later.",
  "Delivery & pickup":
    "Studio pickup is free. Nairobi delivery adds KSh 300 at checkout. Demo orders are never dispatched.",
  Returns:
    "This store is a demo. Orders are simulated, so there are no physical items to return or charges to refund.",
  "About us":
    "Nguo is a Nairobi fashion store prototype powered by Convex, Better Auth, Effect v4, SvelteKit, and @nguo/ui.",
  Privacy:
    "Local Convex and Better Auth store your account, saved pieces, bag and demo orders. Use sample contact details only.",
  Terms:
    "Use this store for browsing and simulated checkout. Prices, ratings, brands and stock are illustrative. No payments are taken.",
  Copyright:
    "The landing page design is by Shuvo on Dribbble. The photographs are generated for this prototype. Brand names and marks belong to their respective owners.",
} as const;

export type FooterTopic = keyof typeof FOOTER_TOPICS;

export class StoreUI {
  mobileMenu = $state(false);
  footerOpen = $state(false);
  footerTopic = $state<FooterTopic>("Shopping guide");

  quickAddOpen = $state(false);
  quickAddProductId = $state<number | null>(null);
  quickAddAdded = $state(false);

  heroSlide = $state(0);
  heroPaused = $state(false);
  heroHovering = $state(false);
  heroAnnouncement = $state("");

  bestSellerOffset = $state(0);
  activeBrandIndex = $state(1);

  inlineQuickProductId = $state<number | null>(null);
  inlineAddedProductId = $state<number | null>(null);

  error = $state("");

  openFooter(topic: FooterTopic) {
    this.footerTopic = topic;
    this.footerOpen = true;
  }

  openQuickAdd(productId: number) {
    this.quickAddProductId = productId;
    this.quickAddAdded = false;
    this.quickAddOpen = true;
  }

  closeQuickAdd() {
    this.quickAddOpen = false;
    this.quickAddAdded = false;
  }

  selectHeroSlide(index: number, label: string, total: number) {
    this.heroSlide = index;
    this.heroAnnouncement = `Showing look ${index + 1} of ${total}: ${label}`;
  }
}
