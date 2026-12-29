import { v, ConvexError } from "convex/values";
import {
  query,
  mutation,
  internalMutation,
  env,
  type QueryCtx,
} from "./_generated/server";
import {
  DEFAULT_STOCK,
  DELIVERY_FEE,
  ORDER_STAGES,
  variantKey,
  type Line,
} from "@nguo/domain";
import { components } from "./_generated/api";
import { authComponent } from "./auth";
import { line } from "./schema";

const sessionValidator = v.string();

function check(valid: unknown, message: string): asserts valid {
  if (!valid) throw new ConvexError(message);
}

function normalizeLine(entry: { productId: number; size: string } | { id: number; size: string }): Line {
  if ("productId" in entry) {
    return { productId: entry.productId, size: entry.size };
  }
  return { productId: entry.id, size: entry.size };
}

async function getProductAndVariant(ctx: QueryCtx, target: Line) {
  const product = await ctx.db
    .query("products")
    .withIndex("by_product_id", (q) => q.eq("productId", target.productId))
    .unique();
  check(
    product && product.sizes.includes(target.size),
    "Invalid product or size",
  );
  const variant = await ctx.db
    .query("variants")
    .withIndex("by_product_size", (q) =>
      q.eq("productId", target.productId).eq("size", target.size),
    )
    .unique();
  return { product, variant };
}

async function requireStudio(ctx: QueryCtx) {
  const user = await authComponent.safeGetAuthUser(ctx);
  check(user, "Sign in to access the studio dashboard.");
  // Match on user id only: emails are unverified, so anyone can sign up with one.
  const staff = await ctx.db
    .query("staff")
    .withIndex("by_user", (q) => q.eq("userId", user._id))
    .unique();
  check(staff, "Your account does not have studio operator access.");
  return { user, staff };
}

async function getCart(ctx: QueryCtx, session: string) {
  check(/^[a-f0-9-]{36}$/.test(session), "Invalid shopping session");
  return ctx.db
    .query("carts")
    .withIndex("by_session", (q) => q.eq("session", session))
    .unique();
}

export const catalog = query({
  args: {},
  handler: async (ctx) => {
    const [products, categories, collections, variants] = await Promise.all([
      ctx.db.query("products").take(200),
      ctx.db.query("categories").take(50),
      ctx.db.query("collections").withIndex("by_order").take(50),
      ctx.db.query("variants").take(2000),
    ]);

    const stock: Record<string, number> = {};
    for (const row of variants) {
      stock[variantKey({ productId: row.productId, size: row.size })] = row.stock;
    }

    return {
      products: products
        .sort((a, b) => a._creationTime - b._creationTime)
        .map(({ _id: _docId, _creationTime: _ct, ...p }) => p),
      categories: categories.map(({ _id: _docId, _creationTime: _ct, ...c }) => c),
      collections: collections.map(({ _id: _docId, _creationTime: _ct, ...c }) => c),
      stock,
    };
  },
});

export const stock = query({
  args: {},
  handler: async (ctx) => {
    const variants = await ctx.db.query("variants").take(2000);
    const map: Record<string, number> = {};
    for (const row of variants) {
      map[variantKey({ productId: row.productId, size: row.size })] = row.stock;
    }
    return map;
  },
});

// The account must already exist, so access is tied to it and not to an email.
export const grantStaff = internalMutation({
  args: {
    email: v.string(),
    role: v.union(v.literal("admin"), v.literal("operator")),
  },
  handler: async (ctx, { email, role }) => {
    const normalized = email.trim().toLowerCase();
    const user = (await ctx.runQuery(components.betterAuth.adapter.findOne, {
      model: "user",
      where: [{ field: "email", value: normalized }],
    })) as { _id: string } | null;
    check(user, `No account exists for ${normalized}. Sign up first.`);
    const existing = await ctx.db
      .query("staff")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();
    if (existing) {
      await ctx.db.patch("staff", existing._id, { role });
      return existing._id;
    }
    return ctx.db.insert("staff", {
      userId: user._id,
      email: normalized,
      role,
    });
  },
});

export const redeemStudioInvite = mutation({
  args: { code: v.string() },
  handler: async (ctx, { code }) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    check(user, "Sign in before redeeming a studio invite code.");
    const expected = env.STUDIO_INVITE_CODE?.trim();
    check(expected, "Studio invites are not enabled.");
    check(
      code.trim().toUpperCase() === expected.toUpperCase(),
      "Invalid studio invite code.",
    );
    const existing = await ctx.db
      .query("staff")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .unique();
    if (!existing) {
      await ctx.db.insert("staff", {
        userId: user._id,
        email: user.email.toLowerCase(),
        role: "operator",
      });
    }
    return true;
  },
});

export const shopper = query({
  args: { session: sessionValidator },
  handler: async (ctx, { session }) => {
    const c = await getCart(ctx, session);
    const user = await authComponent.safeGetAuthUser(ctx);

    const sessionOrders = await ctx.db
      .query("orders")
      .withIndex("by_session", (q) => q.eq("session", session))
      .order("desc")
      .take(50);

    const userOrders = user
      ? await ctx.db
          .query("orders")
          .withIndex("by_user", (q) => q.eq("userId", user._id))
          .order("desc")
          .take(50)
      : [];

    const seen = new Set<string>();
    const combined = [...userOrders, ...sessionOrders]
      .filter((o) => {
        if (seen.has(o._id)) return false;
        seen.add(o._id);
        return true;
      })
      .sort((a, b) => b.number - a.number)
      .slice(0, 50);

    return {
      bag: (c?.bag ?? []).map(normalizeLine),
      saved: c?.saved ?? [],
      history: combined.map(({ items, total, delivery, number, stage }) => ({
        items,
        total,
        delivery,
        number,
        stage,
      })),
    };
  },
});

