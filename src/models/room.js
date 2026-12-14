import mongoose from "@/utils/mongoose-shim";
import Message from "./message";

const { Schema } = mongoose;

const roomSchema = new Schema(
  {
    name: { type: String, required: true },
    types: { type: [String], required: true },
    timeout: { type: Number, required: true, default: 1 },
    messages: {
      type: [Message.schema],
    },
  },
  { timestamps: true }
);

// delete mongoose.models.Room;

export default mongoose.models.Room || mongoose.model("Room", roomSchema);
