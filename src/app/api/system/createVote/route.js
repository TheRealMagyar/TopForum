import connect from "@/utils/db";
import Votes from "@/models/votes";
import { NextResponse } from "next/server";
import axios from "axios";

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

    // Típus-specifikus ellenőrzések
    const voteType = data.type;
    if (voteType === "addEmoji") {
      if (!data.param1 || !data.param3) {
        // param1: név, param3: URL
        return new NextResponse(
          JSON.stringify({ message: "Hiányzik az emoji neve vagy URL-je" }),
          { status: 400 }
        );
      }
    } else if (voteType === "deleteEmoji") {
      if (!data.param3) {
        // param3: emoji ID
        return new NextResponse(
          JSON.stringify({ message: "Hiányzik az emoji ID" }),
          { status: 400 }
        );
      }
    }

    // Indoklás (param2) ellenőrzése minden típushoz
    if (!data.param2) {
      return new NextResponse(
        JSON.stringify({ message: "Hiányzik az indoklás (param2)" }),
        { status: 400 }
      );
    }

    await connect();

    const newVote = new Votes({
      creatorId: data.creatorId,
      type: voteType,
      yes: data.yes || [],
      no: data.no || [],
      startingDate: new Date(data.startingDate),
      endingDate: new Date(data.endingDate),
      param1: data.param1 || null, // addEmoji: emoji neve
      param2: data.param2 || null, // Indoklás
      param3: data.param3 || null, // addEmoji: URL, deleteEmoji: emoji ID
      param4: data.param4 || null,
      param5: data.param5 || null,
    });

    // Socket szerver URL generálása környezeti változókból
    const socketHost = process.env.SOCKET_HOST || "localhost";
    const socketPort = process.env.SOCKET_PORT || "3002";
    const socketProtocol =
      process.env.SOCKET_USE_SSL === "true" ? "https" : "http";
    const socketUrl = `${socketProtocol}://${socketHost}:${socketPort}/create-modVote`;

    await axios.post(socketUrl, newVote.toJSON());

    await newVote.save();

    return new NextResponse(
      JSON.stringify({
        message: "Szavazás sikeresen létrehozva",
        vote: newVote,
      }),
      { status: 201 }
    );
  } catch (error) {
    console.error("Hiba a szavazás létrehozása során:", error);
    return new NextResponse(
      JSON.stringify({ message: "Hiba a szavazás létrehozása során" }),
      { status: 500 }
    );
  }
};
