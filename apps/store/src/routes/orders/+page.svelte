<script lang="ts">
  import { page } from "$app/state";
  import { ORDER_STAGES, formatMoney } from "@nguo/domain";
  import { Alert, Badge, Button, Card, Empty } from "@nguo/ui";
  import { useStore } from "#lib/state/index.ts";

  const store = useStore();
  let placed = $derived(page.url.searchParams.get("placed"));
  const stageVariant = (stage: number) =>
    (["stage0", "stage1", "stage2", "stage3"] as const)[stage] ?? "secondary";
</script>

<section class="pad narrow stack">
  <div class="line">
    <h2>Your orders</h2>
    {#if store.auth.user}
      <small class="text-muted-foreground">
        Signed in as {store.auth.user.email}
      </small>
    {/if}
  </div>

  {#if placed}
    <Alert.Root class="bg-[#eef0e6] border-[#d8dcc9] text-olive">
      <Alert.Title>Demo order saved</Alert.Title>
      <Alert.Description>
        Order #{placed} · No payment was taken. Status updates live below.
      </Alert.Description>
    </Alert.Root>
  {/if}

  {#each store.cart.history as o (o.number)}
    <Card.Root class="bg-sand border-0 shadow-none">
      <Card.Header class="flex flex-row items-center justify-between gap-4">
        <Card.Title class="text-base font-semibold">Order #{o.number}</Card.Title>
        <Badge variant={stageVariant(o.stage)}>{ORDER_STAGES[o.stage]}</Badge>
      </Card.Header>
      <Card.Content class="flex flex-col gap-3">
        <p class="text-sm">{o.items}</p>
        <div class="line text-sm">
          <small class="text-muted-foreground">{o.delivery}</small>
          <strong>{formatMoney(o.total)}</strong>
        </div>
      </Card.Content>
    </Card.Root>
  {:else}
    <Empty.Root class="bg-sand border-0 rounded-xl py-12">
      <Empty.Header>
        <Empty.Title>No orders yet</Empty.Title>
        <Empty.Description>
          No orders in this shopping session.
        </Empty.Description>
      </Empty.Header>
      <Empty.Content>
        <Button variant="outline" href="/shop">Shop all →</Button>
      </Empty.Content>
    </Empty.Root>
  {/each}

  <a class="text-sm hover:underline" href="/shop">Continue shopping ↗</a>
</section>
