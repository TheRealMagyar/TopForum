// pages/api/leaderboard/point/add/route.js

import { NextResponse } from "next/server";
import { addPoints } from "@/scripts/addPoint"; // Importáljuk a reusable függvényt

export const POST = async (request) => {
  try {
    const { userId, points } = await request.json();

    // Validate input (ezt megtartjuk az API szintjén is, de a lib-ben is van ellenőrzés)
    if (!userId || typeof points !== "number") {
      return new NextResponse("userId and points (number) are required", {
        status: 400,
      });
    }

    // Hívjuk meg a lib-ből a függvényt
    const result = await addPoints(userId, points);

    return new NextResponse(
      JSON.stringify({
        message: "Points added successfully",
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
    console.error("Error adding points:", err);
    return new NextResponse(err.message || "Error adding points to user", {
      status: err.status || 500,
    });
  }
};
