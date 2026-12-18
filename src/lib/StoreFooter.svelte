<script lang="ts">
  import Bag from "@lucide/svelte/icons/shopping-bag";
  import Search from "@lucide/svelte/icons/search";
  import Heart from "@lucide/svelte/icons/heart";
  import X from "@lucide/svelte/icons/x";
  const pages = {
    "Shopping guide":
      "Select a piece, choose a size and add it to your bag. Use the heart on a product page to save it for later.",
    "Delivery & pickup":
      "Studio pickup is free. Nairobi delivery adds KSh 300 at checkout. Demo orders are never dispatched.",
    Returns:
      "This store is a demo. Orders are simulated, so there are no physical items to return or charges to refund.",
    "About us":
      "Nguo is a Nairobi fashion store prototype. The landing page is based on Shuvo’s UIXSHUVO clothing design.",
    Privacy:
      "Local Convex stores your saved pieces, bag and demo orders. This browser holds a shopping session key. Use sample contact details only.",
    Terms:
      "Use this store for browsing and simulated checkout. Prices, ratings, brands and stock are illustrative. No payments are taken.",
    Copyright:
      "The landing page design is by Shuvo on Dribbble. The photographs are generated for this prototype. Brand names and marks belong to their respective owners.",
  };
  let topic = $state<keyof typeof pages>("Shopping guide");
  let panel: HTMLDialogElement;
  function show(label: keyof typeof pages) {
    topic = label;
    panel.showModal();
  }
</script>

<footer id="help">
  <div class="inside">
    <div class="links">
      <a class="brand" href="/">Nguo</a>
      <section>
        <h2>Shop</h2>
        <a href="/shop">New arrivals</a>
        <a href="/shop?for=Women">Women</a>
        <a href="/shop?for=Men">Men</a>
        <a href="/shop?collections">Collections</a>
      </section>
      <section>
        <h2>Support</h2>
        <button onclick={() => show("Shopping guide")}>Shopping guide</button>
        <button onclick={() => show("Delivery & pickup")}>
          Delivery & pickup
        </button>
        <button onclick={() => show("Returns")}>Returns</button>
        <a href="/orders">Track order</a>
      </section>
      <section>
        <h2>Studio</h2>
        <button onclick={() => show("About us")}>About us</button>
        <a href="/shop?saved">Saved pieces</a>
        <a href="/bag">Shopping bag</a>
        <a href="http://localhost:5174/">Dashboard</a>
      </section>
    </div>
    <div class="legal">
      <span>© Nguo Studio {new Date().getFullYear()}.</span>
      <div>
        {#each ["Privacy", "Terms", "Copyright"] as label}<button
            onclick={() => show(label as keyof typeof pages)}
          >
            {label}
          </button>{/each}
      </div>
      <div class="shortcuts">
        <a href="/shop?search" aria-label="Search catalog"><Search /></a>
        <a href="/shop?saved" aria-label="View wishlist"><Heart /></a>
        <a href="/bag" aria-label="View bag"><Bag /></a>
      </div>
    </div>
  </div>
  <svg
    aria-hidden="true"
    class="watermark"
    viewBox="0 0 1000 114"
    preserveAspectRatio="none"
  >
    <text x="-25" y="228" textLength="1048" lengthAdjust="spacingAndGlyphs">
      Nguo
    </text>
  </svg>
</footer>
<dialog aria-labelledby="footer-title" bind:this={panel}>
  <button aria-label="Close" onclick={() => panel.close()}><X /></button>
  <h2 id="footer-title">{topic}</h2>
  <p>{pages[topic]}</p>
  {#if topic === "Copyright"}<a
      href="https://dribbble.com/shots/22979354-eCommerce-Clothing-Landing-Page"
    >
      Original design ↗
    </a>{/if}
</dialog>

<style>
  footer {
    background: #141414;
    color: white;
    font:
      400 16px/1.4 "Inter Variable",
      sans-serif;
    letter-spacing: -0.025em;
  }
  .inside {
    width: min(88%, 1220px);
    margin: auto;
    padding-top: clamp(80px, 7.5vw, 128px);
  }
  .links {
    display: grid;
    grid-template-columns: 3fr repeat(3, 1fr);
    align-items: start;
    gap: 20px;
  }
  .brand {
    font-size: 27px;
    line-height: 1;
    font-weight: 760;
    letter-spacing: -0.055em;
    justify-self: start;
  }
  section {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  h2,
  .legal {
    color: #aaa;
    font: inherit;
    font-size: 14px;
    letter-spacing: -0.015em;
  }
  h2 {
    margin: 4px 0 12px;
  }
  button {
    text-align: left;
    letter-spacing: inherit;
  }
  section a:hover,
  button:hover,
  .legal a:hover {
    color: white;
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .legal,
  .legal div {
    display: flex;
    align-items: center;
    gap: 20px;
  }
  .legal {
    margin-top: clamp(76px, 8.6vw, 148px);
    padding-right: 3%;
    gap: 32px;
  }
  .legal span {
    margin-right: auto;
  }
  .shortcuts {
    padding-left: 32px;
    border-left: 1px solid #2b2b2b;
  }
  .watermark {
    display: block;
    width: 100%;
    height: 11.4vw;
    margin-top: clamp(90px, 10.4vw, 180px);
    overflow: hidden;
    fill: #222;
    font:
      850 300px "Inter Variable",
      sans-serif;
    letter-spacing: -0.075em;
    user-select: none;
  }
  dialog {
    margin: auto;
    padding: 32px;
    border-radius: 20px;
    width: min(90vw, 460px);
  }
  dialog button {
    float: right;
  }
  dialog h2 {
    color: #141414;
    font-weight: 600;
    font-size: 22px;
  }
  dialog a {
    display: inline-block;
    margin-top: 16px;
    text-decoration: underline;
  }
  dialog::backdrop {
    background: #0008;
  }
  @media (max-width: 1060px) {
    .links {
      grid-template-columns: 1.6fr repeat(3, 1fr);
    }
  }
  @media (max-width: 780px) {
    .inside {
      padding-top: 58px;
    }
    .links {
      grid-template-columns: repeat(3, 1fr);
      gap: 36px 12px;
    }
    .brand {
      grid-column: 1/-1;
    }
    .legal {
      flex-wrap: wrap;
      gap: 26px;
      margin-top: 64px;
      padding: 0;
    }
    .legal span {
      width: 100%;
    }
    .shortcuts {
      margin-left: auto;
      border: 0;
      padding: 0;
    }
    .watermark {
      margin-top: 72px;
    }
  }
  @media (max-width: 520px) {
    footer {
      font-size: 14px;
    }
    .links {
      grid-template-columns: 1fr 1fr;
    }
    .brand {
      grid-column: auto;
    }
    section {
      gap: 12px;
    }
    .legal {
      font-size: 13px;
      gap: 22px;
    }
    .legal div {
      gap: 15px;
    }
    .shortcuts {
      margin-left: 0;
    }
    .watermark {
      height: 15vw;
    }
  }
</style>
