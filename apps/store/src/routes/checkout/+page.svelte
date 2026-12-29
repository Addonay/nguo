<script lang="ts">
  import { DELIVERY_FEE, formatMoney } from "@nguo/domain";
  import {
    Alert,
    Button,
    Card,
    Field,
    Input,
    NativeSelect,
    NativeSelectOption,
    Separator,
  } from "@nguo/ui";
  import { useStore } from "#lib/state/index.ts";
  import { checkoutForm } from "#lib/store.remote.ts";

  const store = useStore();
  let pickup = $derived(checkoutForm.fields.delivery.value() === "pickup");
  let total = $derived(store.cart.deliveryTotal(pickup));

  $effect(() => {
    if (
      store.auth.user?.name &&
      !checkoutForm.fields.name.dirty() &&
      !checkoutForm.fields.name.value()
    ) {
      checkoutForm.fields.name.set(store.auth.user.name);
    }
  });
</script>

<section class="pad purchase">
  {#if store.cart.count}
    <form {...checkoutForm} class="checkout-form stack">
      <div>
        <h2>Checkout</h2>
        <p class="text-sm text-muted-foreground mt-2">
          Progressively enhanced checkout powered by Effect v4 &amp; Convex.
          Demo only — use sample details.
        </p>
      </div>

      {#if checkoutForm.fields.allIssues()?.length}
        <Alert.Root variant="destructive">
          <Alert.Description>
            {checkoutForm.fields.allIssues()?.[0]?.message}
          </Alert.Description>
        </Alert.Root>
      {/if}

      <Field.FieldGroup>
        <Field.Field
          data-invalid={Boolean(checkoutForm.fields.name.issues()?.length) || undefined}
        >
          <Field.FieldLabel for="checkout-name">Full name</Field.FieldLabel>
          <Input
            {...checkoutForm.fields.name.as("text")}
            id="checkout-name"
            size="lg"
            required
            placeholder="Full name"
            autocomplete="name"
          />
          {#each checkoutForm.fields.name.issues() ?? [] as err}
            <Field.FieldError>{err.message}</Field.FieldError>
          {/each}
        </Field.Field>

        <Field.Field
          data-invalid={Boolean(checkoutForm.fields.phone.issues()?.length) || undefined}
        >
          <Field.FieldLabel for="checkout-phone">Phone</Field.FieldLabel>
          <Input
            {...checkoutForm.fields.phone.as("tel")}
            id="checkout-phone"
            size="lg"
            required
            placeholder="0712345678"
            autocomplete="tel"
          />
          {#each checkoutForm.fields.phone.issues() ?? [] as err}
            <Field.FieldError>{err.message}</Field.FieldError>
          {/each}
        </Field.Field>

        <Field.Field>
          <Field.FieldLabel for="checkout-delivery">
            Delivery method
          </Field.FieldLabel>
          <NativeSelect
            {...checkoutForm.fields.delivery.as("select")}
            id="checkout-delivery"
            size="lg"
            class="w-full"
          >
            <NativeSelectOption value="delivery">
              Nairobi delivery (+{formatMoney(DELIVERY_FEE)})
            </NativeSelectOption>
            <NativeSelectOption value="pickup">
              Studio pickup (Free)
            </NativeSelectOption>
          </NativeSelect>
        </Field.Field>

        {#if !pickup}
          <Field.Field
            data-invalid={Boolean(checkoutForm.fields.address.issues()?.length) || undefined}
          >
            <Field.FieldLabel for="checkout-address">
              Delivery address
            </Field.FieldLabel>
            <Input
              {...checkoutForm.fields.address.as("text")}
              id="checkout-address"
              size="lg"
              required
              placeholder="Westlands, Nairobi"
              autocomplete="street-address"
            />
            {#each checkoutForm.fields.address.issues() ?? [] as err}
              <Field.FieldError>{err.message}</Field.FieldError>
            {/each}
          </Field.Field>
        {/if}
      </Field.FieldGroup>

      <Button
        type="submit"
        size="lg"
        disabled={checkoutForm.pending > 0 || !store.cart.available}
      >
        {checkoutForm.pending > 0 ? "Saving…" : "Place demo order"}
      </Button>
    </form>

    <Card.Root class="bg-sand border-0 shadow-none p-2">
      <Card.Header class="flex flex-row items-center justify-between">
        <Card.Title class="text-2xl font-medium">Order summary</Card.Title>
        <Button variant="link" size="sm" href="/bag">Edit bag</Button>
      </Card.Header>
      <Card.Content class="flex flex-col gap-4">
        {#each store.cart.bag as l}
          {@const p = store.catalog.product(l.productId)}
          {#if p}
            <div class="receipt">
              <img src={p.image} alt="" />
              <div>
                <p class="font-medium">{p.name}</p>
                <small class="text-muted-foreground">{p.color} / {l.size}</small>
              </div>
              <span>{formatMoney(p.price)}</span>
            </div>
          {/if}
        {/each}
        <Separator />
        <div class="line text-sm">
          <span>Subtotal</span>
          <span>{formatMoney(store.cart.subtotal)}</span>
        </div>
        <div class="line text-sm">
          <span>{pickup ? "Studio pickup" : "Nairobi delivery"}</span>
          <span>{pickup ? "Free" : formatMoney(DELIVERY_FEE)}</span>
        </div>
        <div class="line total">
          <strong>Total</strong>
          <h3>{formatMoney(total)}</h3>
        </div>
      </Card.Content>
    </Card.Root>
  {:else}
    <div class="stack">
      <h2>Checkout</h2>
      <p class="text-muted-foreground">Your bag is currently empty.</p>
      <div><Button href="/shop">Shop all →</Button></div>
    </div>
  {/if}
</section>
