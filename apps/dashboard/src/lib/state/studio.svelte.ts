import {
  DEFAULT_STOCK,
  variantKey,
  type CategoryDTO,
  type CollectionDTO,
  type Line,
  type ProductDTO,
  type StudioOrderDTO,
} from "@nguo/domain";

export interface CatalogSnapshot {
  products: ProductDTO[];
  categories: CategoryDTO[];
  collections: CollectionDTO[];
  stock: Record<string, number>;
}

export class StudioStore {
  products = $state<ProductDTO[]>([]);
  categories = $state<CategoryDTO[]>([]);
  collections = $state<CollectionDTO[]>([]);
  stock = $state<Record<string, number>>({});
  orders = $state<StudioOrderDTO[]>([]);

  hydrateCatalog(snapshot: CatalogSnapshot) {
    this.products = snapshot.products;
    this.categories = snapshot.categories;
    this.collections = snapshot.collections;
    this.stock = snapshot.stock;
  }

  hydrateOrders(orders: StudioOrderDTO[]) {
    this.orders = orders;
  }

  count(line: Line): number {
    return this.stock[variantKey(line)] ?? DEFAULT_STOCK;
  }

  unitsForProduct(product: ProductDTO): number {
    return product.sizes.reduce(
      (sum, size) => sum + this.count({ productId: product.productId, size }),
      0,
    );
  }

  isLowStock(product: ProductDTO): boolean {
    return product.sizes.some(
      (size) => this.count({ productId: product.productId, size }) < 3,
    );
  }

  flaggedProducts = $derived(this.products.filter((p) => this.isLowStock(p)));
  totalOrderValue = $derived(this.orders.reduce((sum, o) => sum + o.total, 0));
  awaitingPacking = $derived(this.orders.filter((o) => o.stage === 0).length);
  withRider = $derived(this.orders.filter((o) => o.stage === 2).length);
  totalStockUnits = $derived(
    this.products.reduce((sum, p) => sum + this.unitsForProduct(p), 0),
  );
}
