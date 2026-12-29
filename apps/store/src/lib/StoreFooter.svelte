<script lang="ts">
  import Bag from "@lucide/svelte/icons/shopping-bag";
  import Search from "@lucide/svelte/icons/search";
  import Heart from "@lucide/svelte/icons/heart";
  import { PUBLIC_DASHBOARD_URL } from "$app/env/public";
  import { Button, Dialog } from "@nguo/ui";
  import { FOOTER_TOPICS, useStore } from "#lib/state/index.ts";

  const store = useStore();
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
        <Button
          variant="link-footer"
          size="none"
          onclick={() => store.ui.openFooter("Shopping guide")}
        >
          Shopping guide
        </Button>
        <Button
          variant="link-footer"
          size="none"
          onclick={() => store.ui.openFooter("Delivery & pickup")}
        >
          Delivery &amp; pickup
        </Button>
        <Button
          variant="link-footer"
          size="none"
          onclick={() => store.ui.openFooter("Returns")}
        >
          Returns
        </Button>
        <a href="/orders">Track order</a>
      </section>
      <section>
        <h2>Studio</h2>
        <Button
          variant="link-footer"
          size="none"
          onclick={() => store.ui.openFooter("About us")}
        >
          About us
        </Button>
        <a href="/account">Account</a>
        <a href="/shop?saved">Saved pieces</a>
        <a href={PUBLIC_DASHBOARD_URL}>Dashboard</a>
      </section>
    </div>
    <div class="legal">
      <span>© Nguo Studio {new Date().getFullYear()}.</span>
      <div>
        {#each ["Privacy", "Terms", "Copyright"] as label}
          <Button
            variant="link-footer"
            size="none"
            class="text-[#aaa] text-[14px]"
            onclick={() =>
              store.ui.openFooter(label as keyof typeof FOOTER_TOPICS)}
          >
            {label}
          </Button>
        {/each}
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

<Dialog.Root bind:open={store.ui.footerOpen}>
  <Dialog.Content class="sm:max-w-md rounded-2xl p-6">
    <Dialog.Header>
      <Dialog.Title class="text-xl font-semibold">
        {store.ui.footerTopic}
      </Dialog.Title>
      <Dialog.Description class="text-sm text-muted-foreground leading-relaxed pt-2">
        {FOOTER_TOPICS[store.ui.footerTopic]}
      </Dialog.Description>
    </Dialog.Header>
    {#if store.ui.footerTopic === "Copyright"}
      <Button
        variant="link"
        size="none"
        class="justify-start mt-1"
        href="https://dribbble.com/shots/22979354-eCommerce-Clothing-Landing-Page"
      >
        Original design ↗
      </Button>
    {/if}
  </Dialog.Content>
</Dialog.Root>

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
  section a:hover,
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
  .shortcuts :global(svg) {
    width: 18px;
    height: 18px;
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
