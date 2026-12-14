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
    const { newTimeout } = await request.json();

    // Ellenőrizzük, hogy kaptunk-e timeout értéket és szám-e
    if (!newTimeout || isNaN(newTimeout)) {
      return NextResponse.json(
        { error: "Érvénytelen timeout érték, számot kell megadni" },
        { status: 400 }
      );
    }

    // Szoba keresése és timeout módosítása
    const updatedCategory = await Category.findOneAndUpdate(
      { "rooms._id": id },
      { $set: { "rooms.$.timeout": Number(newTimeout) } },
      { new: true }
    );

    if (!updatedCategory) {
      return NextResponse.json(
        { error: "Szoba nem található" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Szoba timeout-ja sikeresen módosítva." },
      { status: 200 }
    );
  } catch (err) {
    console.error("Hiba a szoba timeout módosításakor:", err);
    return NextResponse.json(
      { error: "Hiba történt a szoba timeout módosításakor" },
      { status: 500 }
    );
  }
};
