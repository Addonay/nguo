<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { SIZES } from "@nguo/domain";
  import { Button, Empty, Input, NativeSelect, NativeSelectOption } from "@nguo/ui";
  import Grid from "#lib/Grid.svelte";
  import { useStore } from "#lib/state/index.ts";

  const store = useStore();
  let params = $derived(page.url.searchParams);

  let category = $derived(
    store.catalog.categories.find(
      (c) =>
        c.name.toLowerCase() === (params.get("category") ?? "").toLowerCase() ||
        c.slug === (params.get("category") ?? "").toLowerCase(),
    ),
  );
  let collection = $derived(
    params.has("edit")
      ? store.catalog.collections.find(
          (c) => c.order === Number(params.get("edit")) || c.slug === params.get("edit"),
        )
      : undefined,
  );

  // Filter state synced directly to URL query params (refresh/back-button/JS-free safe)
  let q = $derived(params.get("q") ?? params.get("search") ?? "");
  let size = $derived(params.get("size") ?? "");
  let sort = $derived(params.get("sort") ?? "");
  // view=flat / view=model pick a view; with neither, phones default to the
  // product shot and larger screens to the on-model photo.
  let view = $derived(params.get("view") ?? "");
  let flat = $derived(view === "flat");
  let autoView = $derived(view !== "flat" && view !== "model");
  let genderFilter = $derived(params.get("for") ?? "");
  let savedOnly = $derived(params.has("saved"));

  let items = $derived.by(() => {
    const base = collection
      ? collection.productIds
          .map((id) => store.catalog.product(id))
          .filter((p): p is NonNullable<typeof p> => Boolean(p))
      : [...store.catalog.products];

    return base
      .filter(
        (p) =>
          (!category || category.productIds.includes(p.productId)) &&
          (!genderFilter || p.gender === genderFilter) &&
          (!savedOnly || store.cart.isSaved(p.productId)) &&
          (p.name + " " + p.color)
            .toLowerCase()
            .includes(q.trim().toLowerCase()) &&
          (!size ||
            (p.sizes.includes(size) &&
              store.catalog.stockCount({ productId: p.productId, size }) > 0)),
      )
      .sort((a, b) => (sort ? (a.price - b.price) * Number(sort) : 0));
  });

  function updateQuery(next: Record<string, string>) {
    const url = new URL(page.url.href);
    for (const [k, v] of Object.entries(next)) {
      if (v) url.searchParams.set(k, v);
      else url.searchParams.delete(k);
    }
    if ("q" in next) url.searchParams.delete("search");
    void goto(url.pathname + url.search, {
      replace: true,
      reset: false,
    });
  }

  let searchEl = $state<HTMLInputElement | null>(null);
  $effect(() => {
    if (params.has("search")) searchEl?.focus();
  });
</script>

<section class="pad">
  {#if params.has("collections")}
    <h2>Collections</h2>
    <div class="campaigns">
      {#each store.catalog.collections as c (c.slug)}
        <a href={"/shop?edit=" + c.order}>
          <img alt="" src={c.image} />
          <h2>{c.title} ↗</h2>
        </a>
      {/each}
    </div>
  {:else}
    {#if collection}
      <img class="banner" src={collection.image} alt="" />
    {/if}
    <div class="line heading">
      <h2>
        {category?.name ||
          collection?.title ||
          genderFilter ||
          (savedOnly ? "Saved pieces" : q ? "Search" : "New in")}
        <sup>{items.length}</sup>
      </h2>

      <form method="GET" action="/shop" class="filters">
        {#if genderFilter}<input type="hidden" name="for" value={genderFilter} />{/if}
        {#if params.has("category")}<input type="hidden" name="category" value={params.get("category") ?? ""} />{/if}
        {#if params.has("edit")}<input type="hidden" name="edit" value={params.get("edit") ?? ""} />{/if}
        {#if savedOnly}<input type="hidden" name="saved" value="1" />{/if}
        {#if !autoView}<input type="hidden" name="view" value={view} />{/if}

        <Input
          bind:ref={searchEl}
          type="search"
          name="q"
          value={q}
          class="w-56 max-sm:w-full"
          aria-label="Search"
          placeholder="Search pieces or colours"
          oninput={(e) => updateQuery({ q: e.currentTarget.value })}
        />

        <NativeSelect
          name="size"
          value={size}
          aria-label="Size"
          onchange={(e) => updateQuery({ size: e.currentTarget.value })}
        >
          <NativeSelectOption value="">All sizes</NativeSelectOption>
          {#each SIZES as x}
            <NativeSelectOption value={x}>{x}</NativeSelectOption>
          {/each}
        </NativeSelect>

        <NativeSelect
          name="sort"
          value={sort}
          aria-label="Sort"
          onchange={(e) => updateQuery({ sort: e.currentTarget.value })}
        >
          <NativeSelectOption value="">Featured</NativeSelectOption>
          <NativeSelectOption value="1">Price ↑</NativeSelectOption>
          <NativeSelectOption value="-1">Price ↓</NativeSelectOption>
        </NativeSelect>

        <Button type="submit" variant="outline">Apply</Button>

        {#if autoView}
          <Button
            type="button"
            variant="pill"
            class="view-wide"
            aria-pressed={false}
            onclick={() => updateQuery({ view: "flat" })}
          >
            Product view
          </Button>
          <Button
            type="button"
            variant="pill"
            class="view-narrow"
            aria-pressed={false}
            onclick={() => updateQuery({ view: "model" })}
          >
            On model
          </Button>
        {:else}
          <Button
            type="button"
            variant="pill"
            aria-pressed={flat}
            onclick={() => updateQuery({ view: flat ? "model" : "flat" })}
          >
            {flat ? "On model" : "Product view"}
          </Button>
        {/if}
      </form>
    </div>

    {#if items.length}
      <Grid {items} {flat} autoFlat={autoView} />
    {:else}
      <Empty.Root class="bg-sand border-0 rounded-xl py-12">
        <Empty.Header>
          <Empty.Title>No matching pieces</Empty.Title>
          <Empty.Description>
            {savedOnly && !store.cart.savedCount
              ? "Tap the heart on any piece to save it here."
              : "No pieces match these filters."}
          </Empty.Description>
        </Empty.Header>
        <Empty.Content>
          <Button variant="outline" href="/shop">Shop all →</Button>
        </Empty.Content>
      </Empty.Root>
    {/if}
  {/if}
</section>
