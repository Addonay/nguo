<script lang="ts">
  import { page } from "$app/state";
  import { PUBLIC_DASHBOARD_URL } from "$app/env/public";
  import { ORDER_STAGES, formatMoney } from "@nguo/domain";
  import { Alert, Badge, Button, Card, Field, Input } from "@nguo/ui";
  import { useStore } from "#lib/state/index.ts";
  import { signInForm, signOutForm, signUpForm } from "#lib/store.remote.ts";

  const store = useStore();
  let mode = $derived(
    page.url.searchParams.get("mode") === "signup" ? "signup" : "signin",
  );
  const activeForm = $derived(mode === "signin" ? signInForm : signUpForm);
  const stageVariant = (stage: number) =>
    (["stage0", "stage1", "stage2", "stage3"] as const)[stage] ?? "secondary";
</script>

<section class="pad narrow stack">
  {#if store.auth.user}
    <div class="line">
      <div>
        <h2>{store.auth.user.name}</h2>
        <small class="text-muted-foreground">{store.auth.user.email}</small>
      </div>
      <div class="filters">
        {#if store.auth.user.isStudio}
          <Button variant="outline" href={PUBLIC_DASHBOARD_URL}>
            Open Studio ↗
          </Button>
        {/if}
        <form {...signOutForm}>
          <Button type="submit" variant="outline" disabled={signOutForm.pending > 0}>
            Sign out
          </Button>
        </form>
      </div>
    </div>

    <div class="grid grid-cols-3 gap-4 max-sm:grid-cols-1">
      <a href="/shop?saved">
        <Card.Root class="bg-sand border-0 shadow-none hover:bg-[#eceae3] transition-colors">
          <Card.Header>
            <Card.Title class="text-sm font-semibold">Saved pieces</Card.Title>
            <Card.Description>{store.cart.savedCount} saved</Card.Description>
          </Card.Header>
        </Card.Root>
      </a>
      <a href="/bag">
        <Card.Root class="bg-sand border-0 shadow-none hover:bg-[#eceae3] transition-colors">
          <Card.Header>
            <Card.Title class="text-sm font-semibold">Shopping bag</Card.Title>
            <Card.Description>{store.cart.count} in bag</Card.Description>
          </Card.Header>
        </Card.Root>
      </a>
      <a href="/orders">
        <Card.Root class="bg-sand border-0 shadow-none hover:bg-[#eceae3] transition-colors">
          <Card.Header>
            <Card.Title class="text-sm font-semibold">Order history</Card.Title>
            <Card.Description>{store.cart.history.length} orders</Card.Description>
          </Card.Header>
        </Card.Root>
      </a>
    </div>

    {#if store.cart.history.length}
      <div class="stack">
        <h3>Recent orders</h3>
        {#each store.cart.history.slice(0, 5) as o (o.number)}
          <Card.Root class="bg-sand border-0 shadow-none">
            <Card.Header class="flex flex-row items-center justify-between">
              <Card.Title class="text-base font-semibold">
                Order #{o.number}
              </Card.Title>
              <Badge variant={stageVariant(o.stage)}>
                {ORDER_STAGES[o.stage]}
              </Badge>
            </Card.Header>
            <Card.Content class="flex flex-col gap-2 text-sm">
              <p>{o.items}</p>
              <div class="line">
                <small class="text-muted-foreground">{o.delivery}</small>
                <strong>{formatMoney(o.total)}</strong>
              </div>
            </Card.Content>
          </Card.Root>
        {/each}
      </div>
    {/if}
  {:else}
    <div class="auth-grid">
      <Card.Root class="p-2">
        <Card.Header class="gap-4">
          <div class="flex gap-2">
            <Button
              variant={mode === "signin" ? "default" : "pill"}
              size="sm"
              href="/account"
            >
              Sign in
            </Button>
            <Button
              variant={mode === "signup" ? "default" : "pill"}
              size="sm"
              href="/account?mode=signup"
            >
              Create account
            </Button>
          </div>
          <div>
            <Card.Title class="text-3xl font-medium tracking-tight">
              {mode === "signin" ? "Welcome back" : "Create your account"}
            </Card.Title>
            <Card.Description class="mt-2">
              Sign in with email and password to sync your orders across visits.
              Guest checkout is always available too.
            </Card.Description>
          </div>
        </Card.Header>

        <Card.Content>
          {#if mode === "signin"}
            <form {...signInForm} class="stack">
              {#if signInForm.fields.allIssues()?.length}
                <Alert.Root variant="destructive">
                  <Alert.Description>
                    {signInForm.fields.allIssues()?.[0]?.message}
                  </Alert.Description>
                </Alert.Root>
              {/if}

              <Field.FieldGroup>
                <Field.Field>
                  <Field.FieldLabel for="signin-email">Email</Field.FieldLabel>
                  <Input
                    {...signInForm.fields.email.as("email")}
                    id="signin-email"
                    size="lg"
                    required
                    placeholder="you@example.com"
                    autocomplete="email"
                  />
                  {#each signInForm.fields.email.issues() ?? [] as err}
                    <Field.FieldError>{err.message}</Field.FieldError>
                  {/each}
                </Field.Field>

                <Field.Field>
                  <Field.FieldLabel for="signin-password">
                    Password
                  </Field.FieldLabel>
                  <Input
                    {...signInForm.fields.password.as("password")}
                    id="signin-password"
                    size="lg"
                    required
                    minlength={8}
                    placeholder="At least 8 characters"
                    autocomplete="current-password"
                  />
                  {#each signInForm.fields.password.issues() ?? [] as err}
                    <Field.FieldError>{err.message}</Field.FieldError>
                  {/each}
                </Field.Field>
              </Field.FieldGroup>

              <Button type="submit" size="lg" disabled={activeForm.pending > 0}>
                {activeForm.pending > 0 ? "Please wait…" : "Sign in"}
              </Button>
            </form>
          {:else}
            <form {...signUpForm} class="stack">
              {#if signUpForm.fields.allIssues()?.length}
                <Alert.Root variant="destructive">
                  <Alert.Description>
                    {signUpForm.fields.allIssues()?.[0]?.message}
                  </Alert.Description>
                </Alert.Root>
              {/if}

              <Field.FieldGroup>
                <Field.Field>
                  <Field.FieldLabel for="signup-name">Full name</Field.FieldLabel>
                  <Input
                    {...signUpForm.fields.name.as("text")}
                    id="signup-name"
                    size="lg"
                    required
                    placeholder="Amina M."
                    autocomplete="name"
                  />
                  {#each signUpForm.fields.name.issues() ?? [] as err}
                    <Field.FieldError>{err.message}</Field.FieldError>
                  {/each}
                </Field.Field>

                <Field.Field>
                  <Field.FieldLabel for="signup-email">Email</Field.FieldLabel>
                  <Input
                    {...signUpForm.fields.email.as("email")}
                    id="signup-email"
                    size="lg"
                    required
                    placeholder="you@example.com"
                    autocomplete="email"
                  />
                  {#each signUpForm.fields.email.issues() ?? [] as err}
                    <Field.FieldError>{err.message}</Field.FieldError>
                  {/each}
                </Field.Field>

                <Field.Field>
                  <Field.FieldLabel for="signup-password">
                    Password
                  </Field.FieldLabel>
                  <Input
                    {...signUpForm.fields.password.as("password")}
                    id="signup-password"
                    size="lg"
                    required
                    minlength={8}
                    placeholder="At least 8 characters"
                    autocomplete="new-password"
                  />
                  {#each signUpForm.fields.password.issues() ?? [] as err}
                    <Field.FieldError>{err.message}</Field.FieldError>
                  {/each}
                </Field.Field>
              </Field.FieldGroup>

              <Button type="submit" size="lg" disabled={activeForm.pending > 0}>
                {activeForm.pending > 0 ? "Please wait…" : "Create account"}
              </Button>
            </form>
          {/if}
        </Card.Content>
      </Card.Root>

      <Card.Root class="bg-sand border-0 shadow-none p-2">
        <Card.Header>
          <Card.Title class="text-2xl font-medium">
            Shopping without an account
          </Card.Title>
          <Card.Description class="pt-2 leading-relaxed">
            You can browse, save pieces, and complete demo orders as a guest.
            Signing in keeps your orders tied to your Better Auth account on
            Convex.
          </Card.Description>
        </Card.Header>
        <Card.Footer class="flex flex-wrap gap-2">
          <Button variant="outline" href="/orders">Track session orders</Button>
          <Button variant="outline" href="/shop">Continue shopping</Button>
        </Card.Footer>
      </Card.Root>
    </div>
  {/if}
</section>

<style>
  .auth-grid {
    display: grid;
    grid-template-columns: 1.15fr 0.85fr;
    gap: 32px;
    align-items: start;
  }
  @media (max-width: 780px) {
    .auth-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
