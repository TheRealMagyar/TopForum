import Message from "@/models/message";
import Category from "@/models/category";
import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import axios from "axios";

export const PUT = async (request) => {
  await connect();

  const session = await getServerSession(authOptions);
  if (!session) {
    return new NextResponse(JSON.stringify({ error: "Nincs jogosultság" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const { categoryId, roomId, messageId, text, attachment } =
      await request.json();

    if (!text && !attachment) {
      return new NextResponse(
        JSON.stringify({ error: "Üzenet szövege vagy csatolmány szükséges" }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }

    const categoryDoc = await Category.findById(categoryId);
    if (!categoryDoc) {
      return new NextResponse(
        JSON.stringify({ error: "Kategória nem található" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    const roomDoc = categoryDoc.rooms.id(roomId);
    if (!roomDoc) {
      return new NextResponse(
        JSON.stringify({ error: "Szoba nem található" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    const message = roomDoc.messages.id(messageId);
    if (!message) {
      return new NextResponse(
        JSON.stringify({ error: "Üzenet nem található" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    const currentUser = await User.findById(session.user.id);
    const isSender = currentUser._id.toString() === message.sender.toString();
    const isAdmin = currentUser.role >= 1;

    if (!isSender && !isAdmin) {
      return new NextResponse(
        JSON.stringify({ error: "Hozzáférés megtagadva" }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }

    if (currentUser.muteEnds && new Date(currentUser.muteEnds) > new Date()) {
      return new NextResponse(
        JSON.stringify({ error: "Némítva vagy, nem módosíthatsz üzenetet" }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }

    if (text) {
      message.text = text;
    }
    if (attachment) {
      message.attachments = [attachment];
    } else {
      message.attachments = [];
    }

    await categoryDoc.save();

    const socketHost = process.env.SOCKET_HOST || "localhost";
    const socketPort = process.env.SOCKET_PORT || "3002";
    const socketProtocol =
      process.env.SOCKET_USE_SSL === "true" ? "https" : "http";
    const socketUrl = `${socketProtocol}://${socketHost}:${socketPort}/update-message`;

    await axios.post(socketUrl, {
      _id: message._id,
      ratings: message.ratings || [],
      text: message.text,
      sender: currentUser.name,
      userId: currentUser._id,
      role: currentUser.role,
      roomId,
      attachments: message.attachments || [],
      image: currentUser.image,
      banner: currentUser.banner,
      updatedAt: Date.now(),
    });

    return new NextResponse(
      JSON.stringify({ message: "Üzenet sikeresen módosítva" }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("Hiba az üzenet módosítása során:", err.stack);
    return new NextResponse(
      JSON.stringify({ error: "Hiba történt az üzenet módosításakor" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
};
