export const DELIVERY_FEE = 300;
export const DEFAULT_STOCK = 5;
export const SIZES = ["XS", "S", "M", "L", "XL"] as const;
export const ORDER_STAGES = [
  "To pack",
  "Packed",
  "With rider",
  "Delivered",
] as const;

export type Gender = "Women" | "Men" | "Children";
export type OrderStage = 0 | 1 | 2 | 3;
export type Line = { readonly productId: number; readonly size: string };

export interface ProductDTO {
  readonly productId: number;
  readonly name: string;
  readonly price: number;
  readonly gender: Gender;
  readonly color: string;
  readonly swatch: string;
  readonly description: string;
  readonly origin: string;
  readonly rating: number;
  readonly sizes: readonly string[];
  readonly image: string;
  readonly flatImage: string;
  readonly isBestSeller: boolean;
  readonly isLatest: boolean;
  readonly brandLabel?: string;
}

export interface CategoryDTO {
  readonly name: string;
  readonly slug: string;
  readonly productIds: readonly number[];
}

export interface CollectionDTO {
  readonly slug: string;
  readonly title: string;
  readonly image: string;
  readonly productIds: readonly number[];
  readonly order: number;
}

export interface ShopperOrderDTO {
  readonly number: number;
  readonly items: string;
  readonly total: number;
  readonly delivery: string;
  readonly stage: number;
}

export interface StudioOrderDTO {
  readonly _id: string;
  readonly number: number;
  readonly name: string;
  readonly phone: string;
  readonly address: string;
  readonly total: number;
  readonly stage: number;
  readonly delivery: string;
  readonly items: string;
}

export const formatMoney = (amount: number): string =>
  `KSh ${amount.toLocaleString("en-US")}`;

export const variantKey = (line: Line): string => `${line.productId}:${line.size}`;

export * from "./errors.js";
export * from "./schemas.js";
export * from "./services.js";
export * from "./runtime.js";
