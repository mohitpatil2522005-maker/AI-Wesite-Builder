import mongoose, { Schema, type InferSchemaType } from "mongoose";

/** A generated website + its agent trace, owned by a user. */
const websiteSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    prompt: { type: String, required: true },
    name: { type: String, default: "Untitled Site" },
    theme: { type: String, default: "default" },
    status: {
      type: String,
      enum: ["draft", "building", "deployed", "failed"],
      default: "draft",
    },
    spec: { type: Schema.Types.Mixed },
    files: [{ path: String, content: String }],
    html: { type: String, default: "" },
    deployUrl: { type: String, default: "" },
    steps: [{ type: Schema.Types.Mixed }],
    creditsUsed: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export type WebsiteDoc = InferSchemaType<typeof websiteSchema>;

export const WebsiteModel = mongoose.model("Website", websiteSchema);
