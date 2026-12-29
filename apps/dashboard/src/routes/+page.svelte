<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import Package from "@lucide/svelte/icons/package";
  import Truck from "@lucide/svelte/icons/truck";
  import ShoppingBag from "@lucide/svelte/icons/shopping-bag";
  import Layers from "@lucide/svelte/icons/layers";
  import Lock from "@lucide/svelte/icons/lock";
  import { ORDER_STAGES, SIZES, formatMoney } from "@nguo/domain";
  import {
    Alert,
    Badge,
    Button,
    Card,
    Empty,
    Field,
    Input,
    NativeSelect,
    NativeSelectOption,
  } from "@nguo/ui";
  import { useStudio } from "#lib/state/index.ts";
  import {
    adjustStockForm,
    redeemInviteForm,
    signInStudioForm,
    signOutStudioForm,
    signUpOperatorForm,
    updateStageForm,
  } from "#lib/studio.remote.ts";

  const studio = useStudio();
  let params = $derived(page.url.searchParams);
  let stock = $derived(params.has("inventory"));
  let low = $derived(params.has("low"));
  let stageFilter = $derived(
    params.has("stage") ? Number(params.get("stage")) : -1,
  );
  let query = $derived(params.get("q") ?? "");

  let stats = $derived([
    {
      label: "Order value",
      value: formatMoney(studio.data.totalOrderValue),
      icon: ShoppingBag,
      primary: true,
    },
    {
      label: "Awaiting packing",
      value: studio.data.awaitingPacking,
      icon: Package,
      primary: false,
    },
    {
      label: "With rider",
      value: studio.data.withRider,
      icon: Truck,
      primary: false,
    },
    {
      label: "Pieces in stock",
      value: studio.data.totalStockUnits,
      icon: Layers,
      primary: false,
    },
  ]);

  let filteredOrders = $derived(
    studio.data.orders.filter(
      (o) =>
        (stageFilter < 0 || o.stage === stageFilter) &&
        (`#${o.number} ${o.name} ${o.items}`)
          .toLowerCase()
          .includes(query.toLowerCase().trim()),
    ),
  );

  function updateUrl(next: Record<string, string>) {
    const url = new URL(page.url.href);
    for (const [k, v] of Object.entries(next)) {
      if (v) url.searchParams.set(k, v);
      else url.searchParams.delete(k);
    }
    void goto(url.pathname + url.search, {
      replace: true,
      reset: false,
    });
  }

  function stageSelectVariant(stage: number) {
    return (["stage0", "stage1", "stage2", "stage3"] as const)[stage] ?? "stage0";
  }
</script>

