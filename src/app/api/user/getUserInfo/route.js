// src/app/api/user/getUserInfo/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/utils/db";
import User from "@/models/user";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { verifyAndUpgradeApiKey } from "@/utils/secrets";

export async function POST(request) {
  try {
    // Csatlakozás az adatbázishoz
    await dbConnect();

    // Parse the request body
    const body = await request.json();
    const { userId, clientID, apiKey } = body;

    // Try to get NextAuth session
    const session = await getServerSession(authOptions);
    let currentUserId, currentUser;

    // If session exists, use session-based authentication
    if (session) {
      currentUserId = session.user.id;
      currentUser = await User.findById(currentUserId);
      if (!currentUser) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
    } else {
      // If no session, require clientID and apiKey for bot authentication
      if (!clientID || !apiKey) {
        return NextResponse.json(
          { error: "Missing clientID or apiKey" },
          { status: 401 }
        );
      }

      // Find bot user by clientID
      currentUser = await User.findOne({ _id: clientID, isBot: true });
      if (!currentUser) {
        return NextResponse.json(
          { error: "Invalid clientID or not a bot" },
          { status: 401 }
        );
      }

      // Verify API key
      if (!(await verifyAndUpgradeApiKey(currentUser, apiKey))) {
        return NextResponse.json({ error: "Invalid apiKey" }, { status: 401 });
      }

      // Rate limiting for bots (1 request per second)
      const minIntervalMs = 1000;
      const now = new Date();
      const lastRequest = currentUser.lastRequest
        ? new Date(currentUser.lastRequest)
        : null;

      if (lastRequest && now - lastRequest < minIntervalMs) {
        return NextResponse.json(
          { error: "Rate limit exceeded: 1 request per second allowed" },
          {
            status: 429,
            headers: { "Retry-After": "1" },
          }
        );
      }

      // Update lastRequest timestamp
      currentUser.lastRequest = now;
      await currentUser.save();

      currentUserId = currentUser._id;
    }

    // Validate userId
    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    // Felhasználó keresése adatbázisban
    const user = await User.findById(userId).select(
      "name image banner role isBot bots bio interests banEnds muteEnds warns xp points"
    );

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
      isBot: user.isBot,
      bots: user.bots,
      bio: user.bio,
      interests: user.interests,
      banEnds: user.banEnds,
      muteEnds: user.muteEnds,
      warns: user.warns,
    });
  } catch (error) {
    console.error("Hiba a felhasználó adatainak lekérése során:", error);
    return NextResponse.json(
      { error: "Hiba történt a felhasználó adatainak lekérésekor" },
      { status: 500 }
    );
  }
}
