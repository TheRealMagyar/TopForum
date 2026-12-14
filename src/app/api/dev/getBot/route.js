import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { isBcryptHash } from "@/utils/secrets";
export const POST = async () => {
  await connect();

  // Session lekérése
  const session = await getServerSession(authOptions);
  if (!session || !session.user || !session.user.id) {
    return NextResponse.json(
      { error: "Nem vagy bejelentkezve" },
      { status: 401 }
    );
  }

  console.log("session.user:", session.user.id);

  // Felhasználó lekérése a userId alapján
  const user = await User.findOne({ _id: session.user.id, isBot: false });
  if (!user) {
    return NextResponse.json(
      { error: "Felhasználó nem található" },
      { status: 404 }
    );
  }

  try {
    const bots = await User.find({
      _id: { $in: user.bots },
      isBot: true,
    }).select("_id name profilePic banner apiKey");
    return NextResponse.json(
      {
        bots: bots.map((bot) => ({
          id: bot._id,
          name: bot.name,
          profilePic: bot.profilePic,
          banner: bot.banner,
          apiKey: isBcryptHash(bot.apiKey) ? null : bot.apiKey,
        })),
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error fetching bots:", err);
    return NextResponse.json(
      { error: "Hiba történt a botok lekérdezése során" },
      { status: 500 }
    );
  }
};
