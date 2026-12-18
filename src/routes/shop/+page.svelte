<script lang="ts">
  import { page } from "$app/state";
  import Grid from "#lib/Grid.svelte";
  import {
    catalog,
    shop,
    sizes,
    itemSizes,
    categories,
    edits,
    product,
  } from "#lib/shop.svelte.ts";
  const s = shop();
  let params = $derived(page.url.searchParams);
  let category = $derived(
    categories.find((c) => c.name === params.get("category")),
  );
  let edit = $derived(
    params.has("edit") ? edits[Number(params.get("edit"))] : undefined,
  );
  let q = $state(""),
    size = $state(""),
    sort = $state(""),
    flat = $state(false);
  let items = $derived(
    (edit ? edit.ids.map(product) : [...catalog])
      .filter(
        ([id, name, , gender, color]) =>
          (!category || category.ids.includes(id)) &&
          (!params.has("for") || params.get("for") === gender) &&
          (!params.has("saved") || s.saved.includes(id)) &&
          (name + " " + color).toLowerCase().includes(q.trim().toLowerCase()) &&
          (!size ||
            (itemSizes(id).includes(size) && s.count({ id, size }) > 0)),
      )
      .sort((a, b) => (sort ? (a[2] - b[2]) * Number(sort) : 0)),
  );
  let search = $state<HTMLInputElement>();
  $effect(() => {
    page.url.href;
    q = params.get("search") ?? "";
    size = "";
    sort = "";
    if (params.has("search")) search?.focus();
  });
</script>

<section class="pad">
  {#if params.has("collections")}
    <h2>Collections</h2>
    <div class="campaigns archive">
      {#each edits as e, i}<a href={"/shop?edit=" + i}>
          <img alt="" src={e.img} />
          <h2>{e.title} ↗</h2>
        </a>{/each}
    </div>
  {:else}
    {#if edit}<img class="banner" src={edit.img} alt="" />{/if}
    <div class="line heading">
      <h2>
        {category?.name ||
          edit?.title ||
          params.get("for") ||
          (params.has("saved")
            ? "Saved pieces"
            : params.has("search")
              ? "Search"
              : "New in")} <sup>{items.length}</sup>
      </h2>
      <div class="filters">
        <input
          bind:this={search}
          aria-label="Search"
          placeholder="Search pieces or colours"
          bind:value={q}
        /><select aria-label="Size" bind:value={size}>
          <option value="">All sizes</option>{#each sizes as x}<option>
              {x}
            </option>{/each}
        </select><select aria-label="Sort" bind:value={sort}>
          <option value="">Featured</option><option value="1">
            Price ↑
          </option><option value="-1">Price ↓</option>
        </select><button class="view" onclick={() => (flat = !flat)}>
          {flat ? "On model" : "Product view"}
        </button>
      </div>
    </div>
    {#if items.length}<Grid {items} {flat} />{:else}<div class="empty">
        {params.has("saved") && !s.saved.length
          ? "Tap the heart on any piece to save it here."
          : "No pieces match these filters."} <a href="/shop">Shop all →</a>
      </div>{/if}
  {/if}
</section>
