const mongoose = require("./mongoose");

// System modell definiálása a megadott sémával
const systemSchema = new mongoose.Schema({
  ModsStartingDate: {
    type: Date,
    required: true,
  },
  ModsEndingDate: {
    type: Date,
    required: true,
  },
  inviteCode: {
    type: String,
    required: true,
    default: "default",
  },
  maintenanceEnds: {
    type: Date,
  },
});

module.exports =
  mongoose.models.System || mongoose.model("System", systemSchema);
