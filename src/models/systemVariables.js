import { randomBytes } from "crypto";
import mongoose from "@/utils/mongoose-shim";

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
    type: String,
    required: true,
  },
  maintenanceEnds: {
    type: Date,
  },
});

// Függvény, amely biztosítja, hogy létezzen egy System dokumentum
const ensureSystemDocument = async () => {
  const envCode = process.env.INVITE_CODE?.trim();
  let system = await System.findOne();
  if (!system) {
    const inviteCode = envCode || randomBytes(9).toString("base64url");
    system = new System({
      ModsStartingDate: new Date(),
      ModsEndingDate: new Date(new Date().setDate(new Date().getDate() + 30)),
      inviteCode,
    });
    await system.save();
    if (!envCode) {
      console.log(
        "No INVITE_CODE set. A one-time invite code was generated for this database."
      );
    }
    return;
  }
  if (envCode && system.inviteCode !== envCode) {
    system.inviteCode = envCode;
    await system.save();
  }
};

const System = mongoose.models.System || mongoose.model("System", systemSchema);

export { ensureSystemDocument };
export default System;
