import type {
  CategoryDTO,
  CollectionDTO,
  ProductDTO,
  StudioOrderDTO,
} from "@nguo/domain";

declare global {
  namespace App {
    interface Locals {
      convexToken: string | null;
      user: {
        id: string;
        email: string;
        name: string;
        role: "admin" | "operator" | null;
        isStudio: boolean;
      } | null;
    }
    interface PageData {
      initialCatalog: {
        products: ProductDTO[];
        categories: CategoryDTO[];
        collections: CollectionDTO[];
        stock: Record<string, number>;
      };
      initialOrders: StudioOrderDTO[];
      initialUser: App.Locals["user"];
    }
  }
}

export {};
