import { Schema } from "effect";

export const TrimmedNonEmpty = Schema.Trim.check(
  Schema.isMinLength(1, { message: "This field is required." }),
);

export const PhoneField = Schema.String.check(
  Schema.isPattern(/^[+0-9 ]{9,16}$/, {
    message: "Enter a valid phone number (9 to 15 digits).",
  }),
);

export const EmailField = Schema.String.check(
  Schema.isPattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, {
    message: "Enter a valid email address.",
  }),
);

export const PasswordField = Schema.String.check(
  Schema.isMinLength(8, { message: "Password must be at least 8 characters." }),
);

export const QuantityField = Schema.Int.check(
  Schema.isBetween(
    { minimum: 0, maximum: 100000 },
    { message: "Quantity must be a whole number between 0 and 100,000." },
  ),
);

export const OrderStageField = Schema.Int.check(
  Schema.isBetween(
    { minimum: 0, maximum: 3 },
    { message: "Select a valid fulfillment stage." },
  ),
);

export const ProductIdField = Schema.Int.check(
  Schema.isBetween(
    { minimum: 1, maximum: 1_000_000 },
    { message: "Invalid product identifier." },
  ),
);

export class CartLineSchema extends Schema.Class<CartLineSchema>(
  "@nguo/domain/CartLineSchema",
)({
  productId: ProductIdField,
  size: Schema.String.check(Schema.isMinLength(1)),
}) {}

export class CheckoutFormSchema extends Schema.Class<CheckoutFormSchema>(
  "@nguo/domain/CheckoutFormSchema",
)({
  name: Schema.String.check(
    Schema.isMinLength(1, { message: "Enter your full name." }),
    Schema.isMaxLength(100, { message: "Name must be under 100 characters." }),
  ),
  phone: PhoneField,
  delivery: Schema.Literals(["delivery", "pickup"]),
  address: Schema.optional(
    Schema.String.check(
      Schema.isMaxLength(300, {
        message: "Address must be under 300 characters.",
      }),
    ),
  ),
}) {}

export class AddToBagFormSchema extends Schema.Class<AddToBagFormSchema>(
  "@nguo/domain/AddToBagFormSchema",
)({
  productId: Schema.NumberFromString.check(
    Schema.isInt(),
    Schema.isBetween({ minimum: 1, maximum: 1_000_000 }),
  ),
  size: Schema.String.check(
    Schema.isMinLength(1, { message: "Select a size." }),
  ),
  redirectTo: Schema.optional(Schema.String),
}) {}

export class BagMutationFormSchema extends Schema.Class<BagMutationFormSchema>(
  "@nguo/domain/BagMutationFormSchema",
)({
  action: Schema.Literals(["add", "remove", "clear", "save"]),
  productId: Schema.NumberFromString.check(
    Schema.isInt(),
    Schema.isBetween({ minimum: 1, maximum: 1_000_000 }),
  ),
  size: Schema.optional(Schema.String),
}) {}

export class SignInFormSchema extends Schema.Class<SignInFormSchema>(
  "@nguo/domain/SignInFormSchema",
)({
  email: EmailField,
  password: PasswordField,
}) {}

export class SignUpFormSchema extends Schema.Class<SignUpFormSchema>(
  "@nguo/domain/SignUpFormSchema",
)({
  name: Schema.String.check(
    Schema.isMinLength(1, { message: "Enter your full name." }),
    Schema.isMaxLength(100),
  ),
  email: EmailField,
  password: PasswordField,
}) {}

export class OperatorSignUpFormSchema extends Schema.Class<OperatorSignUpFormSchema>(
  "@nguo/domain/OperatorSignUpFormSchema",
)({
  name: Schema.String.check(
    Schema.isMinLength(1, { message: "Enter your full name." }),
    Schema.isMaxLength(100),
  ),
  email: EmailField,
  password: PasswordField,
  inviteCode: Schema.String.check(
    Schema.isMinLength(1, { message: "Enter the studio invite code." }),
  ),
}) {}

export class RedeemInviteFormSchema extends Schema.Class<RedeemInviteFormSchema>(
  "@nguo/domain/RedeemInviteFormSchema",
)({
  inviteCode: Schema.String.check(
    Schema.isMinLength(1, { message: "Enter the studio invite code." }),
  ),
}) {}

export class StockAdjustmentFormSchema extends Schema.Class<StockAdjustmentFormSchema>(
  "@nguo/domain/StockAdjustmentFormSchema",
)({
  productId: Schema.NumberFromString.check(Schema.isInt()),
  size: Schema.String.check(Schema.isMinLength(1)),
  expected: Schema.NumberFromString.check(Schema.isInt()),
  quantity: Schema.NumberFromString.check(
    Schema.isInt({ message: "Enter a whole number quantity." }),
    Schema.isBetween(
      { minimum: 0, maximum: 100000 },
      { message: "Quantity must be between 0 and 100,000." },
    ),
  ),
}) {}

export class OrderStageFormSchema extends Schema.Class<OrderStageFormSchema>(
  "@nguo/domain/OrderStageFormSchema",
)({
  orderId: Schema.String.check(Schema.isMinLength(1)),
  stage: Schema.NumberFromString.check(
    Schema.isInt(),
    Schema.isBetween({ minimum: 0, maximum: 3 }),
  ),
}) {}

export const CheckoutStandardSchema =
  Schema.toStandardSchemaV1(CheckoutFormSchema);
export const AddToBagStandardSchema =
  Schema.toStandardSchemaV1(AddToBagFormSchema);
export const BagMutationStandardSchema =
  Schema.toStandardSchemaV1(BagMutationFormSchema);
export const SignInStandardSchema = Schema.toStandardSchemaV1(SignInFormSchema);
export const SignUpStandardSchema = Schema.toStandardSchemaV1(SignUpFormSchema);
export const OperatorSignUpStandardSchema = Schema.toStandardSchemaV1(
  OperatorSignUpFormSchema,
);
export const RedeemInviteStandardSchema = Schema.toStandardSchemaV1(
  RedeemInviteFormSchema,
);
export const StockAdjustmentStandardSchema = Schema.toStandardSchemaV1(
  StockAdjustmentFormSchema,
);
export const OrderStageStandardSchema =
  Schema.toStandardSchemaV1(OrderStageFormSchema);
