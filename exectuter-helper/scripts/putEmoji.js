// scripts/emojiManager.js
const mongoose = require("../mongoose");
const connect = require("../db");
const Emoji = require("../emoji");

async function putEmoji({ name, newStatus, newName }) {
  try {
    console.log("Bemenet:", { name, newStatus, newName });

    // Database connection
    await connect();
    console.log("Adatbázis csatlakozás sikeres");

    // Validate inputs
    if (!name) {
      return {
        success: false,
        message: "Hiányzik az emoji neve",
      };
    }

    if (!newStatus && !newName) {
      return {
        success: false,
        message: "Hiányzik a szükséges adat (új státusz vagy új név)",
      };
    }

    // Find emoji by name
    const emoji = await Emoji.findOne({ name });
    console.log("Talált emoji:", emoji);
    if (!emoji) {
      return {
        success: false,
        message: "Emoji nem található",
      };
    }

    // Handle status update
    if (newStatus) {
      const validStatuses = ["approved", "rejected", "pending"];
      if (!validStatuses.includes(newStatus)) {
        return {
          success: false,
          message:
            "Érvénytelen státusz. Csak 'approved', 'rejected' vagy 'pending' lehet",
        };
      }

      emoji.status = newStatus;
      console.log("Új státusz beállítva:", emoji.status);
    }

    // Handle renaming
    if (newName) {
      emoji.name = newName;
      console.log("Új név beállítva:", emoji.name);
    }

    // Save changes
    await emoji.save();
    console.log("Mentés sikeres, frissített emoji:", emoji);

    return {
      success: true,
      message: `Emoji sikeresen frissítve`,
      emoji: {
        id: emoji._id,
        name: emoji.name,
        url: emoji.url,
        status: emoji.status,
      },
    };
  } catch (error) {
    console.error("Hiba történt az emoji módosítása során:", error);
    return {
      success: false,
      message: "Hiba történt az emoji módosításakor: " + error.message,
    };
  }
}

module.exports = { putEmoji };
