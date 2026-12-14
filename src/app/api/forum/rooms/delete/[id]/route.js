import connect from "@/utils/db";
import Category from "@/models/category";
import { NextResponse } from "next/server";
import mongoose from "@/utils/mongoose-shim";

export const DELETE = async (request, context) => {
  await connect();

  // `params` aszinkron kinyerése
  const { id } = await context.params;

  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Érvénytelen ID" }, { status: 400 });
  }

  try {
    // MongoDB `$pull` operátorral törlés az `_id` alapján
    const updatedCategory = await Category.findOneAndUpdate(
      { "rooms._id": id },
      { $pull: { rooms: { _id: id } } },
      { new: true }
    );

    if (!updatedCategory) {
      return NextResponse.json(
        { error: "Szoba nem található" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Szoba sikeresen törölve." },
      { status: 200 }
    );
  } catch (err) {
    console.error("Hiba a szoba törlésekor:", err);
    return NextResponse.json(
      { error: "Hiba történt a szoba törlésekor" },
      { status: 500 }
    );
  }
};
