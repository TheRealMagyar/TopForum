import dbConnect from "@/utils/db";
import TunderRoom from "@/models/tunderRoom";
import User from "@/models/user";
import axios from "axios";

export async function POST(req) {
  await dbConnect();

  const { userId1, userId2 } = await req.json();

  if (!userId1 || !userId2) {
    return new Response(JSON.stringify({ error: "Missing user IDs" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    // Ellenőrizzük, hogy már létezik-e ilyen szoba
    const existingRoom = await TunderRoom.findOne({
      users: { $all: [userId1, userId2] },
    });

    if (existingRoom) {
      return new Response(JSON.stringify({ message: "Room already exists" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Felhasználók nevének lekérdezése
    const user1 = await User.findById(userId1).select("name"); // Csak a name mezőt kérjük
    const user2 = await User.findById(userId2).select("name");

    if (!user1 || !user2) {
      return new Response(
        JSON.stringify({ error: "One or both users not found" }),
        {
          status: 404,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Új szoba létrehozása
    const newRoom = new TunderRoom({
      users: [userId1, userId2],
      messages: [],
      expires: Date.now() + 48 * 60 * 60 * 1000, // 48 óra
    });
    await newRoom.save();

    // Socket szerver URL generálása környezeti változókból
    const socketHost = process.env.SOCKET_HOST || "localhost";
    const socketPort = process.env.SOCKET_PORT || "3002";
    const socketProtocol =
      process.env.SOCKET_USE_SSL === "true" ? "https" : "http";
    const socketUrl = `${socketProtocol}://${socketHost}:${socketPort}/new-match`; //

    // Axios POST kérés a felhasználók nevével
    await axios.post(socketUrl, {
      _id: newRoom._id.toString(),
      users: [
        { id: userId1, name: user1.name },
        { id: userId2, name: user2.name },
      ],
      createdAt: newRoom.createdAt,
      expires: Date.now() + 48 * 60 * 60 * 1000,
      messages: [],
    });

    // Hozzáadjuk a szoba ID-ját mindkét felhasználóhoz
    await User.updateOne(
      { _id: userId1 },
      { $push: { "tunder.roomIDs": newRoom._id.toString() } }
    );
    await User.updateOne(
      { _id: userId2 },
      { $push: { "tunder.roomIDs": newRoom._id.toString() } }
    );

    return new Response(
      JSON.stringify({ message: "Room created and added to users" }),
      { status: 201, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: "Server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
