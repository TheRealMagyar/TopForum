import connect from "@/utils/db";
import Votes from "@/models/votes";
import { NextResponse } from "next/server";

export const GET = async (request) => {
  await connect();

  try {
    // Aggregációval számoljuk meg MongoDB oldalon
    const result = await Votes.aggregate([
      {
        $match: {
          isActive: true, // Csak az aktív szavazások szűrése
        },
      },
      {
        $count: "activeCount", // Megszámolja az illeszkedő dokumentumokat
      },
    ]);

    // Ha nincs találat, 0-t adunk vissza
    const activeVotesCount = result.length > 0 ? result[0].activeCount : 0;

    return new NextResponse(JSON.stringify({ count: activeVotesCount }), {
      status: 200,
    });
  } catch (err) {
    console.error("Hiba az aktív szavazatok számának lekérése közben:", err);
    return new NextResponse(
      JSON.stringify({
        message: "Hiba történt az aktív szavazatok lekérése közben",
      }),
      { status: 500 }
    );
  }
};
