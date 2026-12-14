// scripts/deleteChannel.js
const mongoose = require("../mongoose");
const connect = require("../db");

// Category modell definiálása
const Category = require("../category");

async function deleteChannel(channelId) {
  try {
    // Adatbázis csatlakozás
    await connect();

    // Keresés az összes kategóriában
    const categories = await Category.find({
      "rooms._id": new mongoose.Types.ObjectId(channelId),
    });

    if (!categories || categories.length === 0) {
      return {
        success: false,
        message: `Nem található szoba ezzel az ID-val: ${channelId}`,
      };
    }

    // Csak az első találatot kezeljük (egy szoba csak egy kategóriában lehet)
    const category = categories[0];
    const roomIndex = category.rooms.findIndex(
      (room) => room._id.toString() === channelId
    );

    if (roomIndex === -1) {
      return {
        success: false,
        message: "Szoba nem található a kategóriában",
      };
    }

    // Szoba törlése a rooms tömbből
    const deletedRoom = category.rooms[roomIndex];
    category.rooms.splice(roomIndex, 1);
    category.updatedAt = new Date();
    await category.save();

    return {
      success: true,
      message: `Szoba sikeresen törölve a(z) "${category.name}" kategóriából`,
      deletedRoom: {
        id: deletedRoom._id,
        name: deletedRoom.name,
        types: deletedRoom.types,
      },
    };
  } catch (error) {
    console.error("Hiba a szoba törlése közben:", error);
    return {
      success: false,
      message: "Hiba történt a szoba törlésekor: " + error.message,
    };
  }
}

// Teszt futtatás (opcionális)
// async function testDeleteChannel() {
//   const result = await deleteChannel("67e713f047fd0de6ea73bf90"); // Példa: "Csevegő" szoba ID
//   console.log(result);
// }

// // Ha közvetlenül futtatod: node scripts/deleteChannel.js
// if (require.main === module) {
//   testDeleteChannel();
// }

module.exports = deleteChannel;
