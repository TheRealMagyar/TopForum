import connect from "@/utils/db";
import Votes from "@/models/votes";
import { NextResponse } from "next/server";

export const GET = async (request) => {
  await connect();

  try {
    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get("limit")) || 10;
    const lastDate = url.searchParams.get("lastDate");

    let query = {};
    if (lastDate) {
      query.startingDate = { $lt: new Date(lastDate) };
    }

    const votes = await Votes.find(query)
      .sort({ startingDate: -1 }) // Csökkenő sorrend a startingDate szerint
      .limit(limit);

    return new NextResponse(JSON.stringify(votes), { status: 200 });
  } catch (err) {
    console.error("Hiba a szavazatok lekérése közben:", err);
    return new NextResponse(
      JSON.stringify({ message: "Hiba történt a szavazatok lekérése közben" }),
      { status: 500 }
    );
  }
};
