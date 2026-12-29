import type { ProductDTO, CategoryDTO, CollectionDTO, ShopperOrderDTO, Line } from "@nguo/domain";

declare global {
  namespace App {
    interface Locals {
      sessionId: string;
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
      sessionId: string;
      initialCatalog: {
        products: ProductDTO[];
        categories: CategoryDTO[];
        collections: CollectionDTO[];
        stock: Record<string, number>;
      };
      initialShopper: {
        bag: Line[];
        saved: number[];
        history: ShopperOrderDTO[];
      };
      initialUser: App.Locals["user"];
    }
  }
}

export {};
