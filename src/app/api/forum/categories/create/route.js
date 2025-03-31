import Category from "@/models/category"; // Az útvonal módosítva lehet
import connect from "@/utils/db";
import { NextResponse } from "next/server";

// POST - Új kategória és szoba mentése
export const POST = async (request) => {
  await connect();

  try {
    const { categoryName, roomName, roomTypes, roomId } = await request.json();

    if (!categoryName || !roomName || !roomTypes || !roomId) {
      return new NextResponse("Missing required fields", { status: 400 });
    }

    // Kategória és szoba mentése
    const category = await Category.findOne({ name: categoryName });

    if (!category) {
      return new NextResponse("Kategória nem található", { status: 404 });
    }

    // Szoba hozzáadása a kategóriához
    category.rooms.push({ name: roomName, types: roomTypes, id: roomId });
    await category.save();

    return new NextResponse("Szoba mentése sikeres", { status: 201 });
  } catch (err) {
    console.error("Hiba a szoba mentésekor:", err);
    return new NextResponse("Hiba történt a szoba mentésekor", { status: 500 });
  }
};
