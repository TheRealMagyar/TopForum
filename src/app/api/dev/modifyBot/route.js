import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { hashSecret } from "@/utils/secrets";
import crypto from "crypto";

export const PUT = async (request) => {
  const { botId, name, profilePic, banner, regenerateApiKey } =
    await request.json();

  await connect();

  // Session lekérése
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !session.user.id) {
    return NextResponse.json(
      { error: "Nem vagy bejelentkezve" },
      { status: 401 }
    );
  }

  // Felhasználó lekérése a userId alapján
  const user = await User.findOne({ _id: session.user.id, isBot: false });
  if (!user) {
    return NextResponse.json(
      { error: "Felhasználó nem található" },
      { status: 404 }
    );
  }

  // Ellenőrizzük, hogy a bot létezik-e és a felhasználóhoz tartozik-e
  const bot = await User.findOne({ _id: botId, isBot: true });
  if (!bot || !user.bots.includes(botId)) {
    return NextResponse.json(
      { error: "Bot nem található vagy nem módosítható" },
      { status: 404 }
    );
  }

  // Ellenőrizzük a bot nevének hosszát (14 karakter max)
  if (name && name.length > 14) {
    return NextResponse.json(
      { error: "A bot neve nem lehet hosszabb 14 karakternél" },
      { status: 400 }
    );
  }

  // Ellenőrizzük, hogy az új név egyedi-e (ha változik)
  if (name && name !== bot.name) {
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
  }

  // Bot adatainak frissítése
  bot.name = name || bot.name;
  bot.profilePic = profilePic || bot.profilePic;
  bot.banner = banner || bot.banner;

  let returnedApiKey = null;
  // API kulcs újragenerálása, ha kérik
  if (regenerateApiKey) {
    const characters =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let apiKey = "";
    const bytes = crypto.randomBytes(50); // Véletlenszerű bájtok generálása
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
    returnedApiKey = apiKey;
    bot.apiKey = await hashSecret(apiKey);
  }

  try {
    await bot.save();
    return NextResponse.json(
      {
        message: "Bot sikeresen módosítva",
        bot: {
          _id: bot._id,
          name: bot.name,
          profilePic: bot.profilePic,
          banner: bot.banner,
          apiKey: returnedApiKey,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error modifying bot:", err);
    return NextResponse.json(
      { error: "Hiba történt a bot módosítása során" },
      { status: 500 }
    );
  }
};
