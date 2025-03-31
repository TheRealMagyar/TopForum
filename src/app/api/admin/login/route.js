import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import User from "@/models/user";
import connect from "@/utils/db";

// Környezeti változó betöltése
const CORRECT_PRIVATE_KEY = process.env.ADMIN_PRIVATE_KEY;

export const POST = async (request) => {
  try {
    // Database connection
    await connect();

    // Get session
    const session = await getServerSession(authOptions);

    // Kérés body-jának lekérése
    const { hexCode } = await request.json();

    // If there's a session, update user's role to 2 (admin)
    if (session) {
      const updatedUser = await User.findByIdAndUpdate(
        session.user.id,
        { $set: { role: 2 } },
        { new: true }
      );

      if (!updatedUser) {
        return new NextResponse(
          JSON.stringify({ error: "Felhasználó nem található" }),
          { status: 404 }
        );
      }

      return new NextResponse(
        JSON.stringify({
          success: true,
          message: "Sikeres belépés - Admin jogosultság beállítva",
          user: { id: updatedUser._id, role: updatedUser.role },
        }),
        { status: 200 }
      );
    }

    // If no session, proceed with hex code verification
    // Ellenőrizzük, hogy kaptunk-e hex kódot
    if (!hexCode || typeof hexCode !== "string" || hexCode.length !== 64) {
      return new NextResponse(
        JSON.stringify({ error: "Érvénytelen hex kód" }),
        { status: 400 }
      );
    }

    // Ellenőrizzük, hogy a megadott kód megegyezik-e az .env-ben tárolttal
    if (hexCode === CORRECT_PRIVATE_KEY) {
      return new NextResponse(
        JSON.stringify({
          success: true,
          message: "Sikeres belépés hex kóddal",
        }),
        { status: 200 }
      );
    } else {
      return new NextResponse(JSON.stringify({ error: "Helytelen hex kód" }), {
        status: 403,
      });
    }
  } catch (err) {
    console.error("Hiba a belépési folyamat során:", err);
    return new NextResponse(JSON.stringify({ error: "Szerver hiba" }), {
      status: 500,
    });
  }
};
