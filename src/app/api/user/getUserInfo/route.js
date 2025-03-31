import { NextResponse } from "next/server";
import dbConnect from "@/utils/db"; // Ellenőrizd, hogy van-e ilyen fájlod
import User from "@/models/user"; // Ellenőrizd a User model helyét

export async function GET(req) {
  try {
    // Csatlakozás az adatbázishoz
    await dbConnect();

    // URL paraméterek kezelése
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "Missing userId parameter" },
        { status: 400 }
      );
    }

    // Felhasználó keresése adatbázisban
    const user = await User.findById(userId).select("name image banner role");

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Válasz visszaadása a felhasználó adatainak
    return NextResponse.json({
      userName: user.name,
      image: user.image,
      banner: user.banner,
      role: user.role,
      _id: user._id,
    });
  } catch (error) {
    console.error("Error fetching user details:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
