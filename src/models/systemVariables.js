import mongoose from "mongoose";

const systemSchema = new mongoose.Schema({
  ModsStartingDate: {
    type: Date, // kezdő dátum
    required: true,
  },
  ModsEndingDate: {
    type: Date, // kezdő dátum + 30 nap
    required: true,
  },
  inviteCode: {
    type: String, // meghívó kód
    required: true,
    default: "default",
  },
  maintenanceEnds: {
    type: Date,
  },
});

// Függvény, amely biztosítja, hogy létezzen egy System dokumentum
const ensureSystemDocument = async () => {
  const system = await System.findOne();
  if (!system) {
    const defaultSystem = new System({
      ModsStartingDate: new Date(),
      ModsEndingDate: new Date(new Date().setDate(new Date().getDate() + 30)),
      inviteCode: "default", // Alapértelmezett meghívó kód
    });
    await defaultSystem.save();
    console.log("System dokumentum létrehozva alapértelmezett értékekkel.");
  }
};

const System = mongoose.models.System || mongoose.model("System", systemSchema);

// Meghívjuk a függvényt, hogy biztosítsuk a dokumentum létezését
ensureSystemDocument();

export default System;
