import { Schema } from "effect";

export class ValidationError extends Schema.TaggedError<ValidationError>()(
  "ValidationError",
  {
    field: Schema.String,
    message: Schema.String,
    fieldErrors: Schema.optional(
      Schema.Record(Schema.String, Schema.Array(Schema.String)),
    ),
  },
) {}

export class StockUnavailableError extends Schema.TaggedError<StockUnavailableError>()(
  "StockUnavailableError",
  {
    productId: Schema.Int,
    itemName: Schema.String,
    size: Schema.String,
    available: Schema.Int,
    message: Schema.String,
  },
) {}

export class StoreGatewayError extends Schema.TaggedError<StoreGatewayError>()(
  "StoreGatewayError",
  {
    operation: Schema.String,
    transient: Schema.Boolean,
    message: Schema.String,
  },
) {}

export class AuthGatewayError extends Schema.TaggedError<AuthGatewayError>()(
  "AuthGatewayError",
  {
    operation: Schema.String,
    status: Schema.optional(Schema.Int),
    message: Schema.String,
  },
) {}

export class UnauthorizedError extends Schema.TaggedError<UnauthorizedError>()(
  "UnauthorizedError",
  {
    message: Schema.String,
  },
) {}

export type DomainError =
  | ValidationError
  | StockUnavailableError
  | StoreGatewayError
  | AuthGatewayError
  | UnauthorizedError;
