<script lang="ts">
  import { page } from "$app/state";
  import { formatMoney } from "@nguo/domain";
  import { Alert, Button } from "@nguo/ui";
  import Grid from "#lib/Grid.svelte";
  import { useStore } from "#lib/state/index.ts";
  import { addToBagForm, bagMutationForm } from "#lib/store.remote.ts";

  const store = useStore();
  // view=flat / view=model pick a view; with neither, phones open on the
  // product shot and larger screens on the on-model photo.
  let view = $derived(page.url.searchParams.get("view") ?? "");
  let flat = $derived(view === "flat");
  let autoView = $derived(view !== "flat" && view !== "model");
  let id = $derived(Number(page.params.id));
  let p = $derived(store.catalog.product(id));
  let selectedSize = $state("");

  $effect(() => {
    id;
    selectedSize = p?.sizes.length === 1 ? p.sizes[0] : "";
  });

  const saveForm = $derived(bagMutationForm.for(`pdp-save-${id}`));
</script>

{#if p}
  {@const activeAddForm = addToBagForm.for(`pdp-add-${p.productId}`)}
  <section class="split pad">
    <div class="gallery" class:single={p.image === p.flatImage}>
      {#if autoView && p.image !== p.flatImage}
        <img class="detail detail-model" src={p.image} alt={p.name} />
        <img class="detail detail-flat" src={p.flatImage} alt={p.name} />
      {:else}
        <img
          class="detail"
          src={flat ? p.flatImage : p.image}
          alt={p.name}
        />
      {/if}
      {#if p.image !== p.flatImage}
        <div>
          {#each [false, true] as mode}
            <Button
              variant="ghost"
              size="none"
              class={`rounded-md overflow-hidden p-0 border border-transparent aria-pressed:border-foreground ${autoView ? (mode ? "auto-thumb-narrow" : "auto-thumb-wide") : ""}`}
              aria-label={mode ? "Product view" : "On model"}
              aria-pressed={autoView ? undefined : flat === mode}
              href={`/product/${p.productId}?view=${mode ? "flat" : "model"}`}
            >
              <img
                class="w-16 aspect-[3/4] object-cover"
                alt=""
                src={mode ? p.flatImage : p.image}
              />
            </Button>
          {/each}
        </div>
      {/if}
    </div>

    <div class="stack">
      <a class="text-sm text-muted-foreground hover:text-foreground" href="/shop">
        ← Shop all
      </a>
      <h2>{p.name}</h2>
      <h3>{formatMoney(p.price)}</h3>
      <p class="flex items-center gap-1 text-sm">
        <i class="dot" style:background={p.swatch}></i>{p.color} · {p.origin}
      </p>
      <p class="text-sm text-muted-foreground leading-relaxed">{p.description}</p>

      {#if p.sizes.length > 1 && p.gender !== "Children"}
        <details>
          <summary class="cursor-pointer font-medium">Size guide</summary>
          <p class="pt-2 text-sm text-muted-foreground">
            Approximate chest in cm · XS 80 / S 86 / M 92 / L 98 / XL 104
          </p>
        </details>
      {/if}

      <form {...activeAddForm} class="stack">
        <input {...activeAddForm.fields.productId.as("hidden", String(p.productId))} />
        <input {...activeAddForm.fields.redirectTo.as("hidden", "/bag")} />
        <input {...activeAddForm.fields.size.as("hidden", selectedSize)} />

        <div class="filters">
          {#each p.sizes as x}
            {@const canPick = store.cart.canAdd({ productId: p.productId, size: x })}
            <Button
              type="button"
              variant={selectedSize === x ? "default" : "outline"}
              disabled={!canPick}
              aria-pressed={selectedSize === x}
              onclick={() => (selectedSize = x)}
            >
              {x}
            </Button>
          {/each}
        </div>

        {#if activeAddForm.fields.allIssues()?.length}
          <Alert.Root variant="destructive">
            <Alert.Description>
              {activeAddForm.fields.allIssues()?.[0]?.message}
            </Alert.Description>
          </Alert.Root>
        {/if}

        <Button
          type="submit"
          size="lg"
          disabled={!selectedSize ||
            !store.cart.canAdd({ productId: p.productId, size: selectedSize }) ||
            activeAddForm.pending > 0}
        >
          {activeAddForm.pending > 0
            ? "Adding…"
            : selectedSize
              ? "Add to bag +"
              : "Select a size"}
        </Button>
      </form>

      <form {...saveForm}>
        <input {...saveForm.fields.action.as("hidden", "save")} />
        <input {...saveForm.fields.productId.as("hidden", String(p.productId))} />
        <input {...saveForm.fields.size.as("hidden", "")} />
        <Button
          type="submit"
          variant="outline"
          aria-pressed={store.cart.isSaved(p.productId)}
        >
          {store.cart.isSaved(p.productId) ? "♥ Saved" : "♡ Save piece"}
        </Button>
      </form>

      <details>
        <summary class="cursor-pointer font-medium">Delivery &amp; pickup</summary>
        <p class="pt-2 text-sm text-muted-foreground">
          Nairobi delivery costs KSh 300. Studio pickup is free.
        </p>
      </details>
    </div>
  </section>

  <section class="pad">
    <h2 class="heading">You may also like</h2>
    <Grid
      {flat}
      autoFlat={autoView}
      items={store.catalog.products
        .filter((x) => x.gender === p.gender && x.productId !== p.productId)
        .slice(0, 4)}
    />
  </section>
{:else}
  <section class="pad">
    <Button variant="outline" href="/shop">Piece unavailable · Shop all</Button>
  </section>
{/if}
