<script lang="ts">
  import "./layout.css";
  import { onMount, untrack } from "svelte";
  import { page } from "$app/state";
  import ShoppingBag from "@lucide/svelte/icons/shopping-bag";
  import Search from "@lucide/svelte/icons/search";
  import Heart from "@lucide/svelte/icons/heart";
  import User from "@lucide/svelte/icons/user-round";
  import Menu from "@lucide/svelte/icons/menu";
  import X from "@lucide/svelte/icons/x";
  import { Alert, Button, Toaster } from "@nguo/ui";
  import StoreFooter from "#lib/StoreFooter.svelte";
  import { StoreApp, setStore } from "#lib/state/index.ts";
  import type { LayoutProps } from "./$types";

  let { data, children }: LayoutProps = $props();
  const store = setStore(new StoreApp());
  let home = $derived(page.url.pathname === "/");

  // Seed synchronously during SSR (works without JS), then stay synced on navigation
  store.hydrate(untrack(() => data));
  $effect.pre(() => {
    store.hydrate(data);
  });

  onMount(() => store.connect());

  $effect(() => {
    page.url.href;
    store.ui.mobileMenu = false;
  });
</script>

<svelte:head>
  <title>nguo® — Nairobi clothing</title>
</svelte:head>

<Toaster />

<div class="store-shell">
  {#if !home}
    <div class="notice">
      Complimentary studio pickup in Nairobi <span>✳</span> Delivery across the
      city for KSh 300
    </div>
    <header class="store-header">
      <Button
        variant="ghost"
        size="icon-sm"
        class="mobile-trigger"
        aria-label="Menu"
        aria-expanded={store.ui.mobileMenu}
        onclick={() => (store.ui.mobileMenu = !store.ui.mobileMenu)}
      >
        {#if store.ui.mobileMenu}<X />{:else}<Menu />{/if}
      </Button>
      <a class="logo" href="/">NGUO<sup>®</sup></a>
      <nav class="store-nav" class:open={store.ui.mobileMenu}>
        {#each ["New in", "Women", "Men", "Collections"] as label, i}
          {@const href = [
            "/shop",
            "/shop?for=Women",
            "/shop?for=Men",
            "/shop?collections",
          ][i]}
          <a
            class:active={page.url.pathname + page.url.search === href}
            {href}
          >
            {label}
          </a>
        {/each}
      </nav>
      <div class="tools">
        <a href="/shop?search" aria-label="Search">
          <Search />
        </a>
        <a href="/shop?saved" aria-label="Saved pieces">
          <Heart fill={store.cart.savedCount ? "currentColor" : "none"} />
        </a>
        <a
          href="/account"
          aria-label={store.auth.user
            ? `Account (${store.auth.user.name})`
            : "Account"}
          class="acct-link"
        >
          <User />{#if store.auth.user}<i class="signed-dot" aria-hidden="true"
            ></i>{/if}
        </a>
        <a href="/bag" aria-label="Shopping bag">
          <ShoppingBag /><span>Bag</span> ({store.cart.count})
        </a>
      </div>
    </header>
  {/if}

  {#if store.ui.error}
    <div class="sync-wrap" role="alert">
      <Alert.Root variant="destructive" class="bg-primary text-primary-foreground border-0 shadow-lg flex items-center gap-3 py-2.5 px-4">
        <Alert.Description class="text-primary-foreground text-xs">
          {store.ui.error}
        </Alert.Description>
        <Button
          variant="bare"
          size="xs"
          class="text-primary-foreground underline"
          onclick={() => (store.ui.error = "")}
        >
          Dismiss
        </Button>
      </Alert.Root>
    </div>
  {/if}

  <main class="store" class:landing={home}>{@render children()}</main>
  <StoreFooter />
</div>

<style>
  .store-shell {
    background: #141414;
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
  }
  .sync-wrap {
    position: fixed;
    z-index: 40;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    width: max-content;
    max-width: 92vw;
  }
  .acct-link {
    position: relative;
  }
  .signed-dot {
    position: absolute;
    top: -2px;
    right: -2px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #5c8332;
    border: 1.5px solid white;
  }
  main.store {
    flex: 1;
    background: white;
    padding-bottom: clamp(80px, 8vw, 140px);
    border-radius: 0 0 32px 32px;
    position: relative;
    z-index: 1;
  }
  main.landing {
    background: #e1e3e2;
    padding-bottom: clamp(96px, 11vw, 200px);
  }
  @media (max-width: 650px) {
    main.store {
      border-radius: 0 0 22px 22px;
    }
  }
</style>
