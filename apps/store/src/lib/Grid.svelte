<script lang="ts">
  import Heart from "@lucide/svelte/icons/heart";
  import Plus from "@lucide/svelte/icons/plus";
  import { formatMoney, type ProductDTO } from "@nguo/domain";
  import { Button } from "@nguo/ui";
  import { useStore } from "#lib/state/index.ts";
  import { addToBagForm, bagMutationForm } from "#lib/store.remote.ts";

  const store = useStore();
  let {
    items,
    flat = false,
    autoFlat = false,
  }: {
    items: readonly ProductDTO[];
    flat?: boolean;
    /** On phones, show the product shot first (see .auto-flat in layout.css). */
    autoFlat?: boolean;
  } = $props();
</script>

<svelte:window
  onkeydown={(e) => {
    if (e.key === "Escape") {
      store.ui.inlineQuickProductId = null;
      store.ui.inlineAddedProductId = null;
    }
  }}
/>

<div class="tiles" class:auto-flat={autoFlat}>
  {#each items as p (p.productId)}
    {@const saveAction = bagMutationForm.for(`save-${p.productId}`)}
    {@const saved = store.cart.isSaved(p.productId)}
    {@const expanded = store.ui.inlineQuickProductId === p.productId}
    {@const justAdded = store.ui.inlineAddedProductId === p.productId}

    <article>
      <div class="crop" class:single={p.image === p.flatImage}>
        <a href={"/product/" + p.productId}>
          <img src={flat ? p.flatImage : p.image} alt={p.name} />
          {#if p.image !== p.flatImage}
            <img class="swap" src={flat ? p.image : p.flatImage} alt="" />
          {/if}
        </a>

        <form {...saveAction} class="absolute top-2.5 right-2.5">
          <input {...saveAction.fields.action.as("hidden", "save")} />
          <input {...saveAction.fields.productId.as("hidden", String(p.productId))} />
          <input {...saveAction.fields.size.as("hidden", "")} />
          <Button
            type="submit"
            variant="ghost"
            size="icon"
            class="bg-white/80 hover:bg-white text-foreground shadow-sm"
            aria-label={"Save " + p.name}
            aria-pressed={saved}
          >
            <Heart fill={saved ? "currentColor" : "none"} />
          </Button>
        </form>

        <Button
          variant="surface"
          size="icon"
          class="absolute bottom-2.5 right-2.5"
          aria-label={"Quick add " + p.name}
          aria-expanded={expanded}
          onclick={() => {
            store.ui.inlineQuickProductId = expanded ? null : p.productId;
            store.ui.inlineAddedProductId = null;
          }}
        >
          <Plus class={expanded ? "turn" : ""} />
        </Button>

        {#if expanded}
          <div class="choices">
            {#each p.sizes as size}
              {@const quickForm = addToBagForm.for(`${p.productId}-${size}`)}
              <form
                {...quickForm.enhance(async ({ submit }) => {
                  const ok = await submit();
                  if (ok) {
                    store.ui.inlineQuickProductId = null;
                    store.ui.inlineAddedProductId = p.productId;
                  }
                })}
                class="flex-1"
              >
                <input {...quickForm.fields.productId.as("hidden", String(p.productId))} />
                <input {...quickForm.fields.size.as("hidden", size)} />
                <Button
                  type="submit"
                  variant="ghost"
                  size="sm"
                  class="w-full h-9 rounded-md text-xs font-medium"
                  disabled={!store.cart.canAdd({ productId: p.productId, size })}
                >
                  {size}
                </Button>
              </form>
            {/each}
          </div>
        {:else if justAdded}
          <div class="choices p-1">
            <Button size="sm" class="w-full" href="/bag">
              Added · View bag →
            </Button>
          </div>
        {/if}
      </div>

      <a href={"/product/" + p.productId}>
        <div class="line">
          <strong>{p.name}</strong>
          <span>{formatMoney(p.price)}</span>
        </div>
        <small class="text-muted-foreground">
          <i class="dot" style:background={p.swatch}></i>{p.color}
        </small>
      </a>
    </article>
  {/each}
</div>

<style>
  .choices {
    position: absolute;
    bottom: 10px;
    left: 10px;
    right: 52px;
    background: white;
    border-radius: 8px;
    display: flex;
    align-items: center;
    gap: 2px;
    box-shadow: 0 4px 16px #0002;
  }
  @media (max-width: 680px) {
    .choices {
      left: 6px;
      right: 6px;
      bottom: 50px;
      flex-wrap: wrap;
    }
  }
</style>
