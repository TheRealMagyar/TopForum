import connect from "@/utils/db";
import User from "@/models/user";
import { NextResponse } from "next/server";

export const PATCH = async (request, { params }) => {
  await connect();
  const { id } = params;
  const { action } = await request.json();

  try {
    const user = await User.findById(id);
    if (!user) {
      return new NextResponse(
        JSON.stringify({ message: "Felhasználó nem található" }),
        { status: 404 }
      );
    }

    // Jogosultságok frissítése
    if (action === "ban") user.isBanned = !user.isBanned;
    if (action === "mute") user.isMuted = !user.isMuted;

    await user.save();

    return new NextResponse(
      JSON.stringify({ message: "Felhasználó frissítve", user }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Hiba a felhasználó frissítésekor:", error);
    return new NextResponse(
      JSON.stringify({ message: "Hiba történt a felhasználó frissítésekor" }),
      { status: 500 }
    );
  }
};
