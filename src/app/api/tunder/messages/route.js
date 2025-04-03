import TunderRoom from "@/models/tunderRoom";
import TunderMessage from "@/models/tunderMessages";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import axios from "axios";

// GET - Üzenetek lekérése adott szobához (paginációval)
export const GET = async (request) => {
  await connect();

  const { searchParams } = new URL(request.url);
  const roomId = searchParams.get("roomId");
  const before = searchParams.get("before"); // Opcionális: a before dátum előtti üzenetek

  if (!roomId) {
    return new NextResponse(
      JSON.stringify({ error: "Missing roomId parameter" }),
      { status: 400 }
    );
  }

  try {
    let pipeline = [
      { $match: { _id: new mongoose.Types.ObjectId(roomId) } },
      { $unwind: { path: "$messages", preserveNullAndEmptyArrays: true } },
    ];

    if (before) {
      // Ha van before paraméter, szűrjük a createdAt < before üzeneteket
      pipeline.push({
        $match: { "messages.createdAt": { $lt: new Date(before) } },
      });
    }

    pipeline = pipeline.concat([
      { $sort: { "messages.createdAt": -1 } }, // Csökkenő sorrend (legutóbbi elöl)
      { $limit: 40 }, // Csak 40 üzenet
      {
        $lookup: {
          from: "users",
          localField: "messages.sender",
          foreignField: "_id",
          as: "senderInfo",
        },
      },
      {
        $unwind: { path: "$senderInfo", preserveNullAndEmptyArrays: true },
      },
      {
        $project: {
          _id: "$messages._id",
          text: "$messages.text",
          name: "$senderInfo.name",
          userId: "$messages.sender",
          createdAt: "$messages.createdAt",
        },
      },
    ]);

    const messages = await TunderRoom.aggregate(pipeline);

    // Fordított sorrendben adjuk vissza (legkorábbi elöl)
    return NextResponse.json(messages.length ? messages.reverse() : [], {
      status: 200,
    });
  } catch (err) {
    console.error("Error fetching messages:", err);
    return new NextResponse(
      JSON.stringify({ error: "Error fetching messages" }),
      { status: 500 }
    );
  }
};

// POST - Új üzenet mentése
export const POST = async (request) => {
  await connect();

  try {
    const { text, sender, roomId, name } = await request.json();

    if (!text || !sender || !roomId) {
      return new NextResponse(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400 }
      );
    }

    const room = await TunderRoom.findById(roomId);

    if (!room) {
      return new NextResponse(JSON.stringify({ error: "Room not found" }), {
        status: 404,
      });
    }

    const newMessage = new TunderMessage({ text, sender });

    // Socket szerver URL generálása környezeti változókból
    const socketHost = process.env.SOCKET_HOST || "localhost";
    const socketPort = process.env.SOCKET_PORT || "3002";
    const socketProtocol =
      process.env.SOCKET_USE_SSL === "true" ? "https" : "http";
    const socketUrl = `${socketProtocol}://${socketHost}:${socketPort}/send-tunder-message`; //

    // Axios POST kérés a socket szerverhez
    await axios.post(socketUrl, {
      _id: newMessage._id.toString(),
      text,
      sender,
      name: name || "Unknown",
      createdAt: newMessage.createdAt,
      roomId,
    });

    room.messages.push(newMessage);
    await room.save();

    return NextResponse.json(
      { message: "Message saved successfully" },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return new NextResponse(JSON.stringify({ error: "Error saving message" }), {
      status: 500,
    });
  }
};
