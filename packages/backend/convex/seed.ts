import { internalMutation } from "./_generated/server";
import seedData from "./seed.json";

export const run = internalMutation({
  args: {},
  handler: async (ctx) => {
    const legacyState = await ctx.db.query("state").unique();
    const overrides = seedData.initialStockOverrides as Record<string, number>;

    for (const item of seedData.products) {
      const existing = await ctx.db
        .query("products")
        .withIndex("by_product_id", (q) => q.eq("productId", item.productId))
        .unique();
      if (!existing) {
        await ctx.db.insert("products", {
          productId: item.productId,
          name: item.name,
          price: item.price,
          gender: item.gender as "Women" | "Men" | "Children",
          color: item.color,
          swatch: item.swatch,
          description: item.description,
          origin: item.origin,
          rating: item.rating,
          sizes: item.sizes,
          image: item.image,
          flatImage: item.flatImage,
          isBestSeller: item.isBestSeller,
          isLatest: item.isLatest,
          ...(item.brandLabel ? { brandLabel: item.brandLabel } : {}),
        });
      }

      for (const size of item.sizes) {
        const existingVariant = await ctx.db
          .query("variants")
          .withIndex("by_product_size", (q) =>
            q.eq("productId", item.productId).eq("size", size),
          )
          .unique();
        if (!existingVariant) {
          const legacyKey = `${item.productId}${size}`;
          const colonKey = `${item.productId}:${size}`;
          const stock =
            legacyState?.stock[legacyKey] ??
            overrides[colonKey] ??
            seedData.defaultStock;
          await ctx.db.insert("variants", {
            productId: item.productId,
            size,
            stock,
          });
        }
      }
    }

    for (const category of seedData.categories) {
      const existing = await ctx.db
        .query("categories")
        .withIndex("by_slug", (q) => q.eq("slug", category.slug))
        .unique();
      if (!existing) {
        await ctx.db.insert("categories", {
          name: category.name,
          slug: category.slug,
          productIds: category.productIds,
        });
      }
    }

    for (const collection of seedData.collections) {
      const existing = await ctx.db
        .query("collections")
        .withIndex("by_slug", (q) => q.eq("slug", collection.slug))
        .unique();
      if (!existing) {
        await ctx.db.insert("collections", {
          slug: collection.slug,
          title: collection.title,
          image: collection.image,
          productIds: collection.productIds,
          order: collection.order,
        });
      }
    }

    const orderCounter = await ctx.db
      .query("counters")
      .withIndex("by_name", (q) => q.eq("name", "order_number"))
      .unique();
    if (!orderCounter) {
      const existingOrder = await ctx.db.query("orders").first();
      let next = legacyState?.next ?? 1021;
      if (!existingOrder) {
        for (const o of seedData.initialOrders) {
          await ctx.db.insert("orders", {
            ...o,
            number: next++,
            session: "demo",
            phone: "",
            address: "",
          });
        }
      }
      await ctx.db.insert("counters", {
        name: "order_number",
        value: next,
      });
    }
  },
});
