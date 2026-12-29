<script lang="ts">
  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
  import { DELIVERY_FEE, formatMoney } from "@nguo/domain";
  import { Button } from "@nguo/ui";
  import Grid from "#lib/Grid.svelte";
  import { useStore } from "#lib/state/index.ts";

  const store = useStore();

  // Catalog order is creation order, so the first pieces are the newest drops.
  const fresh = $derived(store.catalog.products.slice(0, 8));
  const collections = $derived(store.catalog.collections);
  const count = (gender: string) =>
    store.catalog.products.filter((p) => p.gender === gender).length;

  const lines = $derived([
    {
      label: "Women",
      href: "/shop?for=Women",
      image: "/earth/shop1.webp",
      alt: "A model in a butter linen waistcoat against a blush wall",
      pieces: count("Women"),
    },
    {
      label: "Men",
      href: "/shop?for=Men",
      image: "/earth/shop0.webp",
      alt: "A model in an oat knit polo against a sand wall",
      pieces: count("Men"),
    },
  ]);
</script>

<svelte:head>
  <title>nguo® — clothing from our Nairobi studio</title>
  <meta
    name="description"
    content="Earth-toned clothing made at the nguo atelier in Nairobi. Free studio pickup, or city delivery for KSh 300."
  />
</svelte:head>

<section class="hero" aria-labelledby="hero-title">
  <img
    src="/look/campaign.webp"
    alt="Two models in an olive utility jacket and an oat knit polo"
    fetchpriority="high"
  />
  <div class="hero-copy">
    <p class="eyebrow">
      New season <span aria-hidden="true">✳</span> Earth Tones
    </p>
    <h1 id="hero-title">Earth tones, <em>cut</em> in Nairobi.</h1>
    <div class="hero-actions">
      <Button
        href="/shop"
        size="xl"
        class="bg-white text-foreground hover:bg-white/90 shadow-none"
      >
        Shop new in
      </Button>
      <Button
        href="/shop?edit=0"
        size="xl"
        variant="bare"
        class="text-white underline underline-offset-[6px] decoration-white/50 hover:decoration-white"
      >
        See the edit
      </Button>
    </div>
  </div>
</section>

