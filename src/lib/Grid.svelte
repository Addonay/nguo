<script lang="ts">
  import {
    catalog,
    money,
    photo,
    shop,
    itemSizes,
    swatches,
    position,
  } from "./shop.svelte.ts";
  import Heart from "@lucide/svelte/icons/heart";
  import Plus from "@lucide/svelte/icons/plus";
  import { Button } from "@nguo/ui";
  const s = shop();
  let {
    items,
    flat = false,
  }: { items: readonly (typeof catalog)[number][]; flat?: boolean } = $props();
  let quick = $state(-1),
    added = $state(-1);
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key === "Escape") quick = added = -1;
  }}
/>
<div class="tiles">
  {#each items as [id, name, price, , color] (id)}
    <article>
      <div class="crop" class:single={id >= 21}>
        <a href={"/product/" + id}>
          <img src={photo(id, flat)} alt={name} /><img
            class="swap"
            src={photo(id, !flat)}
            alt=""
          />
        </a>
        <button
          class="heart"
          aria-label={"Save " + name}
          aria-pressed={s.saved.includes(id)}
          onclick={() => s.toggle(id)}
        >
          <Heart fill={s.saved.includes(id) ? "currentColor" : "none"} />
        </button>
        <button
          class="quick"
          aria-label={"Quick add " + name}
          aria-expanded={quick === id}
          onclick={() => {
            quick = quick === id ? -1 : id;
            added = -1;
          }}
        >
          <Plus class={quick === id ? "turn" : ""} />
        </button>
        {#if quick === id}<div class="choices">
            {#each itemSizes(id) as size}<button
                disabled={!s.canAdd({ id, size })}
                onclick={async () => {
                  if(!await s.change("add",{id,size}))return;
                  quick = -1;
                  added = id;
                }}
              >
                {size}
              </button>{/each}
          </div>
        {:else if added === id}<div class="choices">
            <Button href="/bag">Added · View bag →</Button>
          </div>{/if}
      </div>
      <a href={"/product/" + id}>
        <div class="line"><strong>{name}</strong>{money(price)}</div>
        <small>
          <i class="dot" style:background={swatches[position(id)]}></i>{color}
        </small>
      </a>
    </article>{/each}
</div>
