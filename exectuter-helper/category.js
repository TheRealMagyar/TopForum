const mongoose = require("./mongoose");
const Room = require("./room.js");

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

module.exports =
  mongoose.models.Category || mongoose.model("Category", categorySchema);
