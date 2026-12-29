<script lang="ts">
  import "./layout.css";
  import { onMount, untrack } from "svelte";
  import { page } from "$app/state";
  import { PUBLIC_STORE_URL } from "$app/env/public";
  import Menu from "@lucide/svelte/icons/menu";
  import X from "@lucide/svelte/icons/x";
  import LogOut from "@lucide/svelte/icons/log-out";
  import { Alert, Button, Toaster } from "@nguo/ui";
  import { StudioApp, setStudio } from "#lib/state/index.ts";
  import { signOutStudioForm } from "#lib/studio.remote.ts";
  import type { LayoutProps } from "./$types";

  let { data, children }: LayoutProps = $props();
  const studio = setStudio(new StudioApp());
  let onInventory = $derived(page.url.searchParams.has("inventory"));

  studio.hydrate(untrack(() => data));
  $effect.pre(() => {
    studio.hydrate(data);
  });

  onMount(() => studio.connect());

  $effect(() => {
    page.url.href;
    studio.ui.mobileMenu = false;
  });
</script>

<svelte:head>
  <title>nguo® — Studio Dashboard</title>
</svelte:head>

<Toaster />

<header class="studio-header">
  {#if studio.user?.isStudio}
    <Button
      variant="ghost"
      size="icon-sm"
      class="mobile-trigger"
      aria-label="Menu"
      aria-expanded={studio.ui.mobileMenu}
      onclick={() => (studio.ui.mobileMenu = !studio.ui.mobileMenu)}
    >
      {#if studio.ui.mobileMenu}<X />{:else}<Menu />{/if}
    </Button>
  {/if}

  <a class="logo" href="/">
    <span class="wordmark">NGUO<sup>®</sup></span>
    <span class="studio-pill">Studio</span>
  </a>

  {#if studio.user?.isStudio}
    <nav class="studio-nav" class:open={studio.ui.mobileMenu}>
      <a class:active={!onInventory} href="/">Orders</a>
      <a class:active={onInventory} href="/?inventory">Inventory</a>
    </nav>
  {/if}

  <div class="tools">
    {#if studio.user}
      <small class="hide-sm text-muted-foreground">{studio.user.email}</small>
      <form {...signOutStudioForm}>
        <Button type="submit" variant="ghost" size="sm" aria-label="Sign out">
          <LogOut data-icon="inline-start" />
          <span class="hide-sm">Sign out</span>
        </Button>
      </form>
    {/if}
    <Button variant="link" size="sm" href={PUBLIC_STORE_URL}>
      View store ↗
    </Button>
  </div>
</header>

{#if studio.ui.error}
  <div class="sync-wrap" role="alert">
    <Alert.Root
      variant="destructive"
      class="bg-primary text-primary-foreground border-0 shadow-lg flex items-center gap-3 py-2.5 px-4"
    >
      <Alert.Description class="text-primary-foreground text-xs">
        {studio.ui.error}
      </Alert.Description>
      <Button
        variant="bare"
        size="xs"
        class="text-primary-foreground underline"
        onclick={() => (studio.ui.error = "")}
      >
        Dismiss
      </Button>
    </Alert.Root>
  </div>
{/if}

<main>{@render children()}</main>

<style>
  .sync-wrap {
    position: fixed;
    z-index: 40;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    width: max-content;
    max-width: 92vw;
  }
</style>
