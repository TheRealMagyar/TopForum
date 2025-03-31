import Category from "@/models/category";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

// GET - Kategóriák és szobák lekérése _id-val, role alapú szűréssel
export const GET = async (request) => {
  await connect();

  try {
    // Session lekérdezése a szerveroldalon
    const session = await getServerSession(authOptions);
    const userRole = session?.user?.role ?? 0; // Alapértelmezett role: 0, ha nincs session vagy role

    // Szűrési feltétel: ha role < 1, kizárjuk az onlyModerator: true kategóriákat
    const query = userRole < 1 ? { onlyModerator: { $ne: true } } : {};

    // Kategóriák lekérdezése a szűrési feltétellel
    const categories = await Category.find(query).lean();

    if (!categories || categories.length === 0) {
      return NextResponse.json(
        { error: "Nincsenek kategóriák!" },
        { status: 404 }
      );
    }

    // Kategóriák struktúrájának átalakítása _id hozzáadásával
    const roomCategories = categories.map((category) => ({
      _id: category._id,
      name: category.name,
      onlyModerator: category.onlyModerator, // Debug célból visszadjuk
      rooms: category.rooms.map((room) => ({
        _id: room._id,
        name: room.name,
        types: room.types,
        timeout: room.timeout,
      })),
    }));

    return NextResponse.json(roomCategories, { status: 200 });
  } catch (err) {
    console.error("Hiba a kategóriák lekérésekor:", err);
    return NextResponse.json(
      { error: "Hiba történt a kategóriák lekérésekor" },
      { status: 500 }
    );
  }
};
