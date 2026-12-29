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
      <a class="brand" href="/">NGUO<sup>®</sup></a>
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
  <div class="watermark" aria-hidden="true">NGUO</div>
</footer>

<Dialog.Root bind:open={store.ui.footerOpen}>
  <Dialog.Content class="sm:max-w-md rounded-2xl p-6">
    <Dialog.Header>
      <Dialog.Title class="text-xl font-semibold">
        {store.ui.footerTopic}
      </Dialog.Title>
      <Dialog.Description
        class="text-sm text-muted-foreground leading-relaxed pt-2"
      >
        {FOOTER_TOPICS[store.ui.footerTopic]}
      </Dialog.Description>
    </Dialog.Header>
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
    font:
      34px/1 Anton,
      sans-serif;
    letter-spacing: -0.046em;
    justify-self: start;
  }
  .brand sup {
    font:
      600 11px "Inter Variable",
      sans-serif;
    top: -2em;
    margin-left: 3px;
    letter-spacing: 0;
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
    margin-top: clamp(56px, 6vw, 96px);
    font:
      clamp(120px, 27.5vw, 520px) / 0.8 Anton,
      sans-serif;
    letter-spacing: -0.03em;
    text-align: center;
    color: #1c1c1c;
    overflow: hidden;
    height: 0.74em;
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
      margin-top: 48px;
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
  }
</style>
