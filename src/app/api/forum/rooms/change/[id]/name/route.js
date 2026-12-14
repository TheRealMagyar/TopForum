import connect from "@/utils/db";
import Category from "@/models/category";
import { NextResponse } from "next/server";
import mongoose from "@/utils/mongoose-shim";

export const POST = async (request, context) => {
  await connect();

  // Aszinkron paraméter kinyerés
  const { id } = await context.params;

  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Érvénytelen ID" }, { status: 400 });
  }

  try {
    const { newRoomName } = await request.json();

    if (!newRoomName) {
      return NextResponse.json(
        { error: "Új név megadása kötelező" },
        { status: 400 }
      );
    }

    // Szoba keresése és nevének módosítása
    const updatedCategory = await Category.findOneAndUpdate(
      { "rooms._id": id },
      { $set: { "rooms.$.name": newRoomName } },
      { new: true }
    );

    if (!updatedCategory) {
      return NextResponse.json(
        { error: "Szoba nem található" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Szoba neve sikeresen módosítva." },
      { status: 200 }
    );
  } catch (err) {
    console.error("Hiba a szoba módosításakor:", err);
    return NextResponse.json(
      { error: "Hiba történt a szoba módosításakor" },
      { status: 500 }
    );
  }
};
