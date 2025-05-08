import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import User from "@/models/user";
import connect from "@/utils/db";

const CORRECT_PRIVATE_KEY = process.env.ADMIN_PRIVATE_KEY;

export const POST = async (request) => {
  try {
    await connect();
    const session = await getServerSession(authOptions);
    const { hexCode } = await request.json();

    console.log("Session:", session);
    console.log("Received hexCode:", hexCode);

    if (hexCode !== CORRECT_PRIVATE_KEY) {
      return new NextResponse(JSON.stringify({ error: "Helytelen hex kód" }), {
        status: 403,
      });
    }

    if (session) {
      const updatedUser = await User.findByIdAndUpdate(
        session.user.id,
        { $set: { role: 2 } },
        { new: true }
      );

      console.log("Updated user:", updatedUser);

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

    if (!hexCode || typeof hexCode !== "string" || hexCode.length !== 64) {
      return new NextResponse(
        JSON.stringify({ error: "Érvénytelen hex kód" }),
        { status: 400 }
      );
    }
  } catch (err) {
    console.error("Hiba a belépési folyamat során:", err);
    return new NextResponse(JSON.stringify({ error: "Szerver hiba" }), {
      status: 500,
    });
  }
};
