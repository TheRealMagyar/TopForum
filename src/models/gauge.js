import mongoose from "@/utils/mongoose-shim";

const GaugeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  votes: [
    {
      userId: {
        type: String,
        required: true,
      },
      value: {
        type: String,
        enum: ["szomorú", "semleges", "vidám"],
        required: true,
      },
      timestamp: {
        type: Date,
        default: Date.now,
      },
    },
  ],
});

// Ellenőrizzük, hogy a modell már létezik-e, ha igen, használjuk azt
const Gauge = mongoose.models.Gauge || mongoose.model("Gauge", GaugeSchema);

export default Gauge;
