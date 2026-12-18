<script lang="ts">
  import { page } from "$app/state";
  import { Button } from "@nguo/ui";
  import {
    shop,
    stages,
    catalog,
    sizes,
    itemSizes,
    money,
    key,
    photo,
  } from "#lib/shop.svelte.ts";
  import Package from "@lucide/svelte/icons/package";
  import Truck from "@lucide/svelte/icons/truck";
  import ShoppingBag from "@lucide/svelte/icons/shopping-bag";
  import Layers from "@lucide/svelte/icons/layers";
  const s = shop();
  let stock = $derived(page.url.searchParams.has("inventory")),
    filter = $state(-1),
    query = $state(""),
    low = $state(false);
  const units = (id: number) =>
    itemSizes(id).reduce((n, size) => n + s.count({ id, size }), 0);
  const scarce = (id: number) =>
    itemSizes(id).some((size) => s.count({ id, size }) < 3);
  let flagged = $derived(catalog.filter(([id]) => scarce(id)));
  let stats = $derived([
    {
      label: "Order value",
      value: money(s.orders.reduce((n, o) => n + o.total, 0)),
      icon: ShoppingBag,
    },
    {
      label: "Awaiting packing",
      value: s.orders.filter((o) => !o.stage).length,
      icon: Package,
    },
    {
      label: "With rider",
      value: s.orders.filter((o) => o.stage === 2).length,
      icon: Truck,
    },
    {
      label: "Pieces in stock",
      value: catalog.reduce((n, [id]) => n + units(id), 0),
      icon: Layers,
    },
  ]);
  let orders = $derived(
    s.orders
      .map(o=>({o,number:o.number}))
      .filter(
        ({ o, number }) =>
          (filter < 0 || o.stage === filter) &&
          ("#" + number + " " + o.name + " " + o.items)
            .toLowerCase()
            .includes(query.toLowerCase().trim()),
      ),
  );
</script>

