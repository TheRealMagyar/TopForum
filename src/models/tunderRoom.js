import mongoose from "@/utils/mongoose-shim";
import TunderMessage from "./tunderMessages";

const tunderRoomSchema = new mongoose.Schema({
  users: { type: [String], required: true },
  messages: { type: [TunderMessage.schema], default: [] },
  expires: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
});

delete mongoose.models.TunderRoom;

const TunderRoom =
  mongoose.models.TunderRoom || mongoose.model("TunderRoom", tunderRoomSchema);

export default TunderRoom; // Helyes export
