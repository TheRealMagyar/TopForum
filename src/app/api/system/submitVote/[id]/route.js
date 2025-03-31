import connect from "@/utils/db";
import Votes from "@/models/votes";
import { NextResponse } from "next/server";

export const PUT = async (request, context) => {
  try {
    const params = await context.params;
    // Ellenőrizzük, hogy van-e ID
    if (!params?.id) {
      return new NextResponse(JSON.stringify({ message: "Missing vote ID" }), {
        status: 400,
      });
    }

    // Közvetlenül használhatjuk a params.id-t, mert már fel van oldva
    const id = params.id;
    const { userId, voteType } = await request.json();

    // Ellenőrizzük a bemeneteket
    if (!userId || !voteType || !["yes", "no"].includes(voteType)) {
      return new NextResponse(
        JSON.stringify({ message: "Missing or invalid voteType/userId" }),
        { status: 400 }
      );
    }

    // Csatlakozás az adatbázishoz
    await connect();

    // Keresés az ID alapján
    const vote = await Votes.findById(id);
    if (!vote) {
      return new NextResponse(JSON.stringify({ message: "Vote not found" }), {
        status: 404,
      });
    }

    // Ellenőrizzük, hogy a felhasználó már szavazott-e
    if (vote.yes.includes(userId) || vote.no.includes(userId)) {
      return new NextResponse(
        JSON.stringify({ message: "User has already voted" }),
        { status: 403 }
      );
    }

    // Szavazat rögzítése
    if (voteType === "yes") {
      vote.yes.push(userId);
    } else {
      vote.no.push(userId);
    }

    // Mentés
    await vote.save();

    // Sikeres válasz
    return new NextResponse(
      JSON.stringify({ message: "Vote submitted successfully", vote }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Error submitting vote:", error);
    return new NextResponse(
      JSON.stringify({ message: "Error submitting vote" }),
      { status: 500 }
    );
  }
};