<div class="workspace">
  <section class="stack">
    <div class="line">
      <div>
        <h2>Studio overview</h2>
        <small>Nairobi　 /　 {s.ready?"Live · Local Convex":"Connecting…"}</small>
      </div>
      <Button href={stock ? "/dashboard" : "/dashboard?inventory"}>
        {stock ? "Orders" : "Inventory"} ↗
      </Button>
    </div>
    <div class="stats">
      {#each stats as stat}
        <div>
          <div><stat.icon />{stat.label}</div>
          <h3>{stat.value}</h3>
        </div>
      {/each}
    </div>
    <div class="sheet">
      <div class="line sheethead">
        <h3>{stock ? "Inventory" : "Orders"}</h3>
        {#if stock}<button
            class="view"
            aria-pressed={low}
            onclick={() => (low = !low)}
          >
            {low ? "Show all" : "Low stock"} ({flagged.length})
          </button>
        {:else}<input
            type="search"
            placeholder="Find order, customer or piece"
            aria-label="Search orders"
            bind:value={query}
          />{/if}
      </div>
      {#if stock}
        <div class="inventory rowhead">
          <span>Piece</span>{#each sizes as size}<span>
              {size}
            </span>{/each}<span>Total</span>
        </div>
        {#each low ? flagged : catalog as [id, name]}
          <div class="inventory">
            <div class="product">
              <img alt="" src={photo(id, true)} /><strong>{name}</strong>
            </div>
            {#each itemSizes(id) as size}
              {@const l = { id, size }}
              <label class:one={size === "One size"} class:low={s.count(l) < 3}>
                <span>{size}</span><input
                  aria-label={name + " " + size}
                  type="number"
                  min="0"
                  value={s.count(l)}
                  onchange={(e) => {
                    const n = Math.max(0, Math.floor(+e.currentTarget.value));
                    e.currentTarget.value=String(s.count(l)); void s.adjust(l,n);
                  }}
                />
              </label>
            {/each}
            <b>{units(id)}</b>
          </div>
        {:else}<p>All sizes have at least three units in stock.</p>{/each}
      {:else}
        <div class="stages">
          {#each ["All orders", ...stages] as label, i}<button
              class:current={filter === i - 1}
              onclick={() => (filter = i - 1)}
            >
              {label}
              <b>
                {i
                  ? s.orders.filter((o) => o.stage === i - 1).length
                  : s.orders.length}
              </b>
            </button>{/each}
        </div>
        <div class="order rowhead">
          <span>Order</span><span>Customer</span><span>Pieces</span><span>
            Delivery
          </span><span>Total</span><span>Status</span>
        </div>
        {#each orders as { o, number }}
          {@const piece = catalog.find((p) => o.items.startsWith(p[1]))}
          <div class="order">
            <small>#{number}</small><strong>{o.name}</strong>
            <div class="product">
              {#if piece}<img
                  src={photo(piece[0], true)}
                  alt=""
                />{/if}{o.items}
            </div>
            <span>{o.delivery}{#if o.phone}<br/><small>{o.phone}<br/>{o.address}</small>{/if}</span><strong>{money(o.total)}</strong>
            <select
              class={"stage" + o.stage}
              aria-label={"Status for " + o.name}
              value={o.stage} onchange={e=>{const n=Number(e.currentTarget.value);e.currentTarget.value=String(o.stage);void s.status(o._id,n)}}
            >
              {#each stages as x, i}<option value={i}>{x}</option>{/each}
            </select>
          </div>
        {:else}<p>No orders match this view.</p>{/each}
      {/if}
    </div>
  </section>
</div>

<style>
  label.one {
    grid-column: span 5;
    display: flex;
    gap: 12px;
    align-items: center;
  }
  label.one span {
    display: block;
  }
  .workspace {
    background: #f6f6f3;
    min-height: calc(100vh - 78px);
    padding: 42px var(--edge);
    font-size: 13px;
    font-variant-numeric: tabular-nums;
  }
  section {
    max-width: 1400px;
    margin: auto;
    gap: 28px;
  }
  h2 {
    font-size: 32px;
    margin-bottom: 8px;
  }
  .stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }
  .stats > div,
  .sheet {
    background: white;
    border: 1px solid #e6e6e1;
    border-radius: 14px;
    box-shadow: 0 2px 3px #00000004;
    overflow: hidden;
  }
  .stats > div {
    padding: 24px;
  }
  .stats > div:first-child {
    background: var(--olive);
    color: white;
  }
  .stats > div > div,
  .product,
  .stages {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .stats > div > div {
    opacity: 0.8;
  }
  .stats h3 {
    margin-top: 22px;
    font-size: 30px;
  }
  .sheethead,
  p {
    padding: 22px 26px;
  }
  .sheethead input {
    width: 260px;
  }
  .sheethead h3 {
    font-size: 21px;
  }
  .stages {
    padding: 0 26px;
    gap: 26px;
    overflow: auto;
  }
  .stages button {
    white-space: nowrap;
    color: #73746a;
    border-bottom: 2px solid transparent;
    padding: 12px 0;
  }
  .stages b {
    font-size: 11px;
    font-weight: 530;
    background: #f1f1ed;
    padding: 3px 7px;
    border-radius: 20px;
    margin-left: 4px;
  }
  .stages .current {
    border-color: var(--olive);
    color: #21241b;
    font-weight: 580;
  }
  .order,
  .inventory {
    display: grid;
    grid-template-columns: 0.6fr 1.15fr 2fr 1fr 1fr 130px;
    gap: 18px;
    align-items: center;
    padding: 12px 26px;
    border-top: 1px solid #ededeb;
    overflow-wrap: anywhere;
  }
  .inventory {
    grid-template-columns: 3fr repeat(6, 1fr);
  }
  .rowhead {
    background: #fafaf8;
    color: #73746a;
    font-size: 12px;
  }
  img {
    width: 38px;
    height: 46px;
    object-fit: cover;
    border-radius: 5px;
  }
  select {
    font-size: 12px;
    font-weight: 550;
    padding: 6px 28px 6px 13px;
    border: none;
    border-radius: 30px;
  }
  .stage0 {
    background-color: #fff1d7;
    color: #864806;
  }
  .stage1 {
    background-color: #eeebfe;
    color: #594095;
  }
  .stage2 {
    background-color: #e7f3ff;
    color: #254f84;
  }
  .stage3 {
    background-color: #e2f3e6;
    color: #205c36;
  }
  label span {
    display: none;
  }
  input[type="number"] {
    width: 76px;
    padding: 7px;
  }
  .low input {
    background: #fff1d7;
  }
  @media (max-width: 900px) {
    .stats {
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }
    .stats > div {
      padding: 16px 12px;
      font-size: 12px;
    }
    .stats h3 {
      font-size: 22px;
      margin-top: 15px;
    }
    .stats > div > div {
      gap: 5px;
    }
    .sheethead,
    .stages {
      padding: 14px;
    }
    .stages {
      padding-bottom: 0;
    }
    .order {
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      padding: 18px;
    }
    .order .product {
      grid-column: 1/-1;
    }
    .order strong:nth-child(2) {
      text-align: right;
    }
    .order select {
      grid-column: 2;
      grid-row: 4;
    }
    .inventory {
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 5px;
      padding: 14px;
    }
    .inventory .product {
      grid-column: 1/5;
    }
    .inventory b {
      grid-row: 1;
      grid-column: 5;
    }
    label,
    input[type="number"] {
      min-width: 0;
      width: 100%;
    }
    label span {
      display: block;
      font-size: 11px;
    }
    .rowhead {
      display: none;
    }
  }
</style>
