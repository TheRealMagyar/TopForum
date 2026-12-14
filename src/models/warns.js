import mongoose from "@/utils/mongoose-shim";

const WarnSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    reason: [{ type: String }],
    moderatorId: [{ type: String, required: true }],
  },
  { timestamps: true }
);

export default mongoose.models.Warn || mongoose.model("Warn", WarnSchema);
