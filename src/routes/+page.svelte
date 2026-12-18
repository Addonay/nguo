<script lang="ts">
  import "@fontsource-variable/montserrat";
  import "@fontsource-variable/montserrat/wght-italic.css";
  import User from "@lucide/svelte/icons/user-round";
  import Bag from "@lucide/svelte/icons/shopping-bag";
  import Menu from "@lucide/svelte/icons/menu";
  import X from "@lucide/svelte/icons/x";
  import PartnerStrip from "#lib/PartnerStrip.svelte";

  import { shop, product, photo, itemSizes, money } from "#lib/shop.svelte.ts";
  const s = shop();
  const slides = [
    ['/catalog/portrait.webp','/shop?edit=0'],
    [photo(17),'/product/17'],
    [photo(15),'/product/15'],
    [photo(5),'/product/5']
  ]
  let slide=$state(0), paused=$state(false)
  $effect(()=>{
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
    paused=reduced.matches
    const change=()=>paused=reduced.matches
    reduced.addEventListener('change',change)
    const timer=setInterval(()=>{
      if(!paused && !document.hidden && !document.querySelector('dialog[open]'))slide=(slide+1)%slides.length
    },4500)
    return ()=>{clearInterval(timer);reduced.removeEventListener('change',change)}
  })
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
  const labels = [
    "Under Armour",
    "Ralph Lauren",
    "Prada",
    "Chanel",
    "Louis Vuitton",
    "Gucci",
  ];
  const previews = [25, 17, 28, 26, 29, 30];
  let open = $state(false),
    offset = $state(0),
    brand = $state(1);
  let picker: HTMLDialogElement;
  let chosen = $state(24),
    added = $state(false);
  function quick(id: number) {
    chosen = id;
    added = false;
    picker.showModal();
  }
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
{#snippet mark()}<a href="#home">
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
  </a>{/snippet}
<div class="canvas" id="home">
  <div class="page">
    <div class="mast">
      {@render mark()}
      <div class="navigation" class:open>
        {#each links as [name, href]}<a {href} onclick={() => (open = false)}>
            {name}
          </a>{/each}
        <a class="smallOnly" href="/shop?saved">Saved pieces</a><a
          class="smallOnly"
          href="/bag"
        >
          Bag ({s.bag.length})
        </a>
      </div>
      <div class="actions">
        <a href="/shop?saved" aria-label="Saved pieces"><User /></a><a
          href="/bag"
          aria-label="Shopping bag"
        >
          <Bag />{#if s.bag.length}<b>{s.bag.length}</b>{/if}
        </a>
      </div>
      <button
        class="smallOnly"
        aria-label="Menu"
        aria-expanded={open}
        onclick={() => (open = !open)}
      >
        {#if open}<X />{:else}<Menu />{/if}
      </button>
    </div>
    <section class="intro">
      <h1>
        <span>SLAY THE</span><span>
          DAY IN<span class="audience">
            <img src="/catalog/portrait.webp" alt="" /><b>+10K</b>
          </span>
        </span><a href="#categories">STYLE {@render arrow()}</a>
      </h1>
      <a class="portrait" aria-label="Trending collection" href={slides[slide][1]}>
        <svg class="defs" aria-hidden="true">
          <defs>
            <clipPath id="portrait-mask" clipPathUnits="objectBoundingBox">
              <path
                d="M.18 0H.74Q.78 0 .78 .027T.82 .054H.88Q.92 .054 .92 .027T.96 0Q1 0 1 .034V.966Q1 1 .96 1H.04Q0 1 0 .966V.407Q0 .373 .04 .373H.097Q.137 .373 .137 .339V.034Q.137 0 .18 0Z"
              />
            </clipPath>
          </defs>
        </svg>
        {#each slides as [src],i}
        <img class:current={i===slide} {src} alt="" />
        {/each}
        <span>Trending</span>
      </a>
      <button class="pause" aria-label={paused?'Play trending':'Pause trending'} onclick={()=>paused=!paused}>{paused?'▶':'Ⅱ'}</button>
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
        {#each groups as [, label, q], idx}<a href={"/shop" + q}>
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
          </a>{/each}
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
          <button
            aria-label="Previous product"
            onclick={() => (offset = (offset + 2) % 3)}
          >
            {@render arrow()}
          </button><button
            aria-label="Next product"
            onclick={() => (offset = (offset + 1) % 3)}
          >
            {@render arrow()}
          </button>
        </div>
      </div>
      <div class="products">
        {#each [0, 1, 2] as n}{@const id = 21 + ((n + offset) % 3)}
          <a href={"/product/" + id}>
            <img src={photo(id)} alt="" /><strong>
              {product(id)[1]}
            </strong><span>Made In Australia</span>
            <div>$120.00 <small>⭐ 4.8 Rating</small></div>
          </a>{/each}
      </div>
    </section>
    <section id="latest">
      <h2>LATEST COLLECTION</h2>
      <div class="products">
        {#each [24, 25, 26, 27, 28, 29, 30, 31] as id}
          <article>
            <a href={"/product/" + id}>
              <img src={photo(id)} alt="" /><strong>
                {product(id)[1]}
              </strong><span>Made In Australia</span>
              <div>$120.00</div>
            </a>
            <button
              aria-label={"Add " + product(id)[1] + " to bag"}
              onclick={() => quick(id)}
            >
              <Bag />
            </button>
          </article>{/each}
      </div>
      <a class="more" href="/shop">EXPLORE ALL {@render arrow()}</a>
    </section>
    <section id="brands">
      <h2>TOP BRANDS</h2>
      <p>Fashion is Our Passion, Style is Your Expression.</p>
      <div
        class="brands"
        onmouseleave={() => (brand = 1)}
        role="group"
        aria-label="Featured pieces"
      >
        {#each labels as label, i}
          <a
            href={"/product/" + previews[i]}
            class:highlight={brand === i}
            onmouseenter={() => (brand = i)}
            onfocus={() => (brand = i)}
          >
            {label}{@render arrow()}
          </a>
        {/each}
        <img
          src={brand === 1
            ? "/catalog/coat.webp"
            : photo(previews[brand], true)}
          class:alternate={brand !== 1}
          alt=""
        />
      </div>
    </section>
  </div>
</div>
<dialog bind:this={picker} aria-label="Quick add">
  <button aria-label="Close" onclick={() => picker.close()}><X /></button>
  <h3>{product(chosen)[1]}</h3>
  <p>{money(product(chosen)[2])}</p>
  {#if added}<a class="viewbag" href="/bag">Added · View bag →</a>
  {:else}<p>Choose a size to add to your bag</p>
    <div class="pick">
      {#each itemSizes(chosen) as size}
        <button
          disabled={!s.canAdd({ id: chosen, size })}
          onclick={async () => {added=await s.change("add",{id:chosen,size});
          }}
        >
          {size}
        </button>
      {/each}
    </div>{/if}
</dialog>

<style>
  .mark {
    display: flex;
    align-items: center;
    font-size: 1.62cqw;
    gap: 0.4cqw;
    font-weight: 750;
    letter-spacing: -0.04em;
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
  .portrait {
    clip-path: url(#portrait-mask);
    aspect-ratio: 656/837;
    background: #0a211f;
    overflow: hidden;
  }
  .portrait img {position:absolute;inset:0;opacity:0;transition:opacity .65s ease; height: 100%;
    object-fit: cover;
  }
  .portrait img.current{opacity:1}
  .portrait:after{content:'';position:absolute;inset:65% 0 0;background:linear-gradient(transparent,#06151185)}
  .portrait span{z-index:1}
  .pause{position:absolute;right:4%;top:9%;border-radius:50%;height:36px;width:36px;color:white;background:#07191b85}
  @media(max-width:700px){.page .intro{position:relative}.pause{top:auto;bottom:49%;right:5%}}
  @media(prefers-reduced-motion:reduce){.portrait img{transition:none}}
  .defs {
    position: absolute;
    width: 0;
    height: 0;
  }
  .portrait span {
    position: absolute;
    bottom: 3.6%;
    width: 100%;
    text-align: center;
    text-transform: uppercase;
    color: white;
    font:
      800 6.05cqw/1 "Bodoni Moda Variable",
      serif;
    letter-spacing: -0.055em;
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
  .products article button {
    position: absolute;
    right: 3%;
    bottom: 0;
    color: #5c8332;
    display: grid;
    place-items: center;
  }
  .products article button:hover {
    background: #5c8332;
    color: white;
  }
  .best .products img {
    background: #1b2c2c;
    aspect-ratio: 1;
    object-fit: contain;
    padding: 4%;
  }
  .pick {
    display: flex;
    gap: 6px;
    margin-top: 14px;
    flex-wrap: wrap;
  }
  .pick button,
  .viewbag {
    display: inline-block;
    padding: 10px 14px;
    border-radius: 8px;
    border: 1px solid #ddd;
  }
  .pick button:hover,
  .viewbag {
    background: #07191b;
    color: white;
  }
  .viewbag {
    margin-top: 20px;
  }
  @media (max-width: 700px) {
    .mark {
      font-size: 3.6cqw;
      gap: 1cqw;
    }
    .mark svg {
      width: 5.5cqw;
      height: 6cqw;
    }
    .groups strong {
      font-size: 5.6cqw;
    }
    .portrait span {
      font-size: 12cqw;
    }
    .products article button {
      padding: 2cqw;
    }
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
  .mark {
    width: 11.4cqw;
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
  .portrait {
    position: absolute;
    width: 41cqw;
    right: 0;
    top: 0;
  }
  .portrait img,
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
  .bar button {
    border-radius: 50%;
    border: 1px solid;
    display: grid;
    place-items: center;
    width: 5.55cqw;
    height: 5.55cqw;
  }
  .bar button:first-child {
    opacity: 0.48;
    transform: scaleX(-1);
  }
  .bar button:hover {
    opacity: 1;
    background: #fff2;
  }
  .bar svg {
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
    font-size: 2cqw;
    color: #5c8332;
    margin-top: 0.85cqw;
  }
  .products article button {
    background: white;
    padding: 0.75cqw;
    border-radius: 50%;
  }
  .products :global(button svg) {
    width: 1.25cqw;
    height: 1.25cqw;
  }
  .best .products a div {
    color: white;
    font-size: 1.72cqw;
    margin-top: 1.45cqw;
  }
  .products small {
    font-size: 0.97cqw;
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
  dialog {
    margin: auto;
    padding: 34px;
    border-radius: 20px;
    width: min(90vw, 480px);
  }
  dialog > button {
    float: right;
  }
  dialog p {
    margin-top: 16px;
  }
  dialog::backdrop {
    background: #07191b99;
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
    .mast {
      height: 26cqw;
    }
    .mark {
      width: 26cqw;
    }
    .actions,
    .navigation,
    .outfits,
    .partners {
      display: none;
    }
    .smallOnly {
      display: block;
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
    }
    .page .intro {
      height: auto;
      margin-top: 5cqw;
    }
    h1 {
      position: static;
      display: block;
    }
    h1 {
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
    .portrait {
      position: relative;
      display: block;
      width: 100%;
      margin-top: 16cqw;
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
    .bar button {
      height: 10cqw;
      width: 10cqw;
    }
    .bar svg {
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
      font-size: 5cqw;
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
      font-size: 4cqw;
    }
    .products img {
      border-radius: 3cqw;
      margin-bottom: 2cqw;
    }
    .products :global(button svg) {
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
