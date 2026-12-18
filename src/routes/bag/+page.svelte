<script lang="ts">
  import { shop, product, photo, money, key } from "#lib/shop.svelte.ts";
  import { Button } from "@nguo/ui";
  import Minus from "@lucide/svelte/icons/minus";
  import Plus from "@lucide/svelte/icons/plus";
  const s = shop();
  let lines = $derived(
    s.bag.filter((l, i) => i === s.bag.findIndex((b) => key(b) === key(l))),
  );
</script>

<section class="pad purchase">
  <div class="stack">
    <h2>Your bag <sup>{s.bag.length}</sup></h2>
    {#each lines as l}
      {@const p = product(l.id)}
      {@const qty = s.bag.filter((b) => key(b) === key(l)).length}
      <div class="bagrow">
        <img alt={p[1]} src={photo(l.id)} />
        <div class="stack">
          <div class="line">
            <a href={"/product/" + l.id}><strong>{p[1]}</strong></a>{money(
              p[2] * qty,
            )}
          </div>
          <small>{p[4]}　 /　 {l.size}</small>
          <div class="line">
            <div class="quantity">
              <button
                aria-label={"Decrease " + p[1]}
                onclick={() => s.change("remove",l)}
              >
                <Minus />
              </button>{qty}<button
                aria-label={"Increase " + p[1]}
                disabled={!s.canAdd(l)}
                onclick={() => s.change("add",l)}
              >
                <Plus />
              </button>
            </div>
            <button
              class="remove"
              onclick={() => s.change("clear",l)}
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    {:else}<p>Your bag is empty.</p>{/each}
    <a href="/shop">← Continue shopping</a>
  </div>
  {#if s.bag.length}<div class="sky stack">
      <h3>Order summary</h3>
      <div class="line">Subtotal <strong>{money(s.total)}</strong></div>
      <div class="line">Studio pickup <span>Free</span></div>
      <div class="line">Nairobi delivery <span>KSh 300</span></div>
      <small>Choose delivery or pickup at checkout.</small>
      {#if !s.available}Some sizes no longer have enough stock. Remove items to
        continue.{/if}
      <Button disabled={!s.available} href="/checkout">Checkout →</Button>
    </div>
  {:else}<a href="/shop">
      <img src="/look/campaign.webp" alt="Shop Earth Tones" />
    </a>{/if}
</section>
