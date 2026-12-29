import {
  DELIVERY_FEE,
  variantKey,
  type Line,
  type ShopperOrderDTO,
} from "@nguo/domain";
import type { CatalogStore } from "./catalog.svelte.ts";

export interface ShopperSnapshot {
  bag: Line[];
  saved: number[];
  history: ShopperOrderDTO[];
}

export class CartStore {
  bag = $state<Line[]>([]);
  saved = $state<number[]>([]);
  history = $state<ShopperOrderDTO[]>([]);
  private catalog: CatalogStore;

  constructor(catalog: CatalogStore) {
    this.catalog = catalog;
  }

  hydrate(snapshot: ShopperSnapshot) {
    this.bag = snapshot.bag;
    this.saved = snapshot.saved;
    this.history = snapshot.history;
  }

  count = $derived(this.bag.length);
  savedCount = $derived(this.saved.length);

  groupedLines = $derived.by(() => {
    const map = new Map<string, { line: Line; qty: number }>();
    for (const item of this.bag) {
      const k = variantKey(item);
      const existing = map.get(k);
      if (existing) existing.qty += 1;
      else map.set(k, { line: item, qty: 1 });
    }
    return Array.from(map.values());
  });

  subtotal = $derived(
    this.bag.reduce(
      (sum, item) => sum + (this.catalog.product(item.productId)?.price ?? 0),
      0,
    ),
  );

  deliveryTotal(pickup: boolean) {
    return this.subtotal + (pickup ? 0 : DELIVERY_FEE);
  }

  quantityInBag(line: Line) {
    const k = variantKey(line);
    return this.bag.filter((b) => variantKey(b) === k).length;
  }

  canAdd(line: Line) {
    return this.catalog.stockCount(line) > this.quantityInBag(line);
  }

  available = $derived(
    this.groupedLines.every(
      ({ line, qty }) => this.catalog.stockCount(line) >= qty,
    ),
  );

  isSaved(productId: number) {
    return this.saved.includes(productId);
  }
}
