import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await connect();
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Frissített felhasználói adatok lekérése az adatbázisból
    const updatedUser = await User.findOne({ email: session.user.email });

    if (!updatedUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Válasz küldése az új adatokkal
    return NextResponse.json({
      user: {
        id: updatedUser._id.toString(),
        email: updatedUser.email,
        name: updatedUser.name, // Ha a nevet is frissíteni akarod
      },
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