<div class="workspace">
  {#if !studio.authLoaded}
    <section class="auth-shell">
      <Card.Root class="p-6">
        <Card.Content>Connecting to local Convex…</Card.Content>
      </Card.Root>
    </section>
  {:else if !studio.user}
    <section class="auth-shell">
      <Card.Root class="p-2 shadow-sm">
        <Card.Header class="gap-4">
          <Badge variant="olive">
            <Lock data-icon="inline-start" /> Studio access
          </Badge>
          <div>
            <Card.Title class="text-3xl font-medium tracking-tight">
              {studio.ui.authMode === "signin"
                ? "Sign in to Nguo Studio"
                : "Create operator account"}
            </Card.Title>
            <Card.Description class="mt-2">
              {studio.ui.authMode === "signin"
                ? "Sign in with your studio account to manage orders and stock."
                : "You need an invite code from the studio to create an operator account."}
            </Card.Description>
          </div>
          <div class="mode-tabs">
            <Button
              variant={studio.ui.authMode === "signin" ? "outline" : "ghost"}
              size="sm"
              class="w-full"
              aria-pressed={false}
              onclick={() => (studio.ui.authMode = "signin")}
            >
              Sign in
            </Button>
            <Button
              variant={studio.ui.authMode === "signup" ? "outline" : "ghost"}
              size="sm"
              class="w-full"
              aria-pressed={false}
              onclick={() => (studio.ui.authMode = "signup")}
            >
              Create operator
            </Button>
          </div>
        </Card.Header>

        <Card.Content class="flex flex-col gap-5">
          {#if studio.ui.authMode === "signin"}
            <form {...signInStudioForm} class="stack">
              {#if signInStudioForm.fields.allIssues()?.length}
                <Alert.Root variant="destructive">
                  <Alert.Description>
                    {signInStudioForm.fields.allIssues()?.[0]?.message}
                  </Alert.Description>
                </Alert.Root>
              {/if}

              <Field.FieldGroup>
                <Field.Field>
                  <Field.FieldLabel for="studio-email">Email</Field.FieldLabel>
                  <Input
                    {...signInStudioForm.fields.email.as("email")}
                    id="studio-email"
                    required
                    placeholder="studio@nguo.ke"
                    autocomplete="email"
                  />
                  {#each signInStudioForm.fields.email.issues() ?? [] as err}
                    <Field.FieldError>{err.message}</Field.FieldError>
                  {/each}
                </Field.Field>

                <Field.Field>
                  <Field.FieldLabel for="studio-password">
                    Password
                  </Field.FieldLabel>
                  <Input
                    {...signInStudioForm.fields.password.as("password")}
                    id="studio-password"
                    required
                    minlength={8}
                    placeholder="••••••••"
                    autocomplete="current-password"
                  />
                  {#each signInStudioForm.fields.password.issues() ?? [] as err}
                    <Field.FieldError>{err.message}</Field.FieldError>
                  {/each}
                </Field.Field>
              </Field.FieldGroup>

              <div class="flex flex-wrap gap-2.5">
                <Button type="submit" disabled={signInStudioForm.pending > 0}>
                  {signInStudioForm.pending > 0 ? "Signing in…" : "Sign in"}
                </Button>
                {#if import.meta.env.DEV}
                  <Button
                    type="button"
                    variant="outline"
                    onclick={() => {
                      studio.ui.authMode = "signin";
                      signInStudioForm.fields.email.set("studio@nguo.ke");
                      signInStudioForm.fields.password.set("nguo-studio-2026");
                    }}
                  >
                    Fill demo operator
                  </Button>
                {/if}
              </div>
            </form>
          {:else}
            <form {...signUpOperatorForm} class="stack">
              {#if signUpOperatorForm.fields.allIssues()?.length}
                <Alert.Root variant="destructive">
                  <Alert.Description>
                    {signUpOperatorForm.fields.allIssues()?.[0]?.message}
                  </Alert.Description>
                </Alert.Root>
              {/if}

              <Field.FieldGroup>
                <Field.Field>
                  <Field.FieldLabel for="op-name">Full name</Field.FieldLabel>
                  <Input
                    {...signUpOperatorForm.fields.name.as("text")}
                    id="op-name"
                    required
                    placeholder="Studio Operator"
                    autocomplete="name"
                  />
                </Field.Field>

                <Field.Field>
                  <Field.FieldLabel for="op-email">Email</Field.FieldLabel>
                  <Input
                    {...signUpOperatorForm.fields.email.as("email")}
                    id="op-email"
                    required
                    placeholder="you@nguo.ke"
                    autocomplete="email"
                  />
                </Field.Field>

                <Field.Field>
                  <Field.FieldLabel for="op-password">Password</Field.FieldLabel>
                  <Input
                    {...signUpOperatorForm.fields.password.as("password")}
                    id="op-password"
                    required
                    minlength={8}
                    placeholder="At least 8 characters"
                    autocomplete="new-password"
                  />
                </Field.Field>

                <Field.Field>
                  <Field.FieldLabel for="op-invite">
                    Studio invite code
                  </Field.FieldLabel>
                  <Input
                    {...signUpOperatorForm.fields.inviteCode.as("text", import.meta.env.DEV ? "NGUO-STUDIO" : "")}
                    id="op-invite"
                    required
                  />
                </Field.Field>
              </Field.FieldGroup>

              <Button type="submit" disabled={signUpOperatorForm.pending > 0}>
                {signUpOperatorForm.pending > 0
                  ? "Creating…"
                  : "Create & enter studio"}
              </Button>
            </form>
          {/if}

          {#if import.meta.env.DEV}
            <div class="demo-hint">
              <strong>Local demo operator:</strong> <code>studio@nguo.ke</code> /
              <code>nguo-studio-2026</code>
            </div>
          {/if}
        </Card.Content>
      </Card.Root>
    </section>
  {:else if !studio.user.isStudio}
    <section class="auth-shell">
      <Card.Root class="p-2 shadow-sm">
        <Card.Header>
          <Card.Title class="text-2xl font-medium">
            Studio invite required
          </Card.Title>
          <Card.Description>
            Signed in as <strong>{studio.user.email}</strong>. Enter the studio
            invite code to unlock operator controls, or sign out to switch
            accounts.
          </Card.Description>
        </Card.Header>
        <Card.Content class="flex flex-col gap-4">
          <form {...redeemInviteForm} class="stack">
            {#if redeemInviteForm.fields.allIssues()?.length}
              <Alert.Root variant="destructive">
                <Alert.Description>
                  {redeemInviteForm.fields.allIssues()?.[0]?.message}
                </Alert.Description>
              </Alert.Root>
            {/if}
            <Field.Field>
              <Field.FieldLabel for="redeem-code">
                Studio invite code
              </Field.FieldLabel>
              <Input
                {...redeemInviteForm.fields.inviteCode.as("text", import.meta.env.DEV ? "NGUO-STUDIO" : "")}
                id="redeem-code"
                required
              />
            </Field.Field>
            <div class="flex flex-wrap gap-2">
              <Button type="submit" disabled={redeemInviteForm.pending > 0}>
                {redeemInviteForm.pending > 0 ? "Verifying…" : "Unlock Studio"}
              </Button>
            </div>
          </form>
          <form {...signOutStudioForm}>
            <Button type="submit" variant="outline">Sign out</Button>
          </form>
        </Card.Content>
      </Card.Root>
    </section>
  {:else}
    <section class="stack">
      <div class="line">
        <div>
          <h2 class="text-3xl mb-1.5">Studio overview</h2>
          <small class="text-muted-foreground">
            Nairobi　 /　 {studio.connection.ready
              ? "Live"
              : "Connecting…"}
          </small>
        </div>
        <Button href={stock ? "/" : "/?inventory"}>
          {stock ? "Orders" : "Inventory"} ↗
        </Button>
      </div>

      <div class="stats">
        {#each stats as stat}
          <Card.Root
            class={stat.primary
              ? "bg-olive text-olive-foreground border-0 shadow-sm"
              : "bg-card border shadow-xs"}
          >
            <Card.Header class="pb-1">
              <Card.Description
                class={stat.primary
                  ? "text-olive-foreground/80 flex items-center gap-2.5"
                  : "flex items-center gap-2.5"}
              >
                <stat.icon class="size-4" />
                {stat.label}
              </Card.Description>
            </Card.Header>
            <Card.Content>
              <h3 class="text-3xl font-medium tracking-tight tabular-nums">
                {stat.value}
              </h3>
            </Card.Content>
          </Card.Root>
        {/each}
      </div>

      <Card.Root class="overflow-hidden border shadow-xs py-0 gap-0">
        <div class="line sheethead">
          <h3 class="text-xl font-medium">{stock ? "Inventory" : "Orders"}</h3>
          {#if stock}
            <Button
              variant="pill"
              size="sm"
              aria-pressed={low}
              onclick={() => updateUrl({ low: low ? "" : "1" })}
            >
              {low ? "Show all" : "Low stock"} ({studio.data.flaggedProducts.length})
            </Button>
          {:else}
            <form method="GET" action="/" class="flex items-center gap-2">
              {#if stageFilter >= 0}
                <input type="hidden" name="stage" value={String(stageFilter)} />
              {/if}
              <Input
                type="search"
                name="q"
                value={query}
                class="w-64 max-sm:w-full"
                placeholder="Find order, customer or piece"
                aria-label="Search orders"
                oninput={(e) => updateUrl({ q: e.currentTarget.value })}
              />
            </form>
          {/if}
        </div>

        {#if stock}
          <div class="inventory rowhead">
            <span>Piece</span>
            {#each SIZES as size}<span>{size}</span>{/each}
            <span>Total</span>
          </div>
          {#each low ? studio.data.flaggedProducts : studio.data.products as p (p.productId)}
            <div class="inventory">
              <div class="product">
                <img alt="" src={p.flatImage} />
                <strong>{p.name}</strong>
              </div>
              {#each p.sizes as size}
                {@const currentStock = studio.data.count({
                  productId: p.productId,
                  size,
                })}
                {@const adjForm = adjustStockForm.for(`${p.productId}-${size}`)}
                <form
                  {...adjForm.enhance(async ({ submit }) => {
                    await submit();
                  })}
                  class={size === "One size" ? "one-size" : "variant-cell"}
                >
                  <input {...adjForm.fields.productId.as("hidden", String(p.productId))} />
                  <input {...adjForm.fields.size.as("hidden", size)} />
                  <input {...adjForm.fields.expected.as("hidden", String(currentStock))} />
                  <span class="size-label">{size}</span>
                  <Input
                    {...adjForm.fields.quantity.as("text", String(currentStock))}
                    aria-label={p.name + " " + size}
                    type="number"
                    min={0}
                    size="sm"
                    tone={currentStock < 3 ? "warning" : "default"}
                    class="w-[74px] max-md:w-full tabular-nums"
                    onchange={(e) => e.currentTarget.form?.requestSubmit()}
                  />
                </form>
              {/each}
              <b class="tabular-nums">{studio.data.unitsForProduct(p)}</b>
            </div>
          {:else}
            <p class="p-6 text-muted-foreground">
              All sizes have at least three units in stock.
            </p>
          {/each}
        {:else}
          <div class="stages">
            {#each ["All orders", ...ORDER_STAGES] as label, i}
              {@const stageIndex = i - 1}
              {@const isCurrent = stageFilter === stageIndex}
              <Button
                variant="bare"
                size="none"
                class={isCurrent
                  ? "stage-tab current"
                  : "stage-tab"}
                onclick={() =>
                  updateUrl({ stage: stageIndex < 0 ? "" : String(stageIndex) })}
              >
                {label}
                <Badge variant="secondary" class="px-1.5 h-5 text-[11px]">
                  {i
                    ? studio.data.orders.filter((o) => o.stage === stageIndex)
                        .length
                    : studio.data.orders.length}
                </Badge>
              </Button>
            {/each}
          </div>

          <div class="order rowhead">
            <span>Order</span>
            <span>Customer</span>
            <span>Pieces</span>
            <span>Delivery</span>
            <span>Total</span>
            <span>Status</span>
          </div>

          {#each filteredOrders as o (o._id)}
            {@const piece = studio.data.products.find((p) =>
              o.items.startsWith(p.name),
            )}
            {@const stageForm = updateStageForm.for(o._id)}
            <div class="order">
              <small class="text-muted-foreground tabular-nums">#{o.number}</small>
              <strong>{o.name}</strong>
              <div class="product">
                {#if piece}<img src={piece.flatImage} alt="" />{/if}
                <span>{o.items}</span>
              </div>
              <span>
                {o.delivery}
                {#if o.phone}
                  <br />
                  <small class="text-muted-foreground">
                    {o.phone}{#if o.address}<br />{o.address}{/if}
                  </small>
                {/if}
              </span>
              <strong class="tabular-nums">{formatMoney(o.total)}</strong>
              <form
                {...stageForm.enhance(async ({ submit }) => {
                  await submit();
                })}
                class="status-cell"
              >
                <input {...stageForm.fields.orderId.as("hidden", o._id)} />
                <NativeSelect
                  {...stageForm.fields.stage.as("select", String(o.stage))}
                  size="sm"
                  variant={stageSelectVariant(o.stage)}
                  aria-label={"Status for " + o.name}
                  onchange={(e) => e.currentTarget.form?.requestSubmit()}
                >
                  {#each ORDER_STAGES as label, i}
                    <NativeSelectOption value={String(i)}>
                      {label}
                    </NativeSelectOption>
                  {/each}
                </NativeSelect>
              </form>
            </div>
          {:else}
            <Empty.Root class="border-0 py-12">
              <Empty.Header>
                <Empty.Title>No orders match this view</Empty.Title>
                <Empty.Description>
                  Try clearing your search or choosing another stage.
                </Empty.Description>
              </Empty.Header>
            </Empty.Root>
          {/each}
        {/if}
      </Card.Root>
    </section>
  {/if}
</div>

<style>
  .auth-shell {
    max-width: 480px;
    margin: 40px auto;
  }
  .mode-tabs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    padding: 4px;
    border-radius: 10px;
    background: #f4f4ef;
  }
  .demo-hint {
    font-size: 12px;
    color: #5b5b52;
    background: #f6f6f2;
    border-radius: 8px;
    padding: 10px 12px;
  }
  .demo-hint code {
    font-family: ui-monospace, SFMono-Regular, monospace;
    background: white;
    padding: 1px 5px;
    border-radius: 4px;
    border: 1px solid #e6e6e1;
  }
  .workspace {
    background: #f6f6f3;
    min-height: calc(100dvh - 76px);
    padding: 42px var(--edge);
    font-size: 13px;
    font-variant-numeric: tabular-nums;
  }
  section {
    max-width: 1400px;
    margin: auto;
    gap: 28px;
  }
  .stats {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }
  .sheethead {
    padding: 20px 26px;
  }
  .product,
  .stages {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .stages {
    padding: 0 26px;
    gap: 24px;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .stages::-webkit-scrollbar {
    display: none;
  }
  .stages :global(.stage-tab) {
    white-space: nowrap;
    color: #73746a;
    border-bottom: 2px solid transparent;
    padding: 12px 0;
    border-radius: 0;
    font-weight: 500;
  }
  .stages :global(.stage-tab.current) {
    border-color: var(--olive);
    color: #21241b;
    font-weight: 600;
  }
  .order,
  .inventory {
    display: grid;
    grid-template-columns: 0.6fr 1.15fr 2fr 1fr 1fr 140px;
    gap: 18px;
    align-items: center;
    padding: 12px 26px;
    border-top: 1px solid #ededeb;
    overflow-wrap: anywhere;
  }
  .inventory {
    grid-template-columns: 3fr repeat(6, 1fr);
  }
  .rowhead {
    background: #fafaf8;
    color: #73746a;
    font-size: 12px;
  }
  img {
    width: 38px;
    height: 46px;
    object-fit: cover;
    border-radius: 5px;
  }
  .one-size {
    grid-column: span 5;
    display: flex;
    gap: 12px;
    align-items: center;
  }
  .one-size .size-label {
    display: block;
    font-size: 12px;
    color: var(--muted-foreground);
  }
  .variant-cell .size-label {
    display: none;
  }
  @media (max-width: 900px) {
    .stats {
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }
    .sheethead,
    .stages {
      padding: 14px;
    }
    .stages {
      padding-top: 4px;
      padding-bottom: 10px;
      flex-wrap: wrap;
      gap: 6px 16px;
      overflow: visible;
    }
    .stages :global(.stage-tab) {
      padding: 6px 0;
    }
    .order {
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      padding: 18px;
    }
    .order .product {
      grid-column: 1/-1;
    }
    .order strong:nth-child(2) {
      text-align: right;
    }
    .order .status-cell {
      grid-column: 2;
      justify-self: end;
    }
    .inventory {
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 6px;
      padding: 14px;
    }
    .inventory .product {
      grid-column: 1/5;
    }
    .inventory b {
      grid-row: 1;
      grid-column: 5;
      text-align: right;
    }
    .variant-cell .size-label {
      display: block;
      font-size: 11px;
      color: var(--muted-foreground);
      margin-bottom: 2px;
    }
    .rowhead {
      display: none;
    }
  }
</style>
