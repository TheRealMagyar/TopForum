import connect from "@/utils/db";
import Category from "@/models/category";
import { NextResponse } from "next/server";

export const POST = async (request) => {
  await connect();

  try {
    const { categoryId, roomName, roomTypes } = await request.json();

    if (!categoryId || !roomName || !roomTypes) {
      return NextResponse.json(
        { error: "Hiányzó kötelező mezők" },
        { status: 400 }
      );
    }

    // Kategória lekérése _id alapján
    const category = await Category.findById(categoryId);

    if (!category) {
      return NextResponse.json(
        { error: "Kategória nem található" },
        { status: 404 }
      );
    }

    // Szoba hozzáadása a kategóriához
    category.rooms.push({ name: roomName, types: roomTypes });
    await category.save();

    return NextResponse.json(
      { message: "Szoba sikeresen hozzáadva" },
      { status: 201 }
    );
  } catch (err) {
    console.error("Hiba a szoba hozzáadása közben:", err);
    return NextResponse.json(
      { error: "Hiba történt a szoba hozzáadásakor" },
      { status: 500 }
    );
  }
};
