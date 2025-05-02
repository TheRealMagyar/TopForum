import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const DELETE = async (request) => {
  const { botId } = await request.json();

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
      { error: "Bot nem található vagy nem törölhető" },
      { status: 404 }
    );
  }

  try {
    // Bot törlése
    await User.deleteOne({ _id: botId });
    // Bot ID eltávolítása a felhasználó bots tömbjéből
    user.bots = user.bots.filter((id) => id !== botId);
    await user.save();
    return NextResponse.json(
      { message: "Bot sikeresen törölve" },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error deleting bot:", err);
    return NextResponse.json(
      { error: "Hiba történt a bot törlése során" },
      { status: 500 }
    );
  }
};
