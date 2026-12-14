import mongoose from "@/utils/mongoose-shim";

const messageSchema = new mongoose.Schema({
  text: { type: String, required: false },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  ratings: [
    {
      user: { type: String, required: true },
      rating: { type: Number, required: true },
    },
  ],
  attachments: { type: [String] },
  createdAt: { type: Date, default: Date.now },
});

const Message =
  mongoose.models.Message || mongoose.model("Message", messageSchema);

export default Message;
