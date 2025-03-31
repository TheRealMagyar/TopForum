import Category from "../models/category.js";

const roomCategories = {
  Olümposz: [
    { name: "Csevegő", types: ["immutable", "chat"] },
    { name: "Szavazások", types: ["immutable", "vote"] },
    { name: "Napló", types: ["immutable", "log"] },
  ],
  Információk: [
    { name: "Szabályzat", types: ["immutable", "only-read", "rules"] },
    {
      name: "Bejelentések",
      types: ["immutable", "chat", "only-moderator-write"],
    },
    {
      name: "Parlament",
      types: ["immutable", "parliament"],
    },
    // {
    //   name: "Whistle",
    //   types: ["immutable", "whistle"],
    // },
  ],
  Közösségi: [
    { name: "Általános", types: ["chat", "immutable"] },
    { name: "Posztok", types: ["poszt", "immutable"] },
  ],
  Egyéb: [
    { name: "Zene", types: ["music"] },
    // { name: "Képek", types: ["image"] },
  ],
};

// Alapértelmezett kategóriák és szobák beszúrása
export async function insertDefaultCategories() {
  for (const [categoryName, rooms] of Object.entries(roomCategories)) {
    const existingCategory = await Category.findOne({ name: categoryName });
    if (!existingCategory) {
      await Category.create({ name: categoryName, rooms });
      console.log(`✅ Kategória létrehozva: ${categoryName}`);
    }
  }
}
