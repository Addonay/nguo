<script lang="ts">
  import { shop, product, photo, money } from "#lib/shop.svelte.ts";
  import { Button } from "@nguo/ui";
  const s = shop();
  let pickup = $state(false),
    name = $state(""),
    done = $state(false);
  let total = $derived(s.total + (pickup ? 0 : 300));
let phone=$state(""),address=$state(""),busy=$state(false),receipt=$state<number|null>(null)
async function order(e:SubmitEvent){
e.preventDefault()
if(busy)return
busy=true
try{receipt=await s.checkout({name,phone,address,pickup});done=receipt!==null}finally{busy=false}
}
</script>

<section class="pad purchase">
  {#if done}<div class="stack">
      <h2>Demo order saved</h2>
      Order #{receipt} · No payment was taken.<a href="/orders">Track order →</a>
    </div>
  {:else if s.bag.length}
    <form class="stack" onsubmit={order}>
      <h2>Checkout</h2>
      <small>Demo only. Use sample details. No payment or delivery.</small>
      <input
        required
        placeholder="Full name"
        aria-label="Full name"
        bind:value={name}
        pattern=".*\S.*"
      />
      <input
        required
        type="tel" bind:value={phone}
        placeholder="Phone"
        aria-label="Phone"
        pattern={"[+0-9 ]{9,16}"}
      />
      <select aria-label="Delivery method" bind:value={pickup}>
        <option value={false}>Nairobi delivery</option><option value={true}>
          Studio pickup
        </option>
      </select>
      {#if !pickup}<input
          required
          bind:value={address} placeholder="Delivery address"
          aria-label="Delivery address"
        />{/if}
      <Button type="submit" disabled={busy||!s.available}>{busy?"Saving…":"Place demo order"}</Button>
    </form>
    <div class="stack sky">
      <div class="line">
        <h3>Order summary</h3>
        <a class="remove" href="/bag">Edit bag</a>
      </div>
      {#each s.bag as l}<div class="receipt">
          <img src={photo(l.id)} alt="" />
          <div>
            {product(l.id)[1]}<br /><small>{product(l.id)[4]} / {l.size}</small>
          </div>
          <span>{money(product(l.id)[2])}</span>
        </div>{/each}
      <div class="line">Subtotal <span>{money(s.total)}</span></div>
      <div class="line">
        {pickup ? "Studio pickup" : "Nairobi delivery"}<span>
          {pickup ? "Free" : money(300)}
        </span>
      </div>
      <div class="line total">
        <strong>Total</strong>
        <h3>{money(total)}</h3>
      </div>
    </div>
  {:else}<a href="/shop">Shop all →</a>{/if}
</section>
