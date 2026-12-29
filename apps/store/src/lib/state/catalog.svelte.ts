import {
  DEFAULT_STOCK,
  variantKey,
  type CategoryDTO,
  type CollectionDTO,
  type Line,
  type ProductDTO,
} from "@nguo/domain";

export interface CatalogSnapshot {
  products: ProductDTO[];
  categories: CategoryDTO[];
  collections: CollectionDTO[];
  stock: Record<string, number>;
}

export class CatalogStore {
  products = $state<ProductDTO[]>([]);
  categories = $state<CategoryDTO[]>([]);
  collections = $state<CollectionDTO[]>([]);
  stock = $state<Record<string, number>>({});

  byId = $derived(new Map(this.products.map((p) => [p.productId, p])));
  bestSellers = $derived(this.products.filter((p) => p.isBestSeller));
  latest = $derived(this.products.filter((p) => p.isLatest));
  featuredBrands = $derived(
    this.products.filter((p): p is ProductDTO & { brandLabel: string } =>
      Boolean(p.brandLabel),
    ),
  );

  hydrate(snapshot: CatalogSnapshot) {
    this.products = snapshot.products;
    this.categories = snapshot.categories;
    this.collections = snapshot.collections;
    this.stock = snapshot.stock;
  }

  product(productId: number): ProductDTO | undefined {
    return this.byId.get(productId);
  }

  stockCount(line: Line): number {
    return this.stock[variantKey(line)] ?? DEFAULT_STOCK;
  }

  photo(productId: number, flat = false): string {
    const p = this.byId.get(productId);
    if (!p) return "";
    return flat ? p.flatImage : p.image;
  }
}
