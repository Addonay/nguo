<script lang="ts">
  import Minus from "@lucide/svelte/icons/minus";
  import Plus from "@lucide/svelte/icons/plus";
  import { formatMoney } from "@nguo/domain";
  import { Button, Card, Separator } from "@nguo/ui";
  import { useStore } from "#lib/state/index.ts";
  import { bagMutationForm } from "#lib/store.remote.ts";

  const store = useStore();
</script>

<section class="pad purchase">
  <div class="stack">
    <h2>Your bag <sup>{store.cart.count}</sup></h2>

    {#each store.cart.groupedLines as { line, qty } (line.productId + ":" + line.size)}
      {@const p = store.catalog.product(line.productId)}
      {#if p}
        {@const decForm = bagMutationForm.for(`dec-${line.productId}-${line.size}`)}
        {@const incForm = bagMutationForm.for(`inc-${line.productId}-${line.size}`)}
        {@const clrForm = bagMutationForm.for(`clr-${line.productId}-${line.size}`)}

        <div class="bagrow">
          <img alt={p.name} src={p.image} />
          <div class="stack">
            <div class="line">
              <a href={"/product/" + line.productId}><strong>{p.name}</strong></a>
              <span>{formatMoney(p.price * qty)}</span>
            </div>
            <small class="text-muted-foreground">{p.color} / {line.size}</small>
            <div class="line">
              <div class="quantity">
                <form {...decForm}>
                  <input {...decForm.fields.action.as("hidden", "remove")} />
                  <input {...decForm.fields.productId.as("hidden", String(line.productId))} />
                  <input {...decForm.fields.size.as("hidden", line.size)} />
                  <Button
                    type="submit"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={"Decrease " + p.name}
                  >
                    <Minus />
                  </Button>
                </form>

                <span class="px-2 tabular-nums font-medium">{qty}</span>

                <form {...incForm}>
                  <input {...incForm.fields.action.as("hidden", "add")} />
                  <input {...incForm.fields.productId.as("hidden", String(line.productId))} />
                  <input {...incForm.fields.size.as("hidden", line.size)} />
                  <Button
                    type="submit"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={"Increase " + p.name}
                    disabled={!store.cart.canAdd(line)}
                  >
                    <Plus />
                  </Button>
                </form>
              </div>

              <form {...clrForm}>
                <input {...clrForm.fields.action.as("hidden", "clear")} />
                <input {...clrForm.fields.productId.as("hidden", String(line.productId))} />
                <input {...clrForm.fields.size.as("hidden", line.size)} />
                <Button type="submit" variant="link" size="sm" class="px-0">
                  Remove
                </Button>
              </form>
            </div>
          </div>
        </div>
      {/if}
    {:else}
      <p class="text-muted-foreground">Your bag is empty.</p>
    {/each}

    <a class="text-sm hover:underline" href="/shop">← Continue shopping</a>
  </div>

  {#if store.cart.count}
    <Card.Root class="bg-sand border-0 shadow-none p-2">
      <Card.Header>
        <Card.Title class="text-2xl font-medium">Order summary</Card.Title>
      </Card.Header>
      <Card.Content class="flex flex-col gap-4 text-sm">
        <div class="line">
          <span>Subtotal</span>
          <strong>{formatMoney(store.cart.subtotal)}</strong>
        </div>
        <div class="line">
          <span>Studio pickup</span>
          <span>Free</span>
        </div>
        <div class="line">
          <span>Nairobi delivery</span>
          <span>KSh 300</span>
        </div>
        <Separator />
        <small class="text-muted-foreground">
          Choose delivery or pickup at checkout.
        </small>
        {#if !store.cart.available}
          <p class="text-destructive text-xs">
            Some sizes no longer have enough stock. Remove items to continue.
          </p>
        {/if}
      </Card.Content>
      <Card.Footer>
        <Button
          size="lg"
          class="w-full"
          disabled={!store.cart.available}
          href="/checkout"
        >
          Checkout →
        </Button>
      </Card.Footer>
    </Card.Root>
  {:else}
    <a href="/shop">
      <img
        src="/look/campaign.webp"
        alt="Shop Earth Tones"
        class="rounded-lg w-full object-cover"
      />
    </a>
  {/if}
</section>
