<script lang="ts">
  import "./layout.css";
  import { onMount } from "svelte";
  import { page } from "$app/state";
  import ShoppingBag from "@lucide/svelte/icons/shopping-bag";
  import Search from "@lucide/svelte/icons/search";
  import Heart from "@lucide/svelte/icons/heart";
  import StoreFooter from "#lib/StoreFooter.svelte";
  import Menu from "@lucide/svelte/icons/menu";
  import X from "@lucide/svelte/icons/x";
  import { Shop, setShop } from "#lib/shop.svelte.ts";
  import type { LayoutProps } from "./$types";
  let { children }: LayoutProps = $props();
  const s = setShop(new Shop());
  let menu = $state(false);
  let home = $derived(page.url.pathname === "/");
  let studio = $derived(page.url.pathname === "/dashboard");
  onMount(()=>s.connect())
  $effect(() => {
    page.url.href;
    menu = false;
  });
</script>

<svelte:head>
  <title>nguo® — {studio ? "Studio" : "Nairobi clothing"}</title>
</svelte:head>
{#if !studio && !home}<div class="notice">
    Complimentary studio pickup in Nairobi <span>✳</span> Delivery across the city
    for KSh 300
  </div>{/if}
{#if !home}<header class:studio>
    <button
      class="mobile"
      aria-label="Menu"
      aria-expanded={menu}
      onclick={() => (menu = !menu)}
    >
      {#if menu}<X />{:else}<Menu />{/if}
    </button>
    <a class="logo" href={studio?"/dashboard":"/"}>NGUO<sup>®</sup></a>
    <nav class:open={menu}>
      {#if studio}<a href="/dashboard">Orders</a><a href="/dashboard?inventory">
          Inventory
        </a>
      {:else}
        {#each ["New in", "Women", "Men", "Collections"] as label, i}
          <a
            class:active={page.url.pathname + page.url.search ===
              [
                "/shop",
                "/shop?for=Women",
                "/shop?for=Men",
                "/shop?collections",
              ][i]}
            href={[
              "/shop",
              "/shop?for=Women",
              "/shop?for=Men",
              "/shop?collections",
            ][i]}
          >
            {label}
          </a>
        {/each}{/if}
    </nav>
    <div class="tools">
      {#if studio}<a href="http://localhost:5173/">View store ↗</a>{:else}
        {#if !home}<a href="/shop?search" aria-label="Search">
            <Search />
          </a>{/if}
        <a href="/shop?saved" aria-label="Saved pieces">
          <Heart fill={s.saved.length ? "currentColor" : "none"} />
        </a>
        <a href="/bag" aria-label="Shopping bag">
          <ShoppingBag /><span>Bag</span> ({s.bag.length})
        </a>
      {/if}
    </div>
  </header>{/if}
{#if s.error}<div class="sync" role="alert">{s.error} <button onclick={()=>s.error=""}>Dismiss</button></div>{:else if !s.ready}<div class="sync loading" role="status">Connecting to local store…</div>{/if}
<main class:store={!studio} class:landing={home}>{@render children()}</main>
{#if !studio}<StoreFooter />{/if}

<style>
.sync{position:fixed;z-index:20;bottom:20px;left:50%;transform:translateX(-50%);width:max-content;max-width:90vw;background:#222;color:white;padding:10px 18px;border-radius:8px}
.sync button{text-decoration:underline;margin-left:10px}
.loading{animation:wait 1s step-end}
@keyframes wait{from{visibility:hidden}to{visibility:visible}}

  main.store {
    background: white;
    padding-bottom: clamp(80px, 8vw, 140px);
    border-radius: 0 0 32px 32px;
    box-shadow: 0 40px 0 #141414;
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
