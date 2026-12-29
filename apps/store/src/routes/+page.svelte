<script lang="ts">
  import PartnerStrip from "#lib/PartnerStrip.svelte";
  import { useStore } from "#lib/state/index.ts";
  import { addToBagForm } from "#lib/store.remote.ts";
  import "@fontsource-variable/montserrat";
  import "@fontsource-variable/montserrat/wght-italic.css";
  import Menu from "@lucide/svelte/icons/menu";
  import Pause from "@lucide/svelte/icons/pause";
  import Play from "@lucide/svelte/icons/play";
  import Bag from "@lucide/svelte/icons/shopping-bag";
  import User from "@lucide/svelte/icons/user-round";
  import X from "@lucide/svelte/icons/x";
  import { formatMoney } from "@nguo/domain";
  import { Button, Dialog } from "@nguo/ui";

  const store = useStore();

  const slides = $derived([
    {
      src: "/catalog/portrait.webp",
      href: "/shop?edit=0",
      label: "Earth Tones Edit",
      pos: "center 18%",
    },
    {
      src: store.catalog.photo(17) || "/earth/295-0.webp",
      href: "/product/17",
      label: store.catalog.product(17)?.name ?? "Safi utility jacket",
      pos: "center 8%",
    },
    {
      src: store.catalog.photo(15) || "/earth/295-1.webp",
      href: "/product/15",
      label: store.catalog.product(15)?.name ?? "Kito knit polo",
      pos: "center 14%",
    },
    {
      src: store.catalog.photo(5) || "/earth/295-2.webp",
      href: "/product/5",
      label: store.catalog.product(5)?.name ?? "Drape maxi dress",
      pos: "center 12%",
    },
  ]);

  const bestSellers = $derived(store.catalog.bestSellers);
  const latestProducts = $derived(store.catalog.latest);
  const brandItems = $derived(
    [
      "Under Armour",
      "Ralph Lauren",
      "Prada",
      "Chanel",
      "Louis Vuitton",
      "Gucci",
    ].map((label) => {
      const match = store.catalog.featuredBrands.find(
        (p) => p.brandLabel === label,
      );
      return { label, product: match };
    }),
  );
  const chosenProduct = $derived(
    store.ui.quickAddProductId !== null
      ? store.catalog.product(store.ui.quickAddProductId)
      : undefined,
  );

  $effect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    store.ui.heroPaused = reduced.matches;
    const onMotionChange = () => {
      store.ui.heroPaused = reduced.matches;
    };
    reduced.addEventListener("change", onMotionChange);

    const timer = window.setInterval(() => {
      if (
        !store.ui.heroPaused &&
        !store.ui.heroHovering &&
        !document.hidden &&
        !store.ui.quickAddOpen &&
        !store.ui.footerOpen
      ) {
        store.ui.heroSlide = (store.ui.heroSlide + 1) % slides.length;
      }
    }, 3500);

    return () => {
      window.clearInterval(timer);
      reduced.removeEventListener("change", onMotionChange);
    };
  });

  const links = [
    ["Home", "#home"],
    ["Product", "#latest"],
    ["Brand", "#brands"],
    ["Help", "#help"],
  ];
  const groups = [
    ["men", "Man", "?for=Men"],
    ["women", "Woman", "?for=Women"],
    ["kids", "Children", "?for=Children"],
    ["older", "Old", "?category=Classic"],
  ];
</script>

