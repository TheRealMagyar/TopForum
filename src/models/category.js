import mongoose from "@/utils/mongoose-shim";
import Room from "./room.js";

const { Schema } = mongoose;

const categorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    onlyModerator: { type: Boolean, default: false },
    rooms: { type: [Room.schema], default: [] },
  },
  { timestamps: true }
);

// delete mongoose.models.Category;

export default mongoose.models.Category ||
  mongoose.model("Category", categorySchema);
