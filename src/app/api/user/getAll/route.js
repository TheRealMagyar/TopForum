// e.g., src/app/api/users/route.js
import connect from "@/utils/db";
import User from "@/models/user";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const GET = async () => {
  await connect();

  try {
    // Get session for authentication
    const session = await getServerSession(authOptions);
    if (!session) {
      return new NextResponse(JSON.stringify({ error: "Nincs jogosultság" }), {
        status: 401,
      });
    }

    // Check current user's role
    const currentUser = await User.findById(session.user.id);
    if (!currentUser) {
      return new NextResponse(
        JSON.stringify({ error: "Jelenlegi felhasználó nem található" }),
        {
          status: 404,
        }
      );
    }
    if (currentUser.role <= 1) {
      return new NextResponse(
        JSON.stringify({
          error: "Hozzáférés megtagadva",
          role: currentUser.role,
        }),
        {
          status: 403,
        }
      );
    }

    // Fetch all users if authorized
    const users = await User.find();
    return new NextResponse(JSON.stringify(users), { status: 200 });
  } catch (error) {
    console.error("Hiba a felhasználók lekérésekor:", error);
    return new NextResponse(
      JSON.stringify({
        message: "Hiba történt a felhasználók lekérésekor",
        details: error.message,
      }),
      { status: 500 }
    );
  }
};
