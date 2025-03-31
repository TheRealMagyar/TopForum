// scripts/updateInviteCode.js
const mongoose = require("mongoose");
const connect = require("../db");
const System = require("../system");

console.log("System modell betöltve:", System); // Debug: Ellenőrizzük, mit importál

// Függvény a meghívókód frissítésére
async function updateInviteCode(newInviteCode) {
  try {
    // Adatbázis csatlakozás
    await connect();

    // Ellenőrizzük, hogy a System modell-e
    if (typeof System.findOne !== "function") {
      throw new Error(
        "A System nem Mongoose modell. Ellenőrizd a ../system fájlt."
      );
    }

    // Az első System dokumentum lekérése
    let system = await System.findOne();
    if (!system) {
      // Ha nincs dokumentum, létrehozzuk
      system = new System({
        ModsStartingDate: new Date(),
        ModsEndingDate: new Date(new Date().setDate(new Date().getDate() + 30)),
        inviteCode: "default",
      });
      await system.save();
      console.log("Első System dokumentum létrehozva.");
    }

    // Meghívókód frissítése
    const oldInviteCode = system.inviteCode;
    system.inviteCode = newInviteCode;
    await system.save();

    return {
      success: true,
      message: `Meghívókód sikeresen frissítve: ${oldInviteCode} -> ${newInviteCode}`,
      newInviteCode: system.inviteCode,
    };
  } catch (error) {
    console.error("Hiba a meghívókód frissítése közben:", error);
    return {
      success: false,
      message: "Hiba történt a meghívókód frissítésekor: " + error.message,
    };
  }
}

// Teszt futtatás
async function testUpdateInviteCode() {
  const result = await updateInviteCode("newCode123");
  console.log(result);
}

if (require.main === module) {
  testUpdateInviteCode();
}

module.exports = updateInviteCode;
