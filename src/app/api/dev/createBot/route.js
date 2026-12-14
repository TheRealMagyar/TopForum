import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { hashSecret } from "@/utils/secrets";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import mongoose from "@/utils/mongoose-shim";
import crypto from "crypto";

export const POST = async (request) => {
  const { name, profilePic, banner } = await request.json();

  await connect();

  // Session lekérése
  const session = await getServerSession(authOptions);
  console.log("Session:", session);
  if (!session || !session.user || !session.user.id) {
    return NextResponse.json(
      { error: "Nem vagy bejelentkezve" },
      { status: 401 }
    );
  }

  // Felhasználó lekérése a userId alapján
  let user;
  try {
    user = await User.findOne({
      _id: new mongoose.Types.ObjectId(session.user.id),
      isBot: false,
    });
  } catch (err) {
    console.error("Error finding user:", err);
    return NextResponse.json(
      { error: "Érvénytelen felhasználó azonosító" },
      { status: 400 }
    );
  }
  if (!user) {
    console.log("User not found for ID:", session.user.id);
    return NextResponse.json(
      { error: "Felhasználó nem található" },
      { status: 404 }
    );
  }

  // Ellenőrizzük, hogy a felhasználónak már van-e 3 botja
  if (user.bots.length >= 3) {
    return NextResponse.json(
      { error: "Maximum 3 bot hozható létre" },
      { status: 400 }
    );
  }

  // Ellenőrizzük a bot nevének hosszát (14 karakter max)
  if (name.length > 14) {
    return NextResponse.json(
      { error: "A bot neve nem lehet hosszabb 14 karakternél" },
      { status: 400 }
    );
  }

  // Ellenőrizzük, hogy a bot neve egyedi-e (case-insensitive)
  const existingBot = await User.findOne({
    name: { $regex: `^${name}$`, $options: "i" },
    isBot: true,
  });
  if (existingBot) {
    return NextResponse.json(
      { error: "Ez a bot név már foglalt" },
      { status: 400 }
    );
  }

  // Jelszó generálása és hashelése
  const generatedPassword = Math.random().toString(36).slice(-8);
  const hashedPassword = await hashSecret(generatedPassword);

  // API kulcs generálása
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let apiKey = "";
  const bytes = crypto.randomBytes(50);
  for (let i = 0; i < 50; i++) {
    apiKey += characters.charAt(bytes[i] % characters.length);
  }
  // Biztosítjuk, hogy legyen legalább egy szám
  if (!/\d/.test(apiKey)) {
    const randomIndex = Math.floor(Math.random() * 50);
    apiKey =
      apiKey.substring(0, randomIndex) +
      Math.floor(Math.random() * 10) +
      apiKey.substring(randomIndex + 1);
  }

  // Új bot létrehozása
  const newBot = new User({
    name,
    email: `${name.toLowerCase()}@bot.topartiforum.eu`,
    password: hashedPassword,
    profilePic,
    banner,
    apiKey: await hashSecret(apiKey),
    isBot: true,
    role: 0,
  });

  try {
    const savedBot = await newBot.save();
    // Bot ID hozzáadása a felhasználó bots tömbjéhez
    user.bots.push(savedBot._id);
    await user.save();
    return NextResponse.json(
      {
        message: "Bot sikeresen létrehozva",
        bot: {
          _id: savedBot._id,
          name: savedBot.name,
          profilePic: savedBot.profilePic,
          banner: savedBot.banner,
          apiKey,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error creating bot:", err);
    return NextResponse.json(
      { error: "Hiba történt a bot létrehozása során" },
      { status: 500 }
    );
  }
};
