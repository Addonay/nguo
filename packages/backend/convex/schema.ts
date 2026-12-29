import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const line = v.object({
  productId: v.number(),
  size: v.string(),
});

export default defineSchema({
  products: defineTable({
    productId: v.number(),
    name: v.string(),
    price: v.number(),
    gender: v.union(
      v.literal("Women"),
      v.literal("Men"),
      v.literal("Children"),
    ),
    color: v.string(),
    swatch: v.string(),
    description: v.string(),
    origin: v.string(),
    rating: v.number(),
    sizes: v.array(v.string()),
    image: v.string(),
    flatImage: v.string(),
    isBestSeller: v.boolean(),
    isLatest: v.boolean(),
    brandLabel: v.optional(v.string()),
  }).index("by_product_id", ["productId"]),

  variants: defineTable({
    productId: v.number(),
    size: v.string(),
    stock: v.number(),
  })
    .index("by_product", ["productId"])
    .index("by_product_size", ["productId", "size"]),

  categories: defineTable({
    name: v.string(),
    slug: v.string(),
    productIds: v.array(v.number()),
  }).index("by_slug", ["slug"]),

  collections: defineTable({
    slug: v.string(),
    title: v.string(),
    image: v.string(),
    productIds: v.array(v.number()),
    order: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_order", ["order"]),

  counters: defineTable({
    name: v.string(),
    value: v.number(),
  }).index("by_name", ["name"]),

  state: defineTable({
    stock: v.record(v.string(), v.number()),
    next: v.number(),
  }),

  staff: defineTable({
    userId: v.optional(v.string()),
    email: v.string(),
    role: v.union(v.literal("admin"), v.literal("operator")),
  })
    .index("by_user", ["userId"])
    .index("by_email", ["email"]),

  carts: defineTable({
    session: v.string(),
    userId: v.optional(v.string()),
    bag: v.array(v.union(line, v.object({ id: v.number(), size: v.string() }))),
    saved: v.array(v.number()),
  })
    .index("by_session", ["session"])
    .index("by_user", ["userId"]),

  orders: defineTable({
    session: v.string(),
    userId: v.optional(v.string()),
    number: v.number(),
    name: v.string(),
    phone: v.string(),
    address: v.string(),
    total: v.number(),
    stage: v.number(),
    delivery: v.string(),
    items: v.string(),
  })
    .index("by_session", ["session"])
    .index("by_user", ["userId"]),
});
