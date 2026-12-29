// @ts-nocheck -- preview-only stand-in for the Convex functions
// In-memory stand-in for nguo's Convex functions, seeded from seed.json. Preview only.
export function createDemoBackend(seed, opts = {}) {
  const DELIVERY_FEE = 300, DEFAULT_STOCK = seed.defaultStock ?? 5;
  const key = (p, s) => `${p}:${s}`;
  const products = seed.products.map((p) => ({ ...p, brandLabel: p.brandLabel }));
  const stock = {};
  for (const p of products) for (const s of p.sizes) stock[key(p.productId, s)] = seed.initialStockOverrides?.[key(p.productId, s)] ?? DEFAULT_STOCK;
  let next = 1021, t = Date.now() - 6 * 864e5;
  const orders = seed.initialOrders.map((o, i) => ({ _id: `demo_order_${i}`, _creationTime: (t += 864e5), ...o, number: next++, session: "demo", phone: "", address: "" }));
  const carts = new Map();
  const strip = (o) => { const { brandLabel, ...rest } = o; return brandLabel ? o : rest; };
  const cart = (s) => { if (!/^[a-f0-9-]{36}$/.test(s)) throw new Error("Invalid shopping session"); return carts.get(s); };
  const fail = (m) => { const e = new Error(m); e.convex = true; throw e; };
  const fns = {
    "store:catalog": () => ({ products: products.map(strip), categories: seed.categories, collections: seed.collections, stock: { ...stock } }),
    "store:stock": () => ({ ...stock }),
    "store:shopper": ({ session }) => {
      const c = cart(session);
      return { bag: c?.bag ?? [], saved: c?.saved ?? [], history: orders.filter((o) => o.session === session).sort((a, b) => b.number - a.number).map(({ items, total, delivery, number, stage }) => ({ items, total, delivery, number, stage })) };
    },
    "store:change": ({ session, action, productId, size }) => {
      const c = cart(session) ?? { bag: [], saved: [] };
      const p = products.find((x) => x.productId === productId) ?? fail("Unknown piece");
      if (action === "save") c.saved = c.saved.includes(productId) ? c.saved.filter((x) => x !== productId) : [...c.saved, productId];
      else {
        if (!p.sizes.includes(size)) fail("Invalid product or size");
        const m = (b) => b.productId === productId && b.size === size;
        if (action === "add") { if (c.bag.filter(m).length >= (stock[key(productId, size)] ?? DEFAULT_STOCK)) fail("This size is no longer available"); c.bag.push({ productId, size }); }
        else if (action === "clear") c.bag = c.bag.filter((x) => !m(x));
        else { const i = c.bag.findIndex(m); if (i >= 0) c.bag.splice(i, 1); }
      }
      carts.set(session, c); return null;
    },
    "store:checkout": ({ session, name, phone, address, pickup }) => {
      const c = cart(session); if (!c?.bag.length) fail("Your shopping bag is empty.");
      if (!name.trim() || !/^\+?\d{9,15}$/.test(phone)) fail("Enter a valid name and phone number");
      if (!pickup && !address.trim()) fail("Enter a delivery address");
      let total = pickup ? 0 : DELIVERY_FEE; const names = [];
      for (const l of c.bag) { const p = products.find((x) => x.productId === l.productId); total += p.price; names.push(`${p.name} / ${l.size}`); stock[key(l.productId, l.size)] = Math.max(0, (stock[key(l.productId, l.size)] ?? DEFAULT_STOCK) - 1); }
      const number = next++;
      orders.push({ _id: `demo_order_${number}`, _creationTime: Date.now(), session, number, items: names.join(", "), total, name: name.trim(), phone, address: pickup ? "" : address, stage: 0, delivery: pickup ? "Pickup" : "Nairobi" });
      c.bag = []; return number;
    },
    "store:orders": () => orders.slice().sort((a, b) => b.number - a.number).map(({ session, ...o }) => o),
    "store:status": ({ id, stage }) => { const o = orders.find((x) => x._id === id); if (o) o.stage = stage; return null; },
    "store:adjust": ({ line, quantity }) => { stock[key(line.productId, line.size)] = quantity; return null; },
    "store:redeemStudioInvite": () => true,
    "auth:currentUser": (_a, ctx) => (ctx.authed ? (opts.user ?? null) : null),
  };
  return {
    async handle(path, args, ctx = {}) {
      const fn = fns[path.replace(/\.js:/, ":")];
      if (!fn) return { status: "error", errorMessage: `Not available in the preview: ${path}`, logLines: [] };
      try { return { status: "success", value: (await fn(args ?? {}, ctx)) ?? null, logLines: [] }; }
      catch (e) { return { status: "error", errorMessage: e.message, errorData: e.convex ? e.message : undefined, logLines: [] }; }
    },
  };
}
