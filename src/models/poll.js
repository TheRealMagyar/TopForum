import mongoose from "@/utils/mongoose-shim";

const PollSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    options: [{ type: String, required: true }],
    votes: [
      {
        userId: { type: String, required: true }, // Felhasználó azonosítója
        option: { type: Number, required: true }, // Kiválasztott opció indexe
      },
    ],
    votesCount: [{ type: Number, default: 0 }], // Az opciókra leadott szavazatok száma
  },
  { timestamps: true }
);

// Inicializáljuk a votesCount-ot új poll létrehozásakor
PollSchema.pre("save", function (next) {
  if (this.isNew) {
    this.votesCount = Array(this.options.length).fill(0);
  }
  next();
});

export default mongoose.models.Poll || mongoose.model("Poll", PollSchema);
