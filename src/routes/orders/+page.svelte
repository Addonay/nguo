<script lang="ts">
import {shop,money,stages} from '#lib/shop.svelte.ts'
const s=shop()
</script>
<section class="pad narrow stack">
<h2>Your orders</h2>
{#if !s.ready}Loading orders…
{:else}
{#each s.history as o}
<div class="stack sky"><div class="line"><strong>Order #{o.number}</strong><span>{stages[o.stage]}</span></div>
<p>{o.items}</p><div class="line">{o.delivery}<strong>{money(o.total)}</strong></div></div>
{:else}No orders in this shopping session.{/each}
{/if}
<a href="/shop">Continue shopping ↗</a>
</section>
