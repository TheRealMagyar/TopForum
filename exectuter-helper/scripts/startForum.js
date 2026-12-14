// scripts/startForum.js
const mongoose = require("../mongoose");
const connect = require("../db");
const Category = require("../category.js");
const Gauge = require("../gauge.js");

const startForum = async () => {
  const roomCategories = {
    Olümposz: {
      onlyModerator: true,
      rooms: [
        { name: "Csevegő", types: ["immutable", "chat"] },
        { name: "Szavazások", types: ["immutable", "vote"] },
        { name: "Napló", types: ["immutable", "log"] },
      ],
    },
    Információk: {
      onlyModerator: false,
      rooms: [
        { name: "Kézikönyv", types: ["immutable", "only-read", "rules"] },
        {
          name: "Bejelentések",
          types: ["immutable", "chat", "only-moderator-write"],
        },
        { name: "Parlament", types: ["immutable", "parliament"] },
      ],
    },
    Közösségi: {
      onlyModerator: false,
      rooms: [
        { name: "Általános", types: ["chat", "immutable"] },
        { name: "Posztok", types: ["poszt", "immutable"] },
      ],
    },
    Egyéb: {
      onlyModerator: false,
      rooms: [{ name: "Zene", types: ["music"] }],
    },
  };

  const defaultGauges = [
    {
      title: "Moderáció",
      description:
        "Értékeld hogy mennyire vagy megelégedve a forum moderációjával ezen a héten.",
      votes: [],
    },
    {
      title: "Rádiós zenék",
      description:
        "Értékeld, hogy mennyire vagy megelégedve a heti rádiós zenékkel.",
      votes: [],
    },
  ];

  async function insertDefaultCategories() {
    for (const [categoryName, { onlyModerator, rooms }] of Object.entries(
      roomCategories
    )) {
      const existingCategory = await Category.findOne({ name: categoryName });
      if (!existingCategory) {
        await Category.create({
          name: categoryName,
          onlyModerator: onlyModerator,
          rooms,
        });
        console.log(
          `✅ Kategória létrehozva: ${categoryName} (onlyModerator: ${onlyModerator})`
        );
      } else {
        existingCategory.onlyModerator = onlyModerator;
        await existingCategory.save();
        console.log(
          `✅ Kategória frissítve: ${categoryName} (onlyModerator: ${onlyModerator})`
        );
      }
    }
  }

  async function insertDefaultGauges() {
    for (const gauge of defaultGauges) {
      const existingGauge = await Gauge.findOne({ title: gauge.title });
      if (!existingGauge) {
        await Gauge.create(gauge);
        console.log(`✅ Gauge létrehozva: ${gauge.title}`);
      }
    }
  }

  try {
    await connect();

    // Törlés (opcionális)
    const collections = await mongoose.connection.db
      .listCollections()
      .toArray();
    await Promise.all(
      collections.map((collection) =>
        mongoose.connection.db.collection(collection.name).deleteMany({})
      )
    );
    console.log("✅ Adatbázis tartalma törölve");

    // Alapértelmezett adatok létrehozása
    await insertDefaultCategories();
    await insertDefaultGauges();
    console.log("✅ Fórum inicializálása befejezve");
  } catch (error) {
    console.error("❌ Hiba a fórum inicializálása közben:", error);
    throw error;
  }
};

module.exports = startForum;
