import mongoose from "@/utils/mongoose-shim";

const StickerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  url: {
    type: String,
    required: true,
  },
});

// Ellenőrizzük, hogy a modell már létezik-e, ha igen, használjuk azt
const Sticker =
  mongoose.models.Sticker || mongoose.model("Sticker", StickerSchema);

export default Sticker;
