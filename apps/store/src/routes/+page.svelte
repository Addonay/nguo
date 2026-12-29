<script lang="ts">
  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import { DELIVERY_FEE, formatMoney, type ProductDTO } from "@nguo/domain";
  import { useStore } from "#lib/state/index.ts";
  import { parallax, progress, reveal } from "#lib/motion.ts";

  const store = useStore();
  const products = $derived(store.catalog.products);
  const byId = (id: number) => store.catalog.product(id);
  // Catalog order is creation order, so the first pieces are the newest.
  const fresh = $derived(products.slice(0, 8));
  const collections = $derived(store.catalog.collections);
  const count = (gender: string) =>
    products.filter((p) => p.gender === gender).length;

  // The opening statement, word by word, so it can light up as you scroll.
  const colour = (id: number, fallback: string) => byId(id)?.swatch ?? fallback;
  const statement = $derived([
    ..."Clothing in the colours of the land:".split(" ").map((t) => ({ t })),
    { t: "olive,", em: true, sw: colour(17, "#626041") },
    { t: "oat,", em: true, sw: colour(15, "#e2cfb3") },
    { t: "espresso", em: true, sw: colour(5, "#472e25") },
    { t: "and" },
    { t: "clay,", em: true, sw: colour(16, "#b3512e") },
    ..."made at our studio in Nairobi and worn everywhere else."
      .split(" ")
      .map((t) => ({ t })),
  ] as { t: string; em?: boolean; sw?: string }[]);

  const looks = $derived(
    [
      { id: 17, cls: "a", speed: 0.06 },
      { id: 5, cls: "b", speed: 0.14 },
      { id: 9, cls: "c", speed: 0.09 },
    ]
      .map((l) => ({ ...l, p: byId(l.id) }))
      .filter((l): l is typeof l & { p: ProductDTO } => Boolean(l.p)),
  );

  const tones = ["olive", "sand", "ink"] as const;

  let rail = $state<HTMLElement | null>(null);
  const slide = (dir: number) =>
    rail?.scrollBy({ left: dir * rail.clientWidth * 0.8, behavior: "smooth" });

  const services = [
    ["Studio pickup", "Free"],
    ["Nairobi delivery", formatMoney(DELIVERY_FEE)],
    ["Guest checkout", "No account needed"],
    ["Saved pieces", "Keep a shortlist"],
  ];
  const ticker = [
    "Made in Nairobi",
    "Free studio pickup",
    `City delivery ${formatMoney(DELIVERY_FEE)}`,
    "New season: Earth Tones",
    "Guest checkout",
  ];
</script>

<svelte:head>
  <title>nguo® — clothing from our Nairobi studio</title>
  <meta
    name="description"
    content="Earth-toned clothing made at the nguo studio in Nairobi. Free studio pickup, or city delivery for KSh 300."
  />
</svelte:head>

<!-- 1 · Hero -->
<section class="hero" aria-labelledby="hero-title">
  <div class="hero-media">
    <img
      use:parallax={0.18}
      src="/earth/sky.webp"
      alt="A model in the olive utility set walking under an open sky"
      fetchpriority="high"
    />
  </div>
  <div class="hero-top">
    <span>Collection 01 — Earth Tones</span>
    <span class="coords">Nairobi · 1.29° S, 36.82° E</span>
  </div>
  <h1 id="hero-title">
    <span class="mask"><span style="--i:0">Earth tones,</span></span>
    <span class="mask">
      <span style="--i:1"><em>cut</em> in Nairobi.</span>
    </span>
  </h1>
  <p class="hero-sub">
    <span style="--i:2">
      Waxed cotton, soft knits and linen in the colours of the land.
    </span>
  </p>
  <a
    class="badge"
    href="/shop?edit=0"
    aria-label="Shop the Earth Tones collection"
  >
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <path
          id="ring"
          d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0"
        />
      </defs>
      <text>
        <textPath href="#ring">Shop the collection ✳ nguo studio ✳</textPath>
      </text>
    </svg>
    <ArrowUpRight />
  </a>
  <span class="cue" aria-hidden="true">Scroll</span>
</section>

