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
    const user = await User.findById(userId).select("name");

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ userName: user.name });
  } catch (error) {
    console.error("Error fetching username:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
