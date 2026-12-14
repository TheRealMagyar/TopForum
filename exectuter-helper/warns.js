const mongoose = require("./mongoose");

const WarnSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    reason: [{ type: String }],
    moderatorId: [{ type: String, required: true }],
  },
  { timestamps: true }
);

module.exports = mongoose.models.Warn || mongoose.model("Warn", WarnSchema);
