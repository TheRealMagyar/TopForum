import Category from "@/models/category";
import connect from "@/utils/db";
import { NextResponse } from "next/server";

export const GET = async (request) => {
  await connect();

  try {
    // Összes kategória lekérdezése, csak a rooms mezővel
    const categories = await Category.find({}, { rooms: 1, name: 1 }).lean();

    if (!categories || categories.length === 0) {
      return new NextResponse("No categories found", { status: 404 });
    }

    // Nem immutable szobák kiszűrése
    const nonImmutableRooms = categories.flatMap((category) =>
      category.rooms
        .filter((room) => !room.types.includes("immutable"))
        .map((room) => ({
          _id: room._id,
          name: room.name,
          categoryName: category.name, // Opcionálisan a kategória nevét is visszaadjuk
        }))
    );

    if (nonImmutableRooms.length === 0) {
      return new NextResponse("No non-immutable rooms found", { status: 404 });
    }

    return NextResponse.json(nonImmutableRooms, { status: 200 });
  } catch (err) {
    console.error("Error fetching non-immutable rooms:", err);
    return new NextResponse("Error fetching rooms", { status: 500 });
  }
};
