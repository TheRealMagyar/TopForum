// pages/api/leaderboard/point/get/route.js

import { NextResponse } from "next/server";
import { getUserPoints } from "@/scripts/getPoints"; // Importáljuk az új függvényt

export const POST = async (request) => {
  try {
    const { userId } = await request.json();

    // Validate input
    if (!userId) {
      return new NextResponse("userId is required", {
        status: 400,
      });
    }

    // Hívjuk meg a lib-ből a függvényt
    const result = await getUserPoints(userId);

    return new NextResponse(
      JSON.stringify({
        message: "Points retrieved successfully",
        user: {
          id: result.id,
          points: result.points,
        },
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error("Error retrieving points:", err);
    return new NextResponse(err.message || "Error retrieving user points", {
      status: err.status || 500,
    });
  }
};
