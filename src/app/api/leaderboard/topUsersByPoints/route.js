// pages/api/leaderboard/top/route.js

import { NextResponse } from "next/server";
import { getTopUsers } from "@/scripts/getTopUsers"; // Importáljuk a logikát a lib-ből

export const GET = async () => {
  try {
    // Lekérjük a top 50 felhasználót
    const topUsers = await getTopUsers(50);

    return NextResponse.json(
      {
        message: "Top users retrieved successfully",
        users: topUsers,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Error fetching leaderboard:", err);
    return new NextResponse(err.message || "Error fetching leaderboard", {
      status: err.status || 500,
    });
  }
};
