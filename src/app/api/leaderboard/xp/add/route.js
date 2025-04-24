// pages/api/leaderboard/point/add/route.js

import { NextResponse } from "next/server";
import { addXp } from "@/scripts/addXp"; // Importáljuk a reusable függvényt

export const POST = async (request) => {
  try {
    const { userId, Xp } = await request.json();

    // Validate input (ezt megtartjuk az API szintjén is, de a lib-ben is van ellenőrzés)
    if (!userId || typeof Xp !== "number") {
      return new NextResponse("userId and Xp (number) are required", {
        status: 400,
      });
    }

    // Hívjuk meg a lib-ből a függvényt
    const result = await addXp(userId, Xp);

    return new NextResponse(
      JSON.stringify({
        message: "Xp added successfully",
        user: {
          id: result.id,
          Xp: result.Xp,
        },
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error("Error adding Xp:", err);
    return new NextResponse(err.message || "Error adding Xp to user", {
      status: err.status || 500,
    });
  }
};
