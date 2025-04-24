// pages/api/leaderboard/top-xp/route.js

import { NextResponse } from "next/server";
import { getTopUsersByXp } from "@/scripts/getTopUsersByXp";

export const GET = async () => {
  try {
    // Lekérjük a top 50 felhasználót XP alapján
    const topUsers = await getTopUsersByXp();

    console.log("Top users by XP:", topUsers);
    return NextResponse.json(
      {
        message: "Top users by XP retrieved successfully",
        users: topUsers,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error fetching XP leaderboard:", err);
    return new NextResponse(err.message || "Error fetching XP leaderboard", {
      status: err.status || 500,
    });
  }
};
