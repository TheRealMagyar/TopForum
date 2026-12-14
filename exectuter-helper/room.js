const mongoose = require("./mongoose");
const Message = require("./message");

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

module.exports = mongoose.models.Room || mongoose.model("Room", roomSchema);
