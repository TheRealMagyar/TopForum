// scripts/banUser.js
const mongoose = require("../mongoose");
const connect = require("../db");
const User = require("../user");

// Debug: Ellenőrizzük, hogy a User modell betöltődik-e
console.log("User modell betöltve:", User);

async function banUser(userId, banDuration) {
  try {
    // Adatbázis csatlakozás
    await connect();

    // Ellenőrizzük, hogy a User egy Mongoose modell-e
    if (typeof User.findById !== "function") {
      throw new Error(
        "A User nem Mongoose modell. Ellenőrizd a ../user fájlt."
      );
    }

    // Felhasználó keresése az ID alapján
    const userToBan = await User.findById(userId);
    if (!userToBan) {
      console.log(`Felhasználó nem található az ID-val: ${userId}`);
      return {
        success: false,
        message: "Felhasználó nem található",
      };
    }

    // Debug: Megtaláltuk a felhasználót
    console.log("Felhasználó megtalálva:", userToBan);

    // Ban időtartam beállítása
    if (banDuration === "permanent") {
      const durationMs = parseDuration("1000 week");
      userToBan.banEnds = new Date(Date.now() + durationMs);
      console.log("Permanens ban beállítva");
    } else {
      const durationMs = parseDuration(banDuration);
      userToBan.banEnds = new Date(Date.now() + durationMs);
      console.log(`Időleges ban beállítva: banEnds = ${userToBan.banEnds}`);
    }

    // UpdatedAt frissítése, hogy lássuk a módosítást
    userToBan.updatedAt = new Date();

    // Mentés az adatbázisba
    await userToBan.save();

    console.log("Felhasználó mentve:", userToBan);

    return {
      success: true,
      message: `Felhasználó (ID: ${userId}) sikeresen bannolva`,
      banEnds: userToBan.banEnds,
    };
  } catch (error) {
    console.error("Hiba a bannolás során:", error);
    return {
      success: false,
      message: "Hiba történt a bannoláskor: " + error.message,
    };
  }
}

// Időtartam átalakítása milliszekundummá
function parseDuration(duration) {
  const [amount, unit] = duration.split(" ");
  const amountNum = parseInt(amount);

  switch (unit) {
    case "hour":
      return amountNum * 60 * 60 * 1000;
    case "day":
      return amountNum * 24 * 60 * 60 * 1000;
    case "week":
      return amountNum * 7 * 24 * 60 * 60 * 1000;
    default:
      throw new Error(
        "Érvénytelen időtartam egység (pl. 'hour', 'day', 'week')"
      );
  }
}

// Teszt futtatás a megadott felhasználó ID-val
async function testBanUser() {
  const userId = "67e71426fabe958e2943f2e4"; // A te felhasználó ID-d
  const result = await banUser(userId, "permanent");
  console.log("Teszt eredmény:", result);
}

// Ha közvetlenül futtatod: node scripts/banUser.js
if (require.main === module) {
  testBanUser();
}

module.exports = banUser;
