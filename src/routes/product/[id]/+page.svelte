<script lang="ts">
import {goto} from "$app/navigation"
  import { page } from "$app/state";
  import { Button } from "@nguo/ui";
  import Grid from "#lib/Grid.svelte";
  import {
    shop,
    product,
    itemSizes,
    photo,
    money,
    catalog,
    position,
    swatches,
  } from "#lib/shop.svelte.ts";
  const s = shop();
  let flat = $state(false);
  $effect(() => {
    page.params.id;
    flat = false;
    size = "";
  });
  let id = $derived(Number(page.params.id)),
    p = $derived(product(id)),
    size = $state("");
</script>

{#if p}
  <section class="split pad">
    <div class="gallery" class:single={id >= 21}>
      <img class="detail" src={photo(id, flat)} alt={p[1]} />
      {#if id < 21}<div>
          {#each [false, true] as mode}<button
              aria-label={mode ? "Product view" : "On model"}
              aria-pressed={flat === mode}
              onclick={() => (flat = mode)}
            >
              <img alt="" src={photo(id, mode)} />
            </button>{/each}
        </div>{/if}
    </div>
    <div class="stack">
      <a href="/shop">← Shop all</a>
      <h2>{p[1]}</h2>
      <h3>{money(p[2])}</h3>
      {#if id >= 21}<small>
          $120.00 · Demo conversion at KSh 130 per dollar
        </small>{/if}
      <p><i class="dot" style:background={swatches[position(id)]}></i>{p[4]}</p>
      <p>{p[5]}</p>
      {#if itemSizes(id).length > 1 && p[3] !== "Children"}<details>
          <summary>Size guide</summary>Approximate chest in cm · XS 80 / S 86 /
          M 92 / L 98 / XL 104
        </details>{/if}
      <div class="filters">
        {#each itemSizes(id) as x}<Button
            variant={size === x ? "default" : "outline"}
            disabled={!s.canAdd({ id, size: x })}
            onclick={() => (size = x)}
          >
            {x}
          </Button>{/each}
      </div>
      <Button
        
        disabled={!size || !s.canAdd({ id, size })}
        onclick={async () => {
          if (size && s.canAdd({id,size}) && await s.change("add",{id,size})) await goto("/bag");
        }}
      >
        {size ? "Add to bag +" : "Select a size"}
      </Button>
      <button aria-pressed={s.saved.includes(id)} onclick={() => s.toggle(id)}>
        {s.saved.includes(id) ? "♥ Saved" : "♡ Save piece"}
      </button>
      <details>
        <summary>Delivery & pickup</summary>Nairobi delivery costs KSh 300.
        Studio pickup is free.
      </details>
    </div>
  </section>
  <section class="pad">
    <h2 class="heading">You may also like</h2>
    <Grid items={catalog.filter((x) => x[3] === p[3] && x[0] !== id)} />
  </section>
{:else}<a href="/shop">Piece unavailable · Shop all</a>{/if}
