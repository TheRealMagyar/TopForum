import mongoose from "@/utils/mongoose-shim";
import warns from "./warns";

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: false },
    role: { type: Number, required: true, default: 0 }, // 1 mod / 2 admin
    image: { type: String },
    banner: { type: String },
    points: { type: Number },
    xp: { type: Number, default: 0 },
    warns: { type: [warns.schema] },
    muteEnds: { type: Date, default: null },
    banEnds: { type: Date, default: null }, // Új mező
    interests: { type: [String] },
    tunder: {
      passes: { type: [String] },
      passedBy: { type: [String] },
      roomIDs: { type: [String] },
    },
    bio: {
      links: [
        {
          platform: { type: String, required: true }, // Pl. "Twitter", "GitHub"
          url: { type: String, required: true }, // A link URL-je
        },
      ],
      theme: {
        type: String,
        default: "dark",
      },
    },
    bots: { type: [String] }, // Botok ID-ja
    apiKey: { type: String },
    isBot: { type: Boolean, default: false },
    lastRequest: { type: Date, default: null },
  },
  { timestamps: true }
);

delete mongoose.models.User;
export default mongoose.models.User || mongoose.model("User", userSchema);
