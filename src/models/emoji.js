import mongoose from "@/utils/mongoose-shim";

const EmojiSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  url: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    required: true,
    enum: ["pending", "approved", "rejected"], // Define allowed values
    default: "pending",
  },
});

// Ellenőrizzük, hogy a modell már létezik-e, ha igen, használjuk azt
const Emoji = mongoose.models.Emoji || mongoose.model("Emoji", EmojiSchema);

export default Emoji;
