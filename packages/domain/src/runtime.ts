import { Effect, Layer, ManagedRuntime, Schedule } from "effect";
import { ValidationError } from "./errors.js";
import {
  AuthGateway,
  StoreGateway,
  type BagChangeCommand,
  type StageUpdateCommand,
  type StockAdjustCommand,
} from "./services.js";

const transientRetry = Schedule.exponential("120 millis");

const shouldRetryStoreError = (err: { readonly transient: boolean }) =>
  err.transient;

export const submitCheckout = Effect.fn("nguo.submitCheckout")(function* (input: {
  readonly session: string;
  readonly name: string;
  readonly phone: string;
  readonly delivery: "delivery" | "pickup";
  readonly address?: string;
}) {
  const name = input.name.trim();
  const phone = input.phone.replace(/\s+/g, "");
  const pickup = input.delivery === "pickup";
  const address = pickup ? "" : (input.address ?? "").trim();

  const fieldErrors: Record<string, string[]> = {};
  if (!name) fieldErrors.name = ["Enter your full name."];
  if (!/^\+?\d{9,15}$/.test(phone)) {
    fieldErrors.phone = ["Enter a valid phone number (9 to 15 digits)."];
  }
  if (!pickup && !address) {
    fieldErrors.address = [
      "Enter a Nairobi delivery address or choose studio pickup.",
    ];
  }

  if (Object.keys(fieldErrors).length > 0) {
    const firstField = Object.keys(fieldErrors)[0];
    return yield* new ValidationError({
      field: firstField,
      message: fieldErrors[firstField][0],
      fieldErrors,
    });
  }

  const gateway = yield* StoreGateway;
  yield* Effect.logInfo("Submitting checkout order").pipe(
    Effect.annotateLogs({ delivery: input.delivery }),
  );

  return yield* gateway
    .checkout({
      session: input.session,
      name,
      phone,
      address,
      pickup,
    })
    .pipe(
      Effect.retry({
        times: 2,
        schedule: transientRetry,
        while: shouldRetryStoreError,
      }),
      Effect.withSpan("StoreGateway.checkout"),
    );
});

export const mutateBag = Effect.fn("nguo.mutateBag")(function* (
  cmd: BagChangeCommand,
) {
  const gateway = yield* StoreGateway;
  return yield* gateway.changeBag(cmd).pipe(
    Effect.retry({
      times: 2,
      schedule: transientRetry,
      while: shouldRetryStoreError,
    }),
    Effect.withSpan("StoreGateway.changeBag", {
      attributes: { action: cmd.action, productId: cmd.productId },
    }),
  );
});

export const adjustInventory = Effect.fn("nguo.adjustInventory")(function* (
  cmd: StockAdjustCommand,
) {
  const gateway = yield* StoreGateway;
  return yield* gateway.adjustStock(cmd).pipe(
    Effect.retry({
      times: 2,
      schedule: transientRetry,
      while: shouldRetryStoreError,
    }),
    Effect.withSpan("StoreGateway.adjustStock", {
      attributes: { productId: cmd.line.productId, size: cmd.line.size },
    }),
  );
});

export const updateOrderStatus = Effect.fn("nguo.updateOrderStatus")(function* (
  cmd: StageUpdateCommand,
) {
  const gateway = yield* StoreGateway;
  return yield* gateway.updateStage(cmd).pipe(
    Effect.retry({
      times: 2,
      schedule: transientRetry,
      while: shouldRetryStoreError,
    }),
    Effect.withSpan("StoreGateway.updateStage", {
      attributes: { stage: cmd.stage },
    }),
  );
});

export const signInAccount = Effect.fn("nguo.signInAccount")(function* (input: {
  readonly email: string;
  readonly password: string;
}) {
  const auth = yield* AuthGateway;
  return yield* auth
    .signInEmail({ email: input.email.trim().toLowerCase(), password: input.password })
    .pipe(Effect.withSpan("AuthGateway.signInEmail"));
});

export const signUpAccount = Effect.fn("nguo.signUpAccount")(function* (input: {
  readonly name: string;
  readonly email: string;
  readonly password: string;
}) {
  const auth = yield* AuthGateway;
  return yield* auth
    .signUpEmail({
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      password: input.password,
    })
    .pipe(Effect.withSpan("AuthGateway.signUpEmail"));
});

export const signOutAccount = Effect.fn("nguo.signOutAccount")(function* () {
  const auth = yield* AuthGateway;
  return yield* auth.signOut().pipe(Effect.withSpan("AuthGateway.signOut"));
});

export const redeemStudioCode = Effect.fn("nguo.redeemStudioCode")(function* (
  inviteCode: string,
) {
  const gateway = yield* StoreGateway;
  return yield* gateway
    .redeemInvite(inviteCode.trim())
    .pipe(Effect.withSpan("StoreGateway.redeemInvite"));
});

export function createDomainRuntime(
  storeLayer: Layer.Layer<StoreGateway>,
  authLayer: Layer.Layer<AuthGateway>,
) {
  return ManagedRuntime.make(Layer.merge(storeLayer, authLayer));
}
