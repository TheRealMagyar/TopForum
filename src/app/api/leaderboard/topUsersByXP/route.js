// src/app/api/leaderboard/top-xp/route.js
import { NextResponse } from "next/server";
import dbConnect from "@/utils/db";
import User from "@/models/user";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { getTopUsersByXp } from "@/scripts/getTopUsersByXp";
import { verifyAndUpgradeApiKey } from "@/utils/secrets";

export async function GET(request) {
  try {
    // Csatlakozás az adatbázishoz
    await dbConnect();

    // Try to get NextAuth session
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized: No session found" },
        { status: 401 }
      );
    }

    const currentUserId = session.user.id;
    const currentUser = await User.findById(currentUserId);
    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Query paraméterek kezelése
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit")) || 50;
    const maxLimit = 50;
    const parsedLimit = Math.min(limit, maxLimit);

    if (parsedLimit < 1) {
      return NextResponse.json(
        { error: "Invalid limit value" },
        { status: 400 }
      );
    }

    // Lekérjük a top felhasználókat XP alapján a meglévő getTopUsersByXp függvénnyel
    const topUsers = await getTopUsersByXp(parsedLimit);

    console.log("Top users by XP:", topUsers);
    return NextResponse.json(
      {
        message: "Top users by XP retrieved successfully",
        users: topUsers,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Hiba az XP ranglista lekérése során:", error);
    return NextResponse.json(
      { error: "Hiba történt az XP ranglista lekérésekor" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    // Csatlakozás az adatbázishoz
    await dbConnect();

    // Parse the request body
    const body = await request.json();
    const { clientID, apiKey, limit = 50 } = body;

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

    // Validate limit
    const maxLimit = 50;
    const parsedLimit = Math.min(parseInt(limit) || 50, maxLimit);
    if (parsedLimit < 1) {
      return NextResponse.json(
        { error: "Invalid limit value" },
        { status: 400 }
      );
    }

    // Lekérjük a top felhasználókat XP alapján a meglévő getTopUsersByXp függvénnyel
    const topUsers = await getTopUsersByXp(parsedLimit);

    console.log("Top users by XP:", topUsers);
    return NextResponse.json(
      {
        message: "Top users by XP retrieved successfully",
        users: topUsers,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Hiba az XP ranglista lekérése során:", error);
    return NextResponse.json(
      { error: "Hiba történt az XP ranglista lekérésekor" },
      { status: 500 }
    );
  }
}