{#snippet arrow()}
  <svg
    aria-hidden="true"
    viewBox="0 0 100 100"
    fill="none"
    stroke="currentColor"
    stroke-width="5"
  >
    <path d="M8 92 92 8M8 8H92V92" />
  </svg>
{/snippet}

{#snippet mark()}
  <a href="#home">
    <span class="mark">
      <svg viewBox="0 0 40 44" aria-hidden="true">
        <circle cx="20" cy="5" r="4" /><path
          d="M8 13 A16 16 0 1 0 32 13"
          stroke="currentColor"
          stroke-width="7"
          fill="none"
        />
      </svg>UiXSHUVO
    </span>
  </a>
{/snippet}

<div class="canvas" id="home">
  <div class="page">
    <div class="mast">
      {@render mark()}
      <div class="navigation" class:open={store.ui.mobileMenu}>
        {#each links as [name, href]}
          <a {href} onclick={() => (store.ui.mobileMenu = false)}>{name}</a>
        {/each}
        <a class="smallOnly" href="/account">
          {store.auth.user ? store.auth.user.name : "Account"}
        </a>
        <a class="smallOnly" href="/shop?saved">Saved pieces</a>
        <a class="smallOnly" href="/bag">Bag ({store.cart.count})</a>
      </div>
      <div class="actions">
        <a
          href="/account"
          aria-label={store.auth.user
            ? `Account (${store.auth.user.name})`
            : "Account"}
        >
          <User />{#if store.auth.user}<i class="acct-dot" aria-hidden="true"
            ></i>{/if}
        </a>
        <a href="/bag" aria-label="Shopping bag">
          <Bag />{#if store.cart.count}<b>{store.cart.count}</b>{/if}
        </a>
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        class="smallOnly"
        aria-label="Menu"
        aria-expanded={store.ui.mobileMenu}
        onclick={() => (store.ui.mobileMenu = !store.ui.mobileMenu)}
      >
        {#if store.ui.mobileMenu}<X />{:else}<Menu />{/if}
      </Button>
    </div>

    <section class="intro">
      <h1>
        <span>SLAY THE</span><span>
          DAY IN<span class="audience">
            <img src="/catalog/portrait.webp" alt="" /><b>+10K</b>
          </span>
        </span><a href="#categories">STYLE {@render arrow()}</a>
      </h1>

      <div
        class="portrait-wrap"
        role="region"
        aria-roledescription="carousel"
        aria-label="Trending looks"
        onmouseenter={() => (store.ui.heroHovering = true)}
        onmouseleave={() => (store.ui.heroHovering = false)}
      >
        <a
          class="portrait"
          aria-label={`Trending collection — ${slides[store.ui.heroSlide].label}`}
          href={slides[store.ui.heroSlide].href}
        >
          <svg class="defs" aria-hidden="true">
            <defs>
              <clipPath id="portrait-mask" clipPathUnits="objectBoundingBox">
                <path
                  d="M.18 0H.74Q.78 0 .78 .027T.82 .054H.88Q.92 .054 .92 .027T.96 0Q1 0 1 .034V.966Q1 1 .96 1H.04Q0 1 0 .966V.407Q0 .373 .04 .373H.097Q.137 .373 .137 .339V.034Q.137 0 .18 0Z"
                />
              </clipPath>
            </defs>
          </svg>
          {#each slides as item, i (item.src)}
            <img
              class:current={i === store.ui.heroSlide}
              src={item.src}
              style:object-position={item.pos}
              alt={i === store.ui.heroSlide ? item.label : ""}
              aria-hidden={i !== store.ui.heroSlide}
            />
          {/each}
          <span class="look-tag" aria-hidden="true">
            {slides[store.ui.heroSlide].label}
          </span>
          <span class="trending-word">Trending</span>
        </a>

        <div class="slide-bar" aria-label="Trending look controls">
          <div
            class="slide-dots"
            role="group"
            aria-label="Choose a trending look"
          >
            {#each slides as item, i}
              <Button
                variant="bare"
                size="none"
                class="slide-dot"
                aria-label={`Look ${i + 1} of ${slides.length}: ${item.label}`}
                aria-current={i === store.ui.heroSlide ? "true" : undefined}
                onclick={() =>
                  store.ui.selectHeroSlide(i, item.label, slides.length)}
              >
                <span aria-hidden="true"></span>
              </Button>
            {/each}
          </div>
          <Button
            variant="bare"
            size="icon-xs"
            class="slide-toggle"
            aria-label={store.ui.heroPaused
              ? "Play trending rotation"
              : "Pause trending rotation"}
            aria-pressed={store.ui.heroPaused}
            onclick={() => (store.ui.heroPaused = !store.ui.heroPaused)}
          >
            {#if store.ui.heroPaused}<Play />{:else}<Pause />{/if}
          </Button>
        </div>
        <p class="sr-only" role="status" aria-live="polite">
          {store.ui.heroAnnouncement}
        </p>
      </div>

      <a class="outfits" href="/shop">
        <svg
          class="shape"
          aria-hidden="true"
          viewBox="0 0 645 311"
          preserveAspectRatio="none"
        >
          <path
            fill="white"
            d="M26 0H365Q387 0 387 22Q387 44 409 44H521Q543 44 543 66Q543 88 565 88H619Q645 88 645 114V285Q645 311 619 311H337Q311 311 311 285V248Q311 222 285 222H67A22 22 0 0 0 67 266H177A22.5 22.5 0 0 1 177 311H26Q0 311 0 285V26Q0 0 26 0Z"
          />
        </svg>
        <span class="eyebrow">
          <svg
            viewBox="0 0 30 30"
            aria-hidden="true"
            stroke="currentColor"
            stroke-width="2.6"
          >
            <path d="M0 15H30M2 1L28 29M2 29L28 1" />
          </svg> OUR PRODUCT
        </span>
        <span class="figure"><strong>120,000+</strong> OUTFITS</span>
        <span class="more">EXPLORE {@render arrow()}</span>
      </a>
    </section>

    <div class="partners"><PartnerStrip /></div>

    <section id="categories">
      <h2>CATEGORIES</h2>
      <div class="groups">
        {#each groups as [, label, q], idx}
          <a href={"/shop" + q}>
            <svg class="shape" aria-hidden="true" viewBox="0 0 655 314">
              <path
                fill="white"
                d="M26 0H560Q575 0 564 13A55 55 0 0 0 641 87Q655 77 655 92V288Q655 314 629 314H235Q221 314 221 301T207 288H13A11 11 0 1 1 13 266H30Q46 266 46 254T30 242H14Q0 242 0 228V26Q0 0 26 0Z"
              />
              <path
                d="M0 249H200M0 150L100 249M191 142L99 249"
                stroke="#edf0e7"
                stroke-width="22"
                stroke-linecap="round"
                fill="none"
              />
            </svg>
            <strong>{label}</strong><img
              src={"/catalog/person-" + idx + ".webp"}
              alt=""
            /><i>{@render arrow()}</i>
          </a>
        {/each}
      </div>
    </section>

    <section class="best">
      <svg
        class="shape"
        aria-hidden="true"
        viewBox="0 0 1334 987"
        preserveAspectRatio="none"
      >
        <path
          fill="#07191b"
          d="M28 0H651Q670 0 675 22T699 44H1306Q1334 44 1334 72V959Q1334 987 1306 987H684Q665 987 660 965T636 943H28Q0 943 0 915V28Q0 0 28 0Z"
        />
      </svg>
      <div class="bar">
        <h2>BEST SELLING<br />PRODUCT</h2>
        <div>
          <Button
            variant="bare"
            size="none"
            class="carousel-arrow prev"
            aria-label="Previous product"
            onclick={() => {
              if (bestSellers.length) {
                store.ui.bestSellerOffset =
                  (store.ui.bestSellerOffset + bestSellers.length - 1) %
                  bestSellers.length;
              }
            }}
          >
            {@render arrow()}
          </Button>
          <Button
            variant="bare"
            size="none"
            class="carousel-arrow"
            aria-label="Next product"
            onclick={() => {
              if (bestSellers.length) {
                store.ui.bestSellerOffset =
                  (store.ui.bestSellerOffset + 1) % bestSellers.length;
              }
            }}
          >
            {@render arrow()}
          </Button>
        </div>
      </div>
      <div class="products">
        {#each [0, 1, 2] as n}
          {@const p =
            bestSellers[
              (n + store.ui.bestSellerOffset) % (bestSellers.length || 1)
            ]}
          {#if p}
            <a href={"/product/" + p.productId}>
              <img src={p.image} alt="" />
              <strong>{p.name}</strong>
              <span>{p.origin}</span>
              <div>
                {formatMoney(p.price)} <small>⭐ {p.rating} Rating</small>
              </div>
            </a>
          {/if}
        {/each}
      </div>
    </section>

    <section id="latest">
      <h2>LATEST COLLECTION</h2>
      <div class="products">
        {#each latestProducts as p (p.productId)}
          <article>
            <a href={"/product/" + p.productId}>
              <img src={p.image} alt="" />
              <strong>{p.name}</strong>
              <span>{p.origin}</span>
              <div>{formatMoney(p.price)}</div>
            </a>
            <Button
              variant="surface"
              size="none"
              class="bag-trigger"
              aria-label={"Add " + p.name + " to bag"}
              onclick={() => store.ui.openQuickAdd(p.productId)}
            >
              <Bag />
            </Button>
          </article>
        {/each}
      </div>
      <a class="more" href="/shop">EXPLORE ALL {@render arrow()}</a>
    </section>

    <section id="brands">
      <h2>TOP BRANDS</h2>
      <p>Fashion is Our Passion, Style is Your Expression.</p>
      <div
        class="brands"
        onmouseleave={() => (store.ui.activeBrandIndex = 1)}
        role="group"
        aria-label="Featured pieces"
      >
        {#each brandItems as { label, product: p }, i}
          <a
            href={p ? "/product/" + p.productId : "/shop"}
            class:highlight={store.ui.activeBrandIndex === i}
            onmouseenter={() => (store.ui.activeBrandIndex = i)}
            onfocus={() => (store.ui.activeBrandIndex = i)}
          >
            {label}{@render arrow()}
          </a>
        {/each}
        <img
          src={store.ui.activeBrandIndex === 1
            ? "/catalog/coat.webp"
            : (brandItems[store.ui.activeBrandIndex]?.product?.flatImage ??
              "/catalog/coat.webp")}
          class:alternate={store.ui.activeBrandIndex !== 1}
          alt=""
        />
      </div>
    </section>
  </div>
</div>

<Dialog.Root bind:open={store.ui.quickAddOpen}>
  <Dialog.Content class="sm:max-w-md rounded-2xl p-6">
    {#if chosenProduct}
      <Dialog.Header>
        <Dialog.Title class="text-xl font-semibold">
          {chosenProduct.name}
        </Dialog.Title>
        <Dialog.Description class="text-muted-foreground">
          {formatMoney(chosenProduct.price)}
        </Dialog.Description>
      </Dialog.Header>

      {#if store.ui.quickAddAdded}
        <div class="pt-2">
          <Button href="/bag" variant="olive">Added · View bag →</Button>
        </div>
      {:else}
        <p class="text-sm text-muted-foreground">
          Choose a size to add to your bag
        </p>
        <div class="flex flex-wrap gap-2">
          {#each chosenProduct.sizes as size}
            {@const quickForm = addToBagForm.for(
              `hero-${chosenProduct.productId}-${size}`,
            )}
            <form
              {...quickForm.enhance(async ({ submit }) => {
                const ok = await submit();
                if (ok) store.ui.quickAddAdded = true;
              })}
            >
              <input
                {...quickForm.fields.productId.as(
                  "hidden",
                  String(chosenProduct.productId),
                )}
              />
              <input {...quickForm.fields.size.as("hidden", size)} />
              <Button
                type="submit"
                variant="outline"
                disabled={!store.cart.canAdd({
                  productId: chosenProduct.productId,
                  size,
                })}
              >
                {size}
              </Button>
            </form>
          {/each}
        </div>
      {/if}
    {/if}
  </Dialog.Content>
</Dialog.Root>

<style>
  .mark {
    display: flex;
    align-items: center;
    font-size: 1.62cqw;
    gap: 0.4cqw;
    font-weight: 750;
    letter-spacing: -0.04em;
    width: 11.4cqw;
  }
  .mark svg {
    width: 2.4cqw;
    height: 2.65cqw;
    fill: currentColor;
  }
  .audience img,
  .audience b {
    width: 53%;
    aspect-ratio: 1;
    border-radius: 50%;
    object-fit: cover;
  }
  .audience b {
    margin-left: -6%;
    background: white;
    display: grid;
    place-items: center;
    color: #5c8332;
    font-size: 0.2em;
    font-weight: 600;
  }
  .portrait-wrap {
    position: absolute;
    width: 41cqw;
    right: 0;
    top: 0;
  }
  .portrait {
    display: block;
    position: relative;
    width: 100%;
    clip-path: url(#portrait-mask);
    aspect-ratio: 656/837;
    background: #0a211f;
    overflow: hidden;
  }
  .portrait img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transform: scale(1.035);
    transition:
      opacity 0.7s ease,
      transform 1.1s ease;
  }
  .portrait img.current {
    opacity: 1;
    transform: scale(1);
  }
  .portrait:after {
    content: "";
    position: absolute;
    inset: 58% 0 0;
    background: linear-gradient(transparent, #061511b8 85%);
    pointer-events: none;
  }
  .look-tag {
    position: absolute;
    z-index: 1;
    left: 0;
    right: 0;
    bottom: 16.5%;
    text-align: center;
    color: #eef3ec;
    font-size: 0.95cqw;
    font-weight: 550;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    text-shadow: 0 1px 10px #0007;
  }
  .trending-word {
    position: absolute;
    z-index: 1;
    bottom: 3.4%;
    left: 0;
    width: 100%;
    text-align: center;
    text-transform: uppercase;
    color: white;
    font:
      800 6.05cqw/1 "Bodoni Moda Variable",
      serif;
    letter-spacing: -0.055em;
  }
  .slide-bar {
    position: absolute;
    z-index: 2;
    left: 16%;
    top: 2%;
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 3px 6px;
    border-radius: 999px;
    background: #07191ba8;
    backdrop-filter: blur(10px);
    border: 1px solid #ffffff2b;
  }
  .slide-dots {
    display: flex;
    align-items: center;
    gap: 0;
  }
  .slide-bar :global(.slide-dot) {
    display: grid;
    place-items: center;
    width: 22px;
    height: 24px;
    border-radius: 999px;
    touch-action: manipulation;
  }
  .slide-bar :global(.slide-dot span) {
    display: block;
    width: 6px;
    height: 6px;
    border-radius: 999px;
    background: #ffffff6e;
    transition:
      width 0.25s ease,
      background-color 0.25s ease;
  }
  .slide-bar :global(.slide-dot[aria-current="true"] span) {
    width: 15px;
    background: #ffffff;
  }
  .slide-bar :global(.slide-toggle) {
    color: white;
    background: #ffffff1f;
    touch-action: manipulation;
  }
  .slide-bar :global(.slide-toggle:hover) {
    background: #ffffff38;
  }
  .slide-bar :global(.slide-toggle svg) {
    width: 12px;
    height: 12px;
  }
  @media (prefers-reduced-motion: reduce) {
    .portrait img {
      transition: none;
      transform: none;
    }
  }
  .defs {
    position: absolute;
    width: 0;
    height: 0;
  }
  .acct-dot {
    position: absolute;
    top: -3px;
    right: -3px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #5c8332;
    border: 1.5px solid #e1e3e2;
  }
  .groups a {
    position: relative;
    overflow: hidden;
    aspect-ratio: 655/314;
    border-radius: 4% / 8%;
    isolation: isolate;
  }
  .groups strong {
    position: absolute;
    left: 7.5%;
    top: 11%;
    font-size: 2.78cqw;
    text-transform: uppercase;
    font-weight: 600;
    z-index: 1;
  }
  .groups img {
    position: absolute;
    bottom: 0;
    right: 7%;
    height: 94%;
    width: auto;
    mix-blend-mode: multiply;
  }
  .groups i {
    position: absolute;
    top: 0;
    right: 0;
    width: 13.5%;
    border-radius: 50%;
    background: #5c8332;
    color: white;
    display: grid;
    place-items: center;
    aspect-ratio: 1;
  }
  .groups i svg {
    width: 48%;
    height: 48%;
  }
  .groups a:hover i {
    background: #07191b;
  }
  .products article {
    position: relative;
  }
  .products article a {
    display: block;
  }
  .products article :global(.bag-trigger) {
    position: absolute;
    right: 3%;
    bottom: 0;
    color: #5c8332;
    padding: 0.75cqw;
    border-radius: 50%;
  }
  .products article :global(.bag-trigger:hover) {
    background: #5c8332;
    color: white;
  }
  .best .products img {
    background: #1b2c2c;
    aspect-ratio: 1;
    object-fit: contain;
    padding: 4%;
  }
  .canvas {
    background: #e1e3e2;
    color: #07191b;
    font-family: "Montserrat Variable", sans-serif;
    letter-spacing: 0;
  }
  .page {
    max-width: 1600px;
    margin: auto;
    container-type: inline-size;
  }
  .page > section,
  .mast {
    width: 83.333%;
    margin: auto;
  }
  .mast,
  .navigation,
  .actions,
  h1 span,
  h1 a,
  .figure,
  .eyebrow,
  .more,
  .bar,
  .bar div,
  .products a div,
  .brands a {
    display: flex;
    align-items: center;
  }
  .mast,
  .bar,
  .brands a,
  .products a div {
    justify-content: space-between;
  }
  .mast {
    height: 7.78cqw;
    font-size: 1.125cqw;
    position: relative;
  }
  .navigation {
    gap: 4.2cqw;
  }
  .navigation a:hover {
    text-decoration: underline;
  }
  .actions {
    gap: 1.85cqw;
  }
  .actions a {
    position: relative;
  }
  .actions b {
    position: absolute;
    top: -45%;
    right: -50%;
    background: #5c8332;
    color: white;
    border-radius: 1em;
    padding: 0 0.4em;
    font-size: 0.8em;
  }
  .actions :global(svg) {
    width: 1.65cqw;
    height: 1.65cqw;
    stroke-width: 1.35;
  }
  .mast :global(.smallOnly),
  .smallOnly {
    display: none;
  }
  .page .intro {
    margin-top: 4cqw;
    height: 52.2cqw;
    position: relative;
  }
  h1 {
    position: absolute;
    top: 0.18cqw;
    font-size: 8.333cqw;
    line-height: 1;
    letter-spacing: -0.002em;
    font-weight: 600;
    margin: 0;
  }
  h1 .audience {
    width: 11.125cqw;
    margin-left: 1.65cqw;
  }
  h1 a {
    font-weight: 400;
    font-style: italic;
    border-bottom: 0.16cqw solid;
    width: fit-content;
    gap: 2.45cqw;
    padding-bottom: 1cqw;
  }
  .page svg[stroke-width="5"] {
    stroke-width: 6;
  }
  h1 svg {
    height: 6.9cqw;
    width: 6.9cqw;
  }
  .products img {
    width: 100%;
  }
  .outfits {
    position: absolute;
    width: 40.31cqw;
    height: 19.44cqw;
    bottom: 0.1cqw;
    left: 0;
  }
  .shape {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
  .outfits span {
    position: absolute;
  }
  .eyebrow,
  .figure {
    left: 3.18cqw;
    font-size: 1.4cqw;
    gap: 1.14cqw;
    color: #5c8332;
    font-weight: 600;
    top: 2.7cqw;
  }
  .eyebrow svg {
    stroke-width: 2.6;
    width: 1.92cqw;
    height: 1.92cqw;
  }
  .figure {
    top: 6.4cqw;
    color: #07191b;
    font-size: 1.65cqw;
    gap: 0.85cqw;
    line-height: 1.15;
  }
  .figure strong {
    font-size: 4.1cqw;
    font-weight: 700;
    letter-spacing: 0;
  }
  .more {
    font-size: 2.25cqw;
    line-height: 1.4;
    font-style: italic;
    gap: 1cqw;
    border-bottom: 0.1cqw solid;
    width: fit-content;
  }
  .outfits .more {
    bottom: 2.75cqw;
    right: 3.8cqw;
  }
  .more svg,
  .brands svg {
    height: 0.8em;
    width: 0.8em;
  }
  .partners {
    width: 83.625%;
    margin: 9.45cqw auto 8.35cqw;
  }
  h2 {
    font:
      600 3.333cqw/1.2 "Montserrat Variable",
      sans-serif;
    text-align: center;
    letter-spacing: -0.015em;
  }
  .groups,
  .products {
    display: grid;
    gap: 1.63cqw;
    grid-template-columns: 1fr 1fr;
    margin-top: 3.75cqw;
  }
  .groups a:hover,
  .products a:hover img {
    transform: translateY(-4px);
  }
  .page .best {
    position: relative;
    margin-top: 9.55cqw;
    height: 61.7cqw;
    padding: 8.5cqw 5.55cqw;
    color: white;
    isolation: isolate;
  }
  .best .shape {
    z-index: -1;
  }
  .best h2 {
    text-align: left;
  }
  .bar div {
    gap: 1.1cqw;
  }
  .bar :global(.carousel-arrow) {
    border-radius: 50%;
    border: 1px solid currentColor;
    display: grid;
    place-items: center;
    width: 5.55cqw;
    height: 5.55cqw;
    color: white;
  }
  .bar :global(.carousel-arrow.prev) {
    opacity: 0.48;
    transform: scaleX(-1);
  }
  .bar :global(.carousel-arrow:hover) {
    opacity: 1;
    background: #fff2;
  }
  .bar :global(.carousel-arrow svg) {
    width: 2.2cqw;
    height: 2.2cqw;
  }
  .products {
    grid-template-columns: repeat(4, 1fr);
    font-size: 1cqw;
    margin-top: 4cqw;
    gap: 4cqw 1.65cqw;
  }
  .best .products {
    grid-template-columns: repeat(3, 1fr);
    font-size: 1.31cqw;
    gap: 2cqw;
    margin-top: 4.4cqw;
  }
  .products img {
    background: white;
    aspect-ratio: 1;
    object-fit: contain;
    border-radius: 0.95cqw;
    margin-bottom: 0.9cqw;
  }
  .products a > *:not(img) {
    margin-inline: 0.4em;
  }
  .products strong {
    display: block;
    font-weight: 600;
  }
  .products span {
    display: block;
    opacity: 0.72;
    font-size: 0.83em;
  }
  .products a div {
    font-weight: 600;
    font-size: 1.45cqw;
    color: #5c8332;
    margin-top: 0.85cqw;
  }
  .products :global(.bag-trigger svg) {
    width: 1.25cqw;
    height: 1.25cqw;
  }
  .best .products a div {
    color: white;
    font-size: 1.4cqw;
    margin-top: 1.45cqw;
  }
  .products small {
    font-size: 0.9cqw;
    color: white;
    font-weight: 400;
  }
  .page #latest {
    margin-top: 9.1cqw;
  }
  #latest .more {
    margin: 4.4cqw auto 0;
  }
  .page #brands {
    margin-top: 10.8cqw;
    position: relative;
    background: #c6d0bf;
    border-radius: 1.7cqw;
    padding: 6.5cqw 5.55cqw 11.2cqw;
  }
  #brands:before,
  #brands:after {
    content: "";
    position: absolute;
    background: inherit;
    width: 50%;
    height: 6cqw;
    border-radius: 1.7cqw;
  }
  #brands:before {
    right: 0;
    top: -3.3cqw;
  }
  #brands:after {
    left: 0;
    bottom: -3.3cqw;
  }
  #brands p {
    text-align: center;
    margin: 1.2cqw auto 4cqw;
    font-size: 1.35cqw;
  }
  .brands {
    position: relative;
  }
  .brands a {
    font-size: 2.2cqw;
    font-weight: 500;
    padding: 0 2.8cqw;
    height: 8.28cqw;
    border-bottom: 1px solid #819860;
  }
  .brands .highlight {
    font-weight: 700;
    color: #5c8332;
  }
  .brands img {
    position: absolute;
    top: 0.9cqw;
    left: 31.8cqw;
    width: 37.81cqw;
    pointer-events: none;
  }
  .brands .alternate {
    mix-blend-mode: multiply;
    top: 3cqw;
    width: 32cqw;
  }
  @media (prefers-reduced-motion: no-preference) {
    .groups a,
    .products img {
      transition: transform 0.24s;
    }
    .more:hover,
    h1 a:hover {
      color: #5c8332;
    }
  }
  @media (max-width: 700px) {
    .mark {
      font-size: 3.6cqw;
      gap: 1cqw;
      width: 26cqw;
    }
    .mark svg {
      width: 5.5cqw;
      height: 6cqw;
    }
    .groups strong {
      font-size: 5.6cqw;
    }
    .look-tag {
      font-size: 2.6cqw;
      bottom: 17.5%;
    }
    .trending-word {
      font-size: 12cqw;
    }
    .products article :global(.bag-trigger) {
      padding: 2cqw;
    }
    .mast {
      height: 26cqw;
    }
    .actions,
    .navigation,
    .outfits,
    .partners {
      display: none;
    }
    .mast :global(.smallOnly),
    .smallOnly {
      display: inline-flex;
    }
    .navigation.open {
      display: flex;
      position: absolute;
      top: 80%;
      background: white;
      border-radius: 18px;
      z-index: 4;
      right: 0;
      padding: 24px;
      font-size: 16px;
      flex-direction: column;
      align-items: start;
      box-shadow: 0 12px 32px #0002;
    }
    .page .intro {
      height: auto;
      margin-top: 5cqw;
    }
    h1 {
      position: static;
      display: block;
      font-size: 16.25cqw;
      letter-spacing: -0.023em;
    }
    h1 .audience {
      width: 21.6cqw;
      margin-left: 3cqw;
    }
    h1 a {
      gap: 4.6cqw;
      padding-bottom: 3cqw;
      border-bottom-width: 0.4cqw;
    }
    h1 svg {
      width: 13.8cqw;
      height: 13.8cqw;
    }
    .portrait-wrap {
      position: relative;
      width: 100%;
      margin-top: 14cqw;
    }
    .slide-bar {
      position: static;
      width: fit-content;
      margin: 12px auto 0;
      padding: 4px 8px;
      background: #07191b;
    }
    #categories,
    .page #latest {
      margin-top: 16cqw;
    }
    h2 {
      font-size: 7cqw;
    }
    .groups {
      grid-template-columns: 1fr;
      gap: 4cqw;
      margin-top: 8cqw;
    }
    .page .best {
      height: auto;
      padding: 12cqw 6cqw 16cqw;
      margin-top: 16cqw;
    }
    .best h2 {
      font-size: 5.6cqw;
    }
    .bar :global(.carousel-arrow) {
      height: 10cqw;
      width: 10cqw;
    }
    .bar :global(.carousel-arrow svg) {
      height: 5cqw;
      width: 5cqw;
    }
    .best .products {
      display: block;
      margin-top: 8cqw;
      font-size: 4cqw;
    }
    .best .products a:not(:first-child) {
      display: none;
    }
    .best .products a div,
    .more {
      font-size: 4.6cqw;
    }
    .products small {
      font-size: 3cqw;
    }
    .products {
      grid-template-columns: 1fr 1fr;
      font-size: 3.2cqw;
      gap: 7cqw 3cqw;
      margin-top: 7cqw;
    }
    .products a div {
      font-size: 3.8cqw;
    }
    .products img {
      border-radius: 3cqw;
      margin-bottom: 2cqw;
    }
    .products :global(.bag-trigger svg) {
      width: 4cqw;
      height: 4cqw;
    }
    #latest .more {
      margin-top: 9cqw;
    }
    .page #brands {
      margin-top: 20cqw;
      padding-bottom: 12cqw;
    }
    #brands p {
      font-size: 2.6cqw;
    }
    .brands a {
      font-size: 3cqw;
      height: 10cqw;
      padding: 0;
    }
    .brands img {
      top: 4cqw;
      left: 30cqw;
    }
  }
</style>
