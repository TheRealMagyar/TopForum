// app/api/register/route.js (or wherever your registration endpoint is)
import User from "@/models/user";
import System from "@/models/systemVariables";
import connect from "@/utils/db";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export const POST = async (request) => {
  const { name, email, password, inviteCode } = await request.json();

  await connect();

  // Ellenőrizzük a System dokumentumot
  let system = await System.findOne();
  if (!system) {
    console.log("No system configuration found, creating default...");
    try {
      system = new System({
        inviteCode: "default",
      });
      await system.save();
      console.log("Default system configuration created:", system);
    } catch (err) {
      console.error("Error creating default system configuration:", err);
      return NextResponse.json(
        { error: "Hiba történt a rendszerkonfiguráció létrehozása során" },
        { status: 500 }
      );
    }
  }

  // Ellenőrizzük, hogy a megadott inviteCode egyezik-e a tárolttal
  if (inviteCode !== system.inviteCode) {
    return NextResponse.json(
      { error: "Érvénytelen meghívó kód" },
      { status: 400 }
    );
  }

  // Ellenőrizzük a felhasználónév hosszát
  if (name.length > 14) {
    return NextResponse.json(
      { error: "A felhasználónév nem lehet hosszabb 14 karakternél" },
      { status: 400 }
    );
  }

  // Ellenőrizzük, hogy a felhasználónév egyedi-e (case-insensitive)
  const existingUserByName = await User.findOne({
    name: { $regex: `^${name}$`, $options: "i" },
  });
  if (existingUserByName) {
    return NextResponse.json(
      { error: "Ez a felhasználónév már foglalt" },
      { status: 400 }
    );
  }

  // Ellenőrizzük, hogy az email már létezik-e (case-insensitive)
  const existingUserByEmail = await User.findOne({
    email: { $regex: `^${email}$`, $options: "i" },
  });
  if (existingUserByEmail) {
    return NextResponse.json(
      { error: "Ez az email cím már regisztrálva van" },
      { status: 400 }
    );
  }

  // Megszámoljuk a meglévő felhasználók számát
  const userCount = await User.countDocuments();

  // Jelszó hashelése
  const hashedPassword = await bcrypt.hash(password, 5);

  // Új felhasználó létrehozása a megfelelő role értékkel
  const newUser = new User({
    name,
    email,
    password: hashedPassword,
    role: userCount < 5 ? 1 : 0, // Ha kevesebb mint 5 felhasználó van, role = 1, különben 0
  });

  try {
    await newUser.save();
    return NextResponse.json(
      { message: "Felhasználó sikeresen regisztrálva" },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Hiba történt a regisztráció során" },
      { status: 500 }
    );
  }
};
