import mongoose, { Schema, type InferSchemaType } from "mongoose";

/** Mongoose schema for application users (created on first login). */
const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true },
    name: { type: String, default: "" },
    avatar: { type: String, default: "" },
    googleId: { type: String, default: "" },
    credits: { type: Number, default: 50 },
    plan: {
      type: String,
      enum: ["free", "pro", "business"],
      default: "free",
    },
    /**
     * Stripe idempotency list: we credit a user only once per successful
     * checkout session id.
     */
    stripeCheckoutSessionIds: { type: [String], default: [] },
  },
  { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof userSchema>;

export const UserModel = mongoose.model("User", userSchema);
