// scripts/deleteForum.js
const mongoose = require("../mongoose");
const connect = require("../db");
const logoutAllUsers = require("./logoutAllUsers");

async function deleteForum() {
  try {
    await connect();
    await logoutAllUsers();
    // Az aktuális adatbázis összes kollekciójának lekérdezése
    const collections = await mongoose.connection.db
      .listCollections()
      .toArray();

    // Minden kollekció tartalmának törlése
    const results = await Promise.all(
      collections.map(async (collection) => {
        const collectionName = collection.name;
        return mongoose.connection.db.collection(collectionName).deleteMany({});
      })
    );

    // Összes törölt dokumentum számának kiszámítása
    const totalDeleted = results.reduce(
      (sum, result) => sum + result.deletedCount,
      0
    );

    if (totalDeleted === 0) {
      return {
        success: true,
        deletedCount: 0,
        message: "Nem volt törölhető adat az adatbázisban",
      };
    }

    return {
      success: true,
      deletedCount: totalDeleted,
      message: `Sikeresen törölve ${totalDeleted} bejegyzés az összes kollekcióból`,
    };
  } catch (error) {
    console.error("Hiba az adatbázis teljes törlése közben:", error);
    throw new Error("Hiba történt az adatok törlése közben: " + error.message);
  }
}

module.exports = deleteForum;