export const change = mutation({
  args: {
    session: sessionValidator,
    action: v.union(
      v.literal("add"),
      v.literal("remove"),
      v.literal("clear"),
      v.literal("save"),
    ),
    productId: v.number(),
    size: v.string(),
  },
  handler: async (ctx, { session, action, productId, size }) => {
    const c = await getCart(ctx, session);
    const user = await authComponent.safeGetAuthUser(ctx);
    let bag: Line[] = c?.bag ? c.bag.map(normalizeLine) : [];
    let saved = c?.saved ? [...c.saved] : [];

    const product = await ctx.db
      .query("products")
      .withIndex("by_product_id", (q) => q.eq("productId", productId))
      .unique();
    check(product, "Unknown piece");

    if (action === "save") {
      saved = saved.includes(productId)
        ? saved.filter((x) => x !== productId)
        : [...saved, productId];
    } else {
      const target: Line = { productId, size };
      const { variant } = await getProductAndVariant(ctx, target);
      const matches = (b: Line) => variantKey(b) === variantKey(target);

      if (action === "add") {
        const available = variant?.stock ?? DEFAULT_STOCK;
        check(bag.length < 100, "Your bag is full");
        check(
          bag.filter(matches).length < available,
          "This size is no longer available",
        );
        bag.push(target);
      } else if (action === "clear") {
        bag = bag.filter((x) => !matches(x));
      } else {
        const i = bag.findIndex(matches);
        if (i >= 0) bag.splice(i, 1);
      }
    }

    if (c) {
      await ctx.db.patch("carts", c._id, {
        bag,
        saved,
        ...(user && !c.userId ? { userId: user._id } : {}),
      });
    } else {
      await ctx.db.insert("carts", {
        session,
        ...(user ? { userId: user._id } : {}),
        bag,
        saved,
      });
    }
  },
});

export const checkout = mutation({
  args: {
    session: sessionValidator,
    name: v.string(),
    phone: v.string(),
    address: v.string(),
    pickup: v.boolean(),
  },
  handler: async (ctx, { session, name, phone, address, pickup }) => {
    const c = await getCart(ctx, session);
    const user = await authComponent.safeGetAuthUser(ctx);
    const bag = (c?.bag ?? []).map(normalizeLine);

    check(c && bag.length > 0, "Your shopping bag is empty.");
    check(
      name.trim() && name.length <= 100 && /^\+?\d{9,15}$/.test(phone),
      "Enter a valid name and phone number",
    );
    check(
      pickup || (address.trim() && address.length <= 300),
      "Enter a delivery address",
    );

    const counter = await ctx.db
      .query("counters")
      .withIndex("by_name", (q) => q.eq("name", "order_number"))
      .unique();
    check(counter, "Order counter is not initialized");

    // Decrement normalized variant stock transactionally
    const counts = new Map<string, { line: Line; qty: number }>();
    for (const item of bag) {
      const k = variantKey(item);
      const entry = counts.get(k);
      if (entry) entry.qty += 1;
      else counts.set(k, { line: item, qty: 1 });
    }

    let total = pickup ? 0 : DELIVERY_FEE;
    const itemNames: string[] = [];

    for (const { line: target, qty } of counts.values()) {
      const { product, variant } = await getProductAndVariant(ctx, target);
      const available = variant?.stock ?? DEFAULT_STOCK;
      check(
        available >= qty,
        `${product.name} is sold out in ${target.size}`,
      );
      if (variant) {
        await ctx.db.patch("variants", variant._id, {
          stock: available - qty,
        });
      } else {
        await ctx.db.insert("variants", {
          productId: target.productId,
          size: target.size,
          stock: available - qty,
        });
      }
      total += product.price * qty;
      for (let i = 0; i < qty; i++) {
        itemNames.push(`${product.name} / ${target.size}`);
      }
    }

    const orderNumber = counter.value;
    await ctx.db.patch("counters", counter._id, { value: orderNumber + 1 });
    await ctx.db.insert("orders", {
      session,
      ...(user ? { userId: user._id } : {}),
      number: orderNumber,
      items: itemNames.join(", "),
      total,
      name: name.trim(),
      phone,
      address: pickup ? "" : address.trim(),
      stage: 0,
      delivery: pickup ? "Pickup" : "Nairobi",
    });
    await ctx.db.patch("carts", c._id, { bag: [] });
    return orderNumber;
  },
});

export const orders = query({
  args: {},
  handler: async (ctx) => {
    await requireStudio(ctx);
    return (await ctx.db.query("orders").order("desc").take(500)).map(
      ({ session: _session, ...o }) => o,
    );
  },
});

export const status = mutation({
  args: { id: v.id("orders"), stage: v.number() },
  handler: async (ctx, { id, stage }) => {
    await requireStudio(ctx);
    check(Number.isInteger(stage) && ORDER_STAGES[stage], "Invalid order status");
    await ctx.db.patch("orders", id, { stage });
  },
});

export const adjust = mutation({
  args: { line, expected: v.number(), quantity: v.number() },
  handler: async (ctx, { line: target, expected, quantity }) => {
    await requireStudio(ctx);
    const { variant } = await getProductAndVariant(ctx, target);
    check(
      Number.isInteger(quantity) && quantity >= 0 && quantity <= 100000,
      "Invalid quantity",
    );
    const current = variant?.stock ?? DEFAULT_STOCK;
    check(
      current === expected,
      "Stock changed. Please review the new count.",
    );
    if (variant) {
      await ctx.db.patch("variants", variant._id, { stock: quantity });
    } else {
      await ctx.db.insert("variants", {
        productId: target.productId,
        size: target.size,
        stock: quantity,
      });
    }
  },
});
