import connect from "@/utils/db";
import Votes from "@/models/votes";
import { NextResponse } from "next/server";

// POST - Új szavazás létrehozása
export const POST = async (request) => {
  try {
    const data = await request.json();

    // Ellenőrizzük, hogy minden kötelező mező létezik
    const requiredFields = [
      "creatorId",
      "type",
      "yes",
      "startingDate",
      "endingDate",
    ];
    for (const field of requiredFields) {
      if (!data[field]) {
        return new NextResponse(
          JSON.stringify({ message: `Missing field: ${field}` }),
          { status: 400 }
        );
      }
    }

    await connect();

    const newVote = new Votes({
      creatorId: data.creatorId,
      type: data.type,
      yes: data.yes || [],
      no: data.no || [],
      startingDate: new Date(data.startingDate),
      endingDate: new Date(data.endingDate),
      param1: data.param1 || null,
      param2: data.param2 || null,
      param3: data.param3 || null,
      param4: data.param4 || null,
      param5: data.param5 || null,
    });

    await newVote.save();

    return new NextResponse(
      JSON.stringify({ message: "Vote created successfully", vote: newVote }),
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error("Error creating vote:", error);
    return new NextResponse(
      JSON.stringify({ message: "Error creating vote" }),
      { status: 500 }
    );
  }
};
