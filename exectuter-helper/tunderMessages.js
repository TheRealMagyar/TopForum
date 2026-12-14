const mongoose = require("./mongoose");

const tunderMessageSchema = new mongoose.Schema({
  text: { type: String, required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  createdAt: { type: Date, default: Date.now },
});

delete mongoose.models.TunderMessage;

const TunderMessage =
  mongoose.models.TunderMessage ||
  mongoose.model("TunderMessage", tunderMessageSchema);

module.exports = TunderMessage;
