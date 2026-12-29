import { invalid, redirect } from "@sveltejs/kit";
import { form, getRequestEvent } from "$app/server";
import { Effect } from "effect";
import {
  OperatorSignUpStandardSchema,
  OrderStageStandardSchema,
  RedeemInviteStandardSchema,
  SignInStandardSchema,
  StockAdjustmentStandardSchema,
  adjustInventory,
  redeemStudioCode,
  signInAccount,
  signOutAccount,
  signUpAccount,
  updateOrderStatus,
} from "@nguo/domain";
import {
  applySetCookies,
  createStudioRequestRuntime,
  fetchJwtFromSetCookies,
} from "./server/runtime.ts";

export const signInStudioForm = form(SignInStandardSchema, async (data) => {
  const event = getRequestEvent();
  const runtime = createStudioRequestRuntime(event);
  try {
    const res = await runtime.runPromise(
      signInAccount(data).pipe(
        Effect.match({
          onFailure: (err) => ({ ok: false as const, message: err.message }),
          onSuccess: (session) => ({
            ok: true as const,
            setCookies: session.setCookies,
          }),
        }),
      ),
    );
    if (!res.ok) invalid(res.message);
    applySetCookies(event, res.setCookies);
  } finally {
    await runtime.dispose();
  }
  redirect(303, "/");
});

export const signUpOperatorForm = form(
  OperatorSignUpStandardSchema,
  async (data) => {
    const event = getRequestEvent();
    const authRuntime = createStudioRequestRuntime(event);
    let setCookies: readonly string[];
    try {
      const res = await authRuntime.runPromise(
        signUpAccount({
          name: data.name,
          email: data.email,
          password: data.password,
        }).pipe(
          Effect.match({
            onFailure: (err) => ({ ok: false as const, message: err.message }),
            onSuccess: (session) => ({
              ok: true as const,
              setCookies: session.setCookies,
            }),
          }),
        ),
      );
      if (!res.ok) invalid(res.message);
      setCookies = res.setCookies;
      applySetCookies(event, setCookies);
    } finally {
      await authRuntime.dispose();
    }

    const token = await fetchJwtFromSetCookies(setCookies);
    const storeRuntime = createStudioRequestRuntime(event, token);
    try {
      const redeemed = await storeRuntime.runPromise(
        redeemStudioCode(data.inviteCode).pipe(
          Effect.match({
            onFailure: (err) => ({ ok: false as const, message: err.message }),
            onSuccess: () => ({ ok: true as const }),
          }),
        ),
      );
      if (!redeemed.ok) invalid(redeemed.message);
    } finally {
      await storeRuntime.dispose();
    }
    redirect(303, "/");
  },
);

export const redeemInviteForm = form(
  RedeemInviteStandardSchema,
  async (data) => {
    const event = getRequestEvent();
    const runtime = createStudioRequestRuntime(event);
    try {
      const res = await runtime.runPromise(
        redeemStudioCode(data.inviteCode).pipe(
          Effect.match({
            onFailure: (err) => ({ ok: false as const, message: err.message }),
            onSuccess: () => ({ ok: true as const }),
          }),
        ),
      );
      if (!res.ok) invalid(res.message);
    } finally {
      await runtime.dispose();
    }
    redirect(303, "/");
  },
);

export const signOutStudioForm = form(async () => {
  const event = getRequestEvent();
  const runtime = createStudioRequestRuntime(event);
  try {
    const res = await runtime.runPromise(
      signOutAccount().pipe(
        Effect.match({
          onFailure: (err) => ({ ok: false as const, message: err.message }),
          onSuccess: (setCookies) => ({ ok: true as const, setCookies }),
        }),
      ),
    );
    if (res.ok) applySetCookies(event, res.setCookies);
  } finally {
    await runtime.dispose();
  }
  redirect(303, "/");
});

export const updateStageForm = form(OrderStageStandardSchema, async (data) => {
  const event = getRequestEvent();
  const runtime = createStudioRequestRuntime(event);
  try {
    const res = await runtime.runPromise(
      updateOrderStatus({ orderId: data.orderId, stage: data.stage }).pipe(
        Effect.match({
          onFailure: (err) => ({ ok: false as const, message: err.message }),
          onSuccess: () => ({ ok: true as const }),
        }),
      ),
    );
    if (!res.ok) invalid(res.message);
  } finally {
    await runtime.dispose();
  }
  return { ok: true as const };
});

export const adjustStockForm = form(
  StockAdjustmentStandardSchema,
  async (data) => {
    const event = getRequestEvent();
    const runtime = createStudioRequestRuntime(event);
    try {
      const res = await runtime.runPromise(
        adjustInventory({
          line: { productId: data.productId, size: data.size },
          expected: data.expected,
          quantity: data.quantity,
        }).pipe(
          Effect.match({
            onFailure: (err) => ({ ok: false as const, message: err.message }),
            onSuccess: () => ({ ok: true as const }),
          }),
        ),
      );
      if (!res.ok) invalid(res.message);
    } finally {
      await runtime.dispose();
    }
    return { ok: true as const };
  },
);
