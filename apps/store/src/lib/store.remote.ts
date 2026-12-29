import { invalid, redirect } from "@sveltejs/kit";
import { form, getRequestEvent } from "$app/server";
import { Effect } from "effect";
import {
  AddToBagStandardSchema,
  BagMutationStandardSchema,
  CheckoutStandardSchema,
  SignInStandardSchema,
  SignUpStandardSchema,
  mutateBag,
  signInAccount,
  signOutAccount,
  signUpAccount,
  submitCheckout,
} from "@nguo/domain";
import { applySetCookies, createStoreRequestRuntime } from "./server/runtime.ts";

// "//host", "/\host" and "/<tab>/host" all start with "/" but leave the site.
function isLocalPath(path: string, origin: string) {
  return path.startsWith("/") && URL.parse(path, origin)?.origin === origin;
}

export const addToBagForm = form(AddToBagStandardSchema, async (data) => {
  const event = getRequestEvent();
  const runtime = createStoreRequestRuntime(event);
  try {
    const out = await runtime.runPromise(
      mutateBag({
        session: event.locals.sessionId,
        action: "add",
        productId: data.productId,
        size: data.size,
      }).pipe(
        Effect.match({
          onFailure: (err) => ({ ok: false as const, message: err.message }),
          onSuccess: () => ({ ok: true as const }),
        }),
      ),
    );
    if (!out.ok) {
      invalid(out.message);
    }
  } finally {
    await runtime.dispose();
  }
  if (data.redirectTo && isLocalPath(data.redirectTo, event.url.origin)) {
    redirect(303, data.redirectTo);
  }
  return { ok: true as const, addedProductId: data.productId, size: data.size };
});

export const bagMutationForm = form(BagMutationStandardSchema, async (data) => {
  const event = getRequestEvent();
  const runtime = createStoreRequestRuntime(event);
  try {
    const out = await runtime.runPromise(
      mutateBag({
        session: event.locals.sessionId,
        action: data.action,
        productId: data.productId,
        size: data.size ?? "",
      }).pipe(
        Effect.match({
          onFailure: (err) => ({ ok: false as const, message: err.message }),
          onSuccess: () => ({ ok: true as const }),
        }),
      ),
    );
    if (!out.ok) {
      invalid(out.message);
    }
  } finally {
    await runtime.dispose();
  }
  return { ok: true as const, action: data.action };
});

export const checkoutForm = form(CheckoutStandardSchema, async (data, issue) => {
  const event = getRequestEvent();
  const runtime = createStoreRequestRuntime(event);
  let orderNumber: number;
  try {
    const result = await runtime.runPromise(
      submitCheckout({
        session: event.locals.sessionId,
        name: data.name,
        phone: data.phone,
        delivery: data.delivery,
        address: data.address,
      }).pipe(
        Effect.catchTags({
          ValidationError: (err) =>
            Effect.succeed({
              ok: false as const,
              fieldErrors: err.fieldErrors ?? { [err.field]: [err.message] },
              message: err.message,
            }),
          StoreGatewayError: (err) =>
            Effect.succeed({
              ok: false as const,
              fieldErrors: {} as Record<string, string[]>,
              message: err.message,
            }),
        }),
        Effect.map((res) =>
          typeof res === "number" ? { ok: true as const, orderNumber: res } : res,
        ),
      ),
    );
    if (!result.ok) {
      const issues = [];
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        for (const msg of messages) {
          if (field === "name") issues.push(issue.name(msg));
          else if (field === "phone") issues.push(issue.phone(msg));
          else if (field === "address") issues.push(issue.address(msg));
        }
      }
      if (issues.length > 0) invalid(...issues);
      invalid(result.message);
    }
    orderNumber = result.orderNumber;
  } finally {
    await runtime.dispose();
  }
  redirect(303, `/orders?placed=${orderNumber}`);
});

export const signInForm = form(SignInStandardSchema, async (data) => {
  const event = getRequestEvent();
  const runtime = createStoreRequestRuntime(event);
  try {
    const res = await runtime.runPromise(
      signInAccount(data).pipe(
        Effect.match({
          onFailure: (err) => ({ ok: false as const, message: err.message }),
          onSuccess: (session) => ({ ok: true as const, setCookies: session.setCookies }),
        }),
      ),
    );
    if (!res.ok) invalid(res.message);
    applySetCookies(event, res.setCookies);
  } finally {
    await runtime.dispose();
  }
  redirect(303, "/account");
});

export const signUpForm = form(SignUpStandardSchema, async (data) => {
  const event = getRequestEvent();
  const runtime = createStoreRequestRuntime(event);
  try {
    const res = await runtime.runPromise(
      signUpAccount(data).pipe(
        Effect.match({
          onFailure: (err) => ({ ok: false as const, message: err.message }),
          onSuccess: (session) => ({ ok: true as const, setCookies: session.setCookies }),
        }),
      ),
    );
    if (!res.ok) invalid(res.message);
    applySetCookies(event, res.setCookies);
  } finally {
    await runtime.dispose();
  }
  redirect(303, "/account");
});

export const signOutForm = form(async () => {
  const event = getRequestEvent();
  const runtime = createStoreRequestRuntime(event);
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
  redirect(303, "/account");
});
