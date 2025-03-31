// src/app/api/admin/logout/route.js
import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const POST = async (request) => {
  try {
    await connect();

    const session = await getServerSession(authOptions);
    if (!session) {
      return new NextResponse(JSON.stringify({ error: "Nincs jogosultság" }), {
        status: 401,
      });
    }

    const currentUser = await User.findById(session.user.id);
    if (!currentUser) {
      return new NextResponse(
        JSON.stringify({ error: "Felhasználó nem található" }),
        {
          status: 404,
        }
      );
    }

    // Set user's role to 0
    await User.findByIdAndUpdate(
      session.user.id,
      { $set: { role: 0 } },
      { new: true }
    );

    // Return success response; redirect handled on client-side
    return new NextResponse(JSON.stringify({ success: true }), { status: 200 });
  } catch (err) {
    console.error("Hiba a kijelentkezés során:", err);
    return new NextResponse(
      JSON.stringify({
        error: "Szerver hiba történt",
        details: err.message,
      }),
      { status: 500 }
    );
  }
};
