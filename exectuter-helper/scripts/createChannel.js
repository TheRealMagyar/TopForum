// scripts/createChannel.js
const mongoose = require("../mongoose");
const connect = require("../db");
const Category = require("../category");

async function createChannel(
  categoryId,
  roomType,
  writeLevel,
  roomName = "Új csatorna"
) {
  try {
    // Adatbázis csatlakozás
    await connect();

    // Kategória keresése
    const category = await Category.findById(categoryId);
    if (!category) {
      return {
        success: false,
        message: "Kategória nem található",
      };
    }

    // Alapértelmezett types tömb
    const roomTypes = roomType === "chat" ? ["chat"] : [roomType];
    if (writeLevel === true) {
      roomTypes.push("only-moderator-write"); // Csak moderátorok írhatnak
    }

    // Új szoba objektum
    const newRoom = {
      name: roomName,
      types: roomTypes,
      timeout: 1, // Alapértelmezett timeout, a JSON-od alapján
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Szoba hozzáadása a kategóriához
    category.rooms.push(newRoom);
    await category.save();

    return {
      success: true,
      message: `Új csatorna sikeresen létrehozva a(z) "${category.name}" kategóriában`,
      room: {
        id: newRoom._id,
        name: newRoom.name,
        types: newRoom.types,
        timeout: newRoom.timeout,
      },
    };
  } catch (error) {
    console.error("Hiba az új csatorna létrehozása közben:", error);
    return {
      success: false,
      message: "Hiba történt a csatorna létrehozásakor: " + error.message,
    };
  }
}

// Teszt futtatás (opcionális)
// async function testCreateChannel() {
//   const result1 = await createChannel(
//     "67e713f047fd0de6ea73bf8f", // Olümposz kategória ID
//     "chat", // Szoba típusa
//     true, // Csak moderátorok írhatnak
//     "Moderátor Csevegő" // Szoba neve
//   );
//   console.log(result1);

//   const result2 = await createChannel(
//     "67e713f047fd0de6ea73bf8f",
//     "vote",
//     false, // Bárki írhat
//     "Szavazás"
//   );
//   console.log(result2);
// }

module.exports = createChannel;
