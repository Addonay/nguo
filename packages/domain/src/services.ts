import { Context, Effect } from "effect";
import type {
  AuthGatewayError,
  StoreGatewayError,
} from "./errors.js";
import type { Line } from "./index.js";

export interface CheckoutCommand {
  readonly session: string;
  readonly name: string;
  readonly phone: string;
  readonly address: string;
  readonly pickup: boolean;
}

export interface BagChangeCommand {
  readonly session: string;
  readonly action: "add" | "remove" | "clear" | "save";
  readonly productId: number;
  readonly size: string;
}

export interface StockAdjustCommand {
  readonly line: Line;
  readonly expected: number;
  readonly quantity: number;
}

export interface StageUpdateCommand {
  readonly orderId: string;
  readonly stage: number;
}

export class StoreGateway extends Context.Service<
  StoreGateway,
  {
    readonly checkout: (
      cmd: CheckoutCommand,
    ) => Effect.Effect<number, StoreGatewayError>;
    readonly changeBag: (
      cmd: BagChangeCommand,
    ) => Effect.Effect<void, StoreGatewayError>;
    readonly adjustStock: (
      cmd: StockAdjustCommand,
    ) => Effect.Effect<void, StoreGatewayError>;
    readonly updateStage: (
      cmd: StageUpdateCommand,
    ) => Effect.Effect<void, StoreGatewayError>;
    readonly redeemInvite: (
      code: string,
    ) => Effect.Effect<boolean, StoreGatewayError>;
  }
>()("@nguo/domain/StoreGateway") {}

export interface AuthSessionResult {
  readonly user: {
    readonly id: string;
    readonly email: string;
    readonly name: string;
  };
  readonly setCookies: readonly string[];
}

export class AuthGateway extends Context.Service<
  AuthGateway,
  {
    readonly signInEmail: (input: {
      readonly email: string;
      readonly password: string;
    }) => Effect.Effect<AuthSessionResult, AuthGatewayError>;
    readonly signUpEmail: (input: {
      readonly name: string;
      readonly email: string;
      readonly password: string;
    }) => Effect.Effect<AuthSessionResult, AuthGatewayError>;
    readonly signOut: () => Effect.Effect<readonly string[], AuthGatewayError>;
  }
>()("@nguo/domain/AuthGateway") {}