<!-- 2 · Ticker -->
<div class="ticker" aria-hidden="true">
  <div class="track">
    {#each [0, 1] as copy (copy)}
      <span class="run">
        {#each ticker as item (item)}<span>{item}</span><i>✳</i>{/each}
      </span>
    {/each}
  </div>
</div>

<!-- 3 · Statement -->
<section class="statement" use:progress style="--n:{statement.length}">
  <p class="label" use:reveal>(01) The idea</p>
  <p class="words">
    {#each statement as w, i (i)}
      <span class="w" style="--i:{i}">
        {#if w.em}<em>{w.t}</em>{#if w.sw}<i
              class="sw"
              style="background:{w.sw}"
            ></i>{/if}{:else}{w.t}{/if}
      </span>{" "}
    {/each}
  </p>
</section>

<!-- 4 · Lookbook -->
<section class="lookbook" aria-labelledby="look-title">
  <div class="look-head">
    <p class="label" use:reveal>(02) Lookbook</p>
    <h2 id="look-title" use:reveal={80}>
      Three ways to <em>wear</em> the season
    </h2>
  </div>
  <div class="look-grid">
    {#each looks as look, i (look.id)}
      <a
        href={"/product/" + look.id}
        class="look {look.cls}"
        use:reveal={i * 120}
        data-reveal="clip"
      >
        <span class="frame clip">
          <img
            use:parallax={look.speed}
            src={look.p.image}
            alt={look.p.name}
            loading="lazy"
          />
        </span>
        <span class="cap" use:reveal={i * 120 + 200}>
          <b>Look {String(i + 1).padStart(2, "0")}</b>
          <span>{look.p.name}</span>
          <span>{formatMoney(look.p.price)}</span>
        </span>
      </a>
    {/each}
    <div class="look-note" use:reveal={150}>
      <p>
        Layered neutrals, a waxed cotton shell and a fluid drape. Each piece
        works on its own and better together.
      </p>
      <a href="/shop?edit=0" class="text-link">
        Shop the edit <ArrowUpRight />
      </a>
    </div>
    <a
      href="/shop?edit=1"
      class="look wide"
      use:reveal={100}
      data-reveal="clip"
    >
      <span class="frame clip">
        <img
          use:parallax={0.1}
          src="/earth/edit0.webp"
          alt="The drape dress at golden hour"
          loading="lazy"
        />
      </span>
      <span class="cap" use:reveal={300}>
        <b>Golden Hour</b><span>The evening edit</span>
      </span>
    </a>
  </div>
</section>

<!-- 5 · New in rail -->
<section class="pieces" aria-labelledby="new-title">
  <div class="rail-head">
    <div>
      <p class="label" use:reveal>(03) New in</p>
      <h2 id="new-title" use:reveal={80}>Pieces of the season</h2>
    </div>
    <div class="rail-tools" use:reveal={160}>
      <button
        type="button"
        aria-label="Scroll pieces back"
        onclick={() => slide(-1)}
      >
        <ArrowLeft />
      </button>
      <button
        type="button"
        aria-label="Scroll pieces forward"
        onclick={() => slide(1)}
      >
        <ArrowRight />
      </button>
      <a href="/shop" class="text-link">Shop all <ArrowUpRight /></a>
    </div>
  </div>
  {#if fresh.length}
    <div class="rail" bind:this={rail}>
      {#each fresh as p, i (p.productId)}
        <a
          class="card"
          href={"/product/" + p.productId}
          use:reveal={Math.min(i, 4) * 90}
        >
          <span class="card-img">
            <img src={p.image} alt={p.name} loading="lazy" />
            {#if p.flatImage !== p.image}<img
                class="alt"
                src={p.flatImage}
                alt=""
                loading="lazy"
              />{/if}
            <span class="tag">{p.gender}</span>
          </span>
          <span class="card-line">
            <b>{p.name}</b><span>{formatMoney(p.price)}</span>
          </span>
          <span class="card-colour">
            <i style="background:{p.swatch}"></i>{p.color}
          </span>
        </a>
      {/each}
    </div>
  {:else}
    <p class="empty">
      The catalog is loading. <a href="/shop">Browse the shop</a>.
    </p>
  {/if}
</section>

<!-- 6 · The edits, stacked as you scroll -->
{#if collections.length}
  <section class="edits" aria-labelledby="edits-title">
    <div class="edits-head">
      <p class="label" use:reveal>(04) The edits</p>
      <h2 id="edits-title" use:reveal={80}>Three stories, one palette</h2>
    </div>
    <div class="stack-cards">
      {#each collections as c, i (c.slug)}
        <a
          class="edit {tones[i % tones.length]}"
          href={"/shop?edit=" + c.order}
          style="--k:{i}"
        >
          <span class="edit-copy">
            <span class="edit-num">
              {String(i + 1).padStart(2, "0")} / {String(
                collections.length,
              ).padStart(2, "0")}
            </span>
            <span class="edit-title">{c.title}</span>
            <span class="edit-meta">
              {c.productIds.length} pieces <ArrowUpRight />
            </span>
          </span>
          <span class="edit-img">
            <img use:parallax={0.08} src={c.image} alt="" loading="lazy" />
          </span>
        </a>
      {/each}
    </div>
  </section>
{/if}

<!-- 7 · Atelier -->
<section class="atelier" aria-labelledby="atelier-title">
  <div class="atelier-copy">
    <p class="label" use:reveal>(05) The atelier</p>
    <h2 id="atelier-title" use:reveal={80}>
      Made at our <em>Nairobi</em> atelier
    </h2>
    <p class="lede" use:reveal={160}>
      Every piece in the range comes out of our studio in Nairobi. Pick your
      order up from us, or have it brought to your door anywhere in the city.
    </p>
    <ol class="services">
      {#each services as [name, value], i (name)}
        <li use:reveal={200 + i * 90}>
          <span class="n">{String(i + 1).padStart(2, "0")}</span>
          <span>{name}</span>
          <b>{value}</b>
        </li>
      {/each}
    </ol>
  </div>
  <div class="collage" aria-hidden="true">
    {#each [[17, "c1", 0.16], [15, "c2", 0.05], [9, "c3", 0.24]] as [id, cls, speed] (id)}
      {@const p = byId(id as number)}
      {#if p}
        <span
          class="flat {cls}"
          use:reveal={(id as number) * 10}
          data-reveal="fade"
        >
          <img
            use:parallax={speed as number}
            src={p.flatImage}
            alt=""
            loading="lazy"
          />
        </span>
      {/if}
    {/each}
  </div>
</section>

<!-- 8 · Closing -->
<section class="closing" aria-labelledby="closing-title">
  <div class="closing-media">
    <img use:parallax={0.12} src="/earth/shop0.webp" alt="" loading="lazy" />
  </div>
  <div class="closing-copy">
    <h2 id="closing-title" use:reveal>Find your <em>piece</em>.</h2>
    <div class="closing-links" use:reveal={120}>
      <a href="/shop" class="pill">Shop all pieces</a>
      <a href="/shop?for=Women" class="text-link">Women · {count("Women")}</a>
      <a href="/shop?for=Men" class="text-link">Men · {count("Men")}</a>
    </div>
  </div>
</section>

<style>
  /* ---------- shared ---------- */
  .label {
    font-size: 12px;
    font-weight: 560;
    letter-spacing: 0.02em;
    color: var(--muted-foreground);
    margin-bottom: 14px;
  }
  h2 {
    font-size: clamp(36px, 4.6vw, 80px);
    letter-spacing: -0.06em;
    line-height: 1;
    text-wrap: balance;
  }
  .text-link {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-weight: 540;
    white-space: nowrap;
    background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px
      no-repeat;
    transition: background-size 0.35s ease;
    padding-bottom: 2px;
  }
  .text-link:hover {
    background-size: 100% 1px;
  }
  .text-link :global(svg) {
    width: 16px;
    height: 16px;
  }
  .empty {
    color: var(--muted-foreground);
    padding: 0 var(--edge);
  }
  img {
    display: block;
  }

  /* ---------- 1 · hero ---------- */
  .hero {
    position: relative;
    height: clamp(560px, calc(100svh - 111px), 920px);
    overflow: hidden;
    color: white;
    background: #3d4a5c;
    isolation: isolate;
  }
  .hero-media {
    position: absolute;
    inset: 0;
    z-index: -1;
    overflow: hidden;
    animation: settle 2.2s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }
  .hero-media img {
    position: absolute;
    inset: -10% 0;
    width: 100%;
    height: 120%;
    object-fit: cover;
    object-position: 18% 40%;
  }
  .hero-media::after {
    content: "";
    position: absolute;
    inset: 0;
    background:
      linear-gradient(270deg, #0f1a2a8c 0%, #0f1a2a33 45%, transparent 70%),
      linear-gradient(0deg, #1b130a8c 0%, transparent 40%);
  }
  .hero-top {
    position: absolute;
    top: 28px;
    left: var(--edge);
    right: var(--edge);
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    animation: rise 1s 0.5s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }
  .hero h1 {
    position: absolute;
    right: var(--edge);
    bottom: clamp(110px, 14vh, 170px);
    margin: 0;
    text-align: right;
    font-size: clamp(58px, 9.4vw, 176px);
    line-height: 0.92;
    letter-spacing: -0.07em;
    font-weight: 470;
  }
  .mask {
    display: block;
    overflow: hidden;
    padding: 0 0.04em 0.08em;
  }
  .mask > span,
  .hero-sub > span {
    display: inline-block;
    animation: rise 1.2s calc(0.25s + var(--i) * 0.14s)
      cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }
  .hero-sub {
    position: absolute;
    right: var(--edge);
    bottom: clamp(64px, 8vh, 104px);
    max-width: 34ch;
    text-align: right;
    font-size: 15px;
    color: #ffffffd9;
    overflow: hidden;
  }
  .badge {
    position: absolute;
    left: var(--edge);
    bottom: clamp(40px, 6vh, 72px);
    width: 128px;
    height: 128px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: #ffffff1f;
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    border: 1px solid #ffffff40;
    transition:
      transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1),
      background 0.3s;
    animation: pop 1s 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }
  .badge svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    fill: white;
    font:
      600 9.6px "Inter Variable",
      sans-serif;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    animation: spin 18s linear infinite;
  }
  .badge :global(> svg:last-child) {
    width: 26px;
    height: 26px;
    transition: transform 0.4s;
  }
  .badge:hover {
    background: var(--olive);
    transform: scale(1.06);
  }
  .badge:hover :global(> svg:last-child) {
    transform: rotate(45deg);
  }
  .cue {
    position: absolute;
    left: 50%;
    bottom: 22px;
    transform: translateX(-50%);
    font-size: 11px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    padding-bottom: 34px;
    opacity: 0.85;
  }
  .cue::after {
    content: "";
    position: absolute;
    left: 50%;
    bottom: 0;
    width: 1px;
    height: 26px;
    background: white;
    transform-origin: top;
    animation: drip 1.8s ease-in-out infinite;
  }

  /* ---------- 2 · ticker ---------- */
  .ticker {
    background: var(--olive);
    color: var(--olive-foreground);
    overflow: hidden;
    padding: 18px 0;
    font-size: clamp(18px, 1.8vw, 26px);
    letter-spacing: -0.03em;
    white-space: nowrap;
  }
  .track {
    display: flex;
    width: max-content;
    animation: marquee 38s linear infinite;
  }
  .run {
    display: flex;
    align-items: center;
  }
  .run span {
    padding: 0 28px;
  }
  .run i {
    font-style: normal;
    color: #e7daa8;
  }

  /* ---------- 3 · statement ---------- */
  .statement {
    padding: clamp(96px, 14vw, 220px) var(--edge);
    max-width: 1320px;
    margin: 0 auto;
  }
  .words {
    font-size: clamp(30px, 4.4vw, 72px);
    line-height: 1.12;
    letter-spacing: -0.055em;
    font-weight: 460;
  }
  .w {
    opacity: clamp(0.14, calc(var(--p, 1) * (var(--n) + 6) - var(--i)), 1);
    transition: opacity 0.15s linear;
  }
  .w em {
    font-size: 1.04em;
  }
  .sw {
    display: inline-block;
    width: 0.42em;
    height: 0.42em;
    border-radius: 50%;
    margin: 0 0.04em 0 0.14em;
    vertical-align: 0.18em;
    box-shadow: 0 0 0 1px #0000001a;
  }

  /* ---------- 4 · lookbook ---------- */
  .lookbook {
    padding: 0 var(--edge);
    max-width: 1440px;
    margin: 0 auto;
  }
  .look-head {
    margin-bottom: clamp(40px, 5vw, 72px);
  }
  .look-grid {
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    column-gap: clamp(12px, 1.6vw, 24px);
    row-gap: clamp(56px, 7vw, 110px);
    align-items: start;
  }
  .look {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .frame {
    position: relative;
    display: block;
    overflow: hidden;
    border-radius: 6px;
    background: var(--sand);
    aspect-ratio: 3 / 4;
  }
  .frame img {
    position: absolute;
    inset: -10% 0;
    width: 100%;
    height: 120%;
    object-fit: cover;
  }
  .frame::after {
    content: "";
    position: absolute;
    inset: 0;
    background: #00000000;
    transition: background 0.4s;
  }
  .look:hover .frame::after {
    background: #0000000f;
  }
  .cap {
    display: flex;
    gap: 14px;
    font-size: 13px;
    color: var(--muted-foreground);
  }
  .cap b {
    color: var(--foreground);
    font-weight: 600;
  }
  .cap span:last-child {
    margin-left: auto;
  }
  .a {
    grid-column: 1 / span 4;
  }
  .b {
    grid-column: 6 / span 3;
    margin-top: clamp(80px, 12vw, 200px);
  }
  .c {
    grid-column: 10 / span 3;
    margin-top: clamp(20px, 3vw, 48px);
  }
  .look-note {
    grid-column: 1 / span 3;
    align-self: end;
    display: flex;
    flex-direction: column;
    gap: 18px;
    font-size: 15px;
    color: var(--muted-foreground);
    max-width: 30ch;
  }
  .look-note a {
    color: var(--foreground);
  }
  .wide {
    grid-column: 5 / span 8;
  }
  .wide .frame {
    aspect-ratio: 1983 / 640;
  }

  /* ---------- 5 · rail ---------- */
  .pieces {
    padding-top: clamp(110px, 12vw, 200px);
  }
  .rail-head {
    display: flex;
    justify-content: space-between;
    align-items: end;
    gap: 24px;
    padding: 0 var(--edge);
    margin-bottom: 36px;
  }
  .rail-tools {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .rail-tools button {
    width: 46px;
    height: 46px;
    border-radius: 50%;
    border: 1px solid var(--border);
    display: grid;
    place-items: center;
    transition:
      background 0.25s,
      color 0.25s,
      border-color 0.25s;
  }
  .rail-tools button:hover {
    background: var(--foreground);
    color: white;
    border-color: var(--foreground);
  }
  .rail-tools button :global(svg) {
    width: 18px;
    height: 18px;
  }
  .rail-tools .text-link {
    margin-left: 14px;
  }
  .rail {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: clamp(240px, 22vw, 340px);
    gap: 16px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-padding: 0 var(--edge);
    padding: 0 var(--edge) 12px;
    scrollbar-width: none;
  }
  .rail::-webkit-scrollbar {
    display: none;
  }
  .card {
    scroll-snap-align: start;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .card-img {
    position: relative;
    display: block;
    overflow: hidden;
    border-radius: 6px;
    aspect-ratio: 3 / 4;
    background: var(--sand);
  }
  .card-img img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition:
      transform 0.9s cubic-bezier(0.2, 0.7, 0.2, 1),
      opacity 0.5s;
  }
  .card-img .alt {
    opacity: 0;
  }
  .tag {
    position: absolute;
    left: 10px;
    top: 10px;
    font-size: 11px;
    padding: 4px 9px;
    border-radius: 999px;
    background: #ffffffd9;
    backdrop-filter: blur(6px);
  }
  @media (hover: hover) {
    .card:hover .card-img img {
      transform: scale(1.04);
    }
    .card:hover .card-img .alt {
      opacity: 1;
    }
  }
  .card-line {
    display: flex;
    justify-content: space-between;
    gap: 12px;
  }
  .card-line b {
    font-weight: 560;
  }
  .card-colour {
    display: flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
    color: var(--muted-foreground);
    margin-top: -4px;
  }
  .card-colour i {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    box-shadow: 0 0 0 1px #0002;
  }

  /* ---------- 6 · edits ---------- */
  .edits {
    padding: clamp(110px, 12vw, 200px) var(--edge) 0;
    max-width: 1440px;
    margin: 0 auto;
  }
  .edits-head {
    margin-bottom: 40px;
  }
  .stack-cards {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .edit {
    position: sticky;
    top: calc(96px + var(--k) * 18px);
    display: grid;
    grid-template-columns: 5fr 7fr;
    height: min(72vh, 600px);
    min-height: 420px;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 -12px 40px #0000001f;
  }
  .edit.olive {
    background: var(--olive);
    color: white;
  }
  .edit.sand {
    background: #ebe5d8;
  }
  .edit.ink {
    background: var(--brand-ink);
    color: white;
  }
  .edit-copy {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: clamp(28px, 3.4vw, 56px);
  }
  .edit-num {
    font-size: 13px;
    opacity: 0.7;
    letter-spacing: 0.04em;
  }
  .edit-title {
    font-size: clamp(48px, 6.4vw, 112px);
    letter-spacing: -0.07em;
    line-height: 0.92;
    font-weight: 470;
  }
  .edit-meta {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-weight: 540;
  }
  .edit-meta :global(svg) {
    width: 20px;
    height: 20px;
    transition: transform 0.4s;
  }
  .edit:hover .edit-meta :global(svg) {
    transform: rotate(45deg);
  }
  .edit-img {
    position: relative;
    overflow: hidden;
  }
  .edit-img img {
    position: absolute;
    inset: -10% 0;
    width: 100%;
    height: 120%;
    object-fit: cover;
    object-position: 72% center;
    transition: scale 1.2s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  .edit:hover .edit-img img {
    scale: 1.04;
  }

  /* ---------- 7 · atelier ---------- */
  .atelier {
    margin: clamp(110px, 12vw, 200px) var(--edge) 0;
    padding: clamp(48px, 6vw, 110px);
    background: var(--sand);
    border-radius: 16px;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: clamp(32px, 5vw, 80px);
    align-items: center;
    overflow: hidden;
  }
  .atelier h2 {
    margin-bottom: 22px;
  }
  .lede {
    color: var(--muted-foreground);
    font-size: 16px;
    max-width: 44ch;
  }
  .services {
    margin-top: 36px;
    border-top: 1px solid var(--border);
  }
  .services li {
    display: grid;
    grid-template-columns: 44px 1fr auto;
    align-items: baseline;
    gap: 12px;
    padding: 18px 0;
    border-bottom: 1px solid var(--border);
    font-size: 16px;
  }
  .services .n {
    font-size: 12px;
    color: var(--muted-foreground);
  }
  .services b {
    font-weight: 560;
  }
  .collage {
    position: relative;
    height: clamp(420px, 44vw, 620px);
  }
  .flat {
    position: absolute;
    overflow: hidden;
    border-radius: 8px;
    background: white;
    box-shadow: 0 24px 60px #3a33241f;
    aspect-ratio: 3 / 4;
  }
  .flat img {
    position: absolute;
    inset: -10% 0;
    width: 100%;
    height: 120%;
    object-fit: cover;
  }
  .c1 {
    width: 46%;
    left: 0;
    top: 6%;
  }
  .c2 {
    width: 40%;
    right: 2%;
    top: 0;
  }
  .c3 {
    width: 38%;
    left: 34%;
    bottom: 0;
  }

  /* ---------- 8 · closing ---------- */
  .closing {
    position: relative;
    margin: clamp(110px, 12vw, 200px) var(--edge) 0;
    border-radius: 16px;
    overflow: hidden;
    min-height: clamp(420px, 42vw, 620px);
    display: flex;
    align-items: center;
    background: #e9d6c2;
  }
  .closing-media {
    position: absolute;
    inset: 0;
    overflow: hidden;
  }
  .closing-media img {
    position: absolute;
    inset: -10% 0;
    width: 100%;
    height: 120%;
    object-fit: cover;
    object-position: 75% center;
  }
  .closing-copy {
    position: relative;
    padding: clamp(32px, 6vw, 96px);
  }
  .closing h2 {
    font-size: clamp(56px, 8vw, 150px);
    letter-spacing: -0.075em;
    margin-bottom: 32px;
  }
  .closing-links {
    display: flex;
    align-items: center;
    gap: 24px;
    flex-wrap: wrap;
  }
  .pill {
    display: inline-flex;
    align-items: center;
    height: 52px;
    padding: 0 26px;
    border-radius: 999px;
    background: var(--foreground);
    color: white;
    font-weight: 540;
    transition:
      transform 0.3s,
      background 0.3s;
  }
  .pill:hover {
    background: var(--olive);
    transform: translateY(-2px);
  }

  /* ---------- keyframes ---------- */
  @keyframes rise {
    from {
      transform: translateY(110%);
      opacity: 0;
    }
  }
  @keyframes settle {
    from {
      transform: scale(1.12);
      filter: brightness(0.75);
    }
  }
  @keyframes pop {
    from {
      transform: scale(0.6);
      opacity: 0;
    }
  }
  @keyframes spin {
    to {
      rotate: 360deg;
    }
  }
  @keyframes drip {
    0% {
      transform: scaleY(0);
    }
    50% {
      transform: scaleY(1);
      transform-origin: top;
    }
    51% {
      transform-origin: bottom;
    }
    100% {
      transform: scaleY(0);
      transform-origin: bottom;
    }
  }
  @keyframes marquee {
    to {
      transform: translateX(-50%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .hero-media,
    .hero-top,
    .mask > span,
    .hero-sub > span,
    .badge,
    .badge svg,
    .cue::after,
    .track {
      animation: none;
    }
  }

  /* ---------- tablet / phone ---------- */
  @media (max-width: 980px) {
    .look-grid {
      grid-template-columns: repeat(6, 1fr);
    }
    .a {
      grid-column: 1 / span 4;
    }
    .b {
      grid-column: 3 / span 4;
      margin-top: 0;
    }
    .c {
      grid-column: 1 / span 3;
      margin-top: -40px;
    }
    .look-note {
      grid-column: 4 / span 3;
      align-self: center;
    }
    .wide {
      grid-column: 1 / -1;
    }
    .edit {
      grid-template-columns: 1fr;
      grid-template-rows: auto 1fr;
      height: min(78svh, 640px);
    }
    .edit-copy {
      gap: 18px;
    }
    .atelier {
      grid-template-columns: 1fr;
    }
  }
  @media (max-width: 680px) {
    .hero {
      height: clamp(560px, calc(100svh - 96px), 760px);
    }
    .hero-media img {
      object-position: 12% 40%;
    }
    .hero-media::after {
      background: linear-gradient(
        0deg,
        #1b130ad9 0%,
        #1b130a66 42%,
        transparent 68%
      );
    }
    .hero-top {
      top: 18px;
      font-size: 10px;
    }
    .coords {
      display: none;
    }
    .hero h1 {
      left: var(--edge);
      text-align: left;
      bottom: 150px;
      font-size: clamp(52px, 15vw, 76px);
    }
    .hero-sub {
      left: var(--edge);
      right: auto;
      text-align: left;
      bottom: 106px;
      font-size: 14px;
    }
    .badge {
      left: auto;
      right: var(--edge);
      bottom: 22px;
      width: 88px;
      height: 88px;
    }
    .badge svg {
      font-size: 11.5px;
      letter-spacing: 0.12em;
    }
    .cue {
      display: none;
    }
    .ticker {
      padding: 14px 0;
    }
    .cap {
      flex-wrap: wrap;
      gap: 2px 10px;
    }
    .cap b {
      width: 100%;
    }
    .cap span:last-child {
      margin-left: 0;
    }
    .closing-links {
      gap: 14px 20px;
    }
    .rail-head {
      flex-direction: column;
      align-items: start;
    }
    .rail-tools button {
      display: none;
    }
    .rail-tools .text-link {
      margin: 0;
    }
    .rail {
      grid-auto-columns: 68%;
    }
    .edit {
      top: calc(80px + var(--k) * 12px);
      min-height: 0;
      height: 72svh;
    }
    .atelier {
      padding: 32px 22px;
    }
    .collage {
      height: 92vw;
    }
    .closing {
      align-items: end;
      min-height: 560px;
    }
    .closing-media img {
      object-position: 82% center;
    }
    .closing-copy {
      padding: 28px 22px;
      background: linear-gradient(0deg, #f3e7dbf2 30%, transparent);
      width: 100%;
    }
  }
</style>