<section class="pad lines" aria-label="Shop by line">
  {#each lines as line (line.label)}
    <a href={line.href} class="line-card">
      <img src={line.image} alt={line.alt} loading="lazy" />
      <span class="line-text">
        <strong>{line.label}</strong>
        <span>{line.pieces} {line.pieces === 1 ? "piece" : "pieces"}</span>
      </span>
      <span class="line-arrow" aria-hidden="true"><ArrowUpRight /></span>
    </a>
  {/each}
</section>

<section class="pad" aria-labelledby="new-title">
  <div class="section-head">
    <h2 id="new-title">New in</h2>
    <a href="/shop" class="see-all">Shop all <ArrowUpRight /></a>
  </div>
  {#if fresh.length}
    <Grid items={fresh} />
  {:else}
    <p class="empty">
      The catalog is loading. <a href="/shop">Browse the shop</a>.
    </p>
  {/if}
</section>

{#if collections.length}
  <section class="pad" aria-labelledby="edit-title">
    <div class="section-head">
      <h2 id="edit-title">The edits</h2>
      <a href="/shop?collections" class="see-all">
        All collections <ArrowUpRight />
      </a>
    </div>
    <div class="campaigns">
      {#each collections as c (c.slug)}
        <a href={"/shop?edit=" + c.order}>
          <img alt="" src={c.image} loading="lazy" />
          <h2>{c.title} <ArrowUpRight class="size-[0.7em]" /></h2>
        </a>
      {/each}
    </div>
  </section>
{/if}

<section class="pad">
  <div class="studio">
    <img
      src="/earth/sky.webp"
      alt="A model in the olive utility set under an open sky"
      loading="lazy"
    />
    <div class="studio-copy">
      <p class="eyebrow dark">The studio</p>
      <h2>Made at our <em>Nairobi</em> atelier</h2>
      <p class="lede">
        Every piece in the range comes out of our studio in Nairobi. Pick your
        order up from us, or have it brought to your door anywhere in the city.
      </p>
      <dl class="facts">
        <div>
          <dt>Studio pickup</dt>
          <dd>Free</dd>
        </div>
        <div>
          <dt>Nairobi delivery</dt>
          <dd>{formatMoney(DELIVERY_FEE)}</dd>
        </div>
        <div>
          <dt>Guest checkout</dt>
          <dd>No account needed</dd>
        </div>
      </dl>
    </div>
  </div>
</section>

<style>
  .hero {
    position: relative;
    margin: 12px var(--edge) 0;
    height: min(82svh, 780px);
    min-height: 460px;
    border-radius: 14px;
    overflow: hidden;
    background: #6f5236;
    color: white;
  }
  .hero img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 68% 30%;
  }
  .hero::after {
    content: "";
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, #1d140bb3 0%, #1d140b55 38%, transparent 62%),
      linear-gradient(0deg, #1d140b66 0%, transparent 35%);
  }
  .hero-copy {
    position: absolute;
    z-index: 1;
    left: clamp(24px, 4.5vw, 72px);
    bottom: clamp(28px, 5vw, 72px);
    max-width: min(640px, 80%);
  }
  .hero h1 {
    margin: 14px 0 30px;
    font-size: clamp(46px, 6.6vw, 112px);
    line-height: 0.98;
    letter-spacing: -0.065em;
    font-weight: 480;
    text-wrap: balance;
  }
  .hero-actions {
    display: flex;
    align-items: center;
    gap: 18px;
    flex-wrap: wrap;
  }
  .eyebrow {
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    display: flex;
    gap: 10px;
    align-items: center;
  }
  .eyebrow span {
    color: #e7daa8;
    font-size: 14px;
  }
  .eyebrow.dark {
    color: var(--brand-leaf);
  }

  .lines {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }
  .line-card {
    position: relative;
    display: block;
    border-radius: 10px;
    overflow: hidden;
    aspect-ratio: 1534 / 640;
    background: var(--sand);
  }
  .line-card img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 80% center;
    transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
  }
  .line-text {
    position: absolute;
    left: clamp(20px, 3vw, 40px);
    bottom: clamp(18px, 2.6vw, 36px);
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .line-text strong {
    font-size: clamp(30px, 3.4vw, 56px);
    font-weight: 480;
    letter-spacing: -0.06em;
    line-height: 1;
  }
  .line-text span {
    color: #4d4b44;
    font-size: 13px;
  }
  .line-arrow {
    position: absolute;
    top: 16px;
    right: 16px;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #ffffffd9;
    transition:
      background 0.2s,
      color 0.2s;
  }
  .line-arrow :global(svg) {
    width: 18px;
    height: 18px;
  }
  @media (hover: hover) {
    .line-card:hover img {
      transform: scale(1.03);
    }
    .line-card:hover .line-arrow {
      background: var(--olive);
      color: white;
    }
  }

  .section-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    margin: 40px 0 24px;
  }
  .section-head h2 {
    margin: 0;
  }
  .see-all {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-weight: 540;
    white-space: nowrap;
  }
  .see-all :global(svg) {
    width: 16px;
    height: 16px;
  }
  .see-all:hover {
    text-decoration: underline;
    text-underline-offset: 5px;
  }
  .empty {
    color: var(--muted-foreground);
  }
  .empty a {
    text-decoration: underline;
  }
  .campaigns {
    margin: 0;
  }
  .campaigns h2 {
    font-size: clamp(26px, 2.4vw, 40px);
  }

  .studio {
    display: grid;
    grid-template-columns: 1.1fr 1fr;
    background: var(--sand);
    border-radius: 14px;
    overflow: hidden;
    margin-top: 40px;
  }
  .studio img {
    width: 100%;
    height: 100%;
    min-height: 420px;
    object-fit: cover;
    object-position: 20% center;
  }
  .studio-copy {
    padding: clamp(32px, 5vw, 80px);
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 18px;
  }
  .studio-copy h2 {
    margin: 0;
    text-wrap: balance;
  }
  .lede {
    color: var(--muted-foreground);
    font-size: 15px;
    max-width: 44ch;
  }
  .facts {
    display: grid;
    grid-template-columns: repeat(3, auto);
    justify-content: start;
    gap: 28px;
    margin-top: 12px;
    padding-top: 22px;
    border-top: 1px solid var(--border);
  }
  .facts dt {
    font-size: 12px;
    color: var(--muted-foreground);
  }
  .facts dd {
    font-size: 17px;
    font-weight: 540;
    letter-spacing: -0.03em;
  }

  @media (max-width: 900px) {
    .studio {
      grid-template-columns: 1fr;
    }
    .studio img {
      min-height: 0;
      aspect-ratio: 16 / 10;
    }
  }
  @media (max-width: 680px) {
    .hero {
      margin: 8px var(--edge) 0;
      height: 76svh;
      min-height: 520px;
      border-radius: 12px;
    }
    .hero img {
      object-position: 60% 30%;
    }
    .hero::after {
      background: linear-gradient(
        0deg,
        #1d140bcc 0%,
        #1d140b66 40%,
        transparent 70%
      );
    }
    .hero-copy {
      left: 22px;
      right: 22px;
      bottom: 26px;
      max-width: none;
    }
    .lines {
      grid-template-columns: 1fr;
      gap: 12px;
    }
    .line-card {
      aspect-ratio: 1534 / 760;
    }
    .facts {
      grid-template-columns: 1fr 1fr;
      gap: 18px 24px;
    }
  }
</style>
