// src/app/api/forum/messages/change/route.js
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

  // Parse the request body
  const body = await request.json();
  const { clientID, apiKey, categoryId, roomId, messageId, text, attachment } =
    body;

  // Try to get NextAuth session
  const session = await getServerSession(authOptions);
  let userId, user;

  // Check for API key authentication if no session
  if (!session) {
    if (!clientID || !apiKey) {
      return new NextResponse(
        JSON.stringify({ error: "Missing clientID or apiKey" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    // Find bot user by clientID (assuming clientID is the bot's _id)
    user = await User.findOne({ _id: clientID, isBot: true });
    if (!user) {
      return new NextResponse(
        JSON.stringify({ error: "Invalid clientID or not a bot" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    // Verify API key (direct comparison since apiKey is plaintext)
    if (apiKey !== user.apiKey) {
      return new NextResponse(JSON.stringify({ error: "Invalid apiKey" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Rate limiting for bots (1 request per second)
    const minIntervalMs = 1000;
    const now = new Date();
    const lastRequest = user.lastRequest ? new Date(user.lastRequest) : null;

    if (lastRequest && now - lastRequest < minIntervalMs) {
      return new NextResponse(
        JSON.stringify({
          error: "Rate limit exceeded: 1 request per second allowed",
        }),
        {
          status: 429,
          headers: { "Content-Type": "application/json", "Retry-After": "1" },
        }
      );
    }

    // Update lastRequest timestamp
    user.lastRequest = now;
    await user.save();

    userId = user._id;
  } else {
    // Use session-based authentication
    userId = session.user.id;
    user = await User.findById(userId);
    if (!user) {
      return new NextResponse(JSON.stringify({ error: "User not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  try {
    // Validate parameters
    if (!categoryId || !roomId || !messageId || (!text && !attachment)) {
      return new NextResponse(
        JSON.stringify({ error: "Üzenet szövege vagy csatolmány szükséges" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Find category
    const categoryDoc = await Category.findById(categoryId);
    if (!categoryDoc) {
      return new NextResponse(
        JSON.stringify({ error: "Kategória nem található" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    // Find room
    const roomDoc = categoryDoc.rooms.id(roomId);
    if (!roomDoc) {
      return new NextResponse(
        JSON.stringify({ error: "Szoba nem található" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    // Find message
    const message = roomDoc.messages.id(messageId);
    if (!message) {
      return new NextResponse(
        JSON.stringify({ error: "Üzenet nem található" }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    // Check authorization
    const isSender = user._id.toString() === message.sender.toString();
    const isAdmin = user.role >= 1;
    if (!isSender && !isAdmin) {
      return new NextResponse(
        JSON.stringify({ error: "Hozzáférés megtagadva" }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }

    // Check mute status
    if (user.muteEnds && new Date(user.muteEnds) > new Date()) {
      return new NextResponse(
        JSON.stringify({ error: "Némítva vagy, nem módosíthatsz üzenetet" }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }

    // Update message
    if (text) {
      message.text = text;
    }
    if (attachment) {
      message.attachments = [attachment];
    } else {
      message.attachments = [];
    }

    // Save changes
    await categoryDoc.save();

    // Notify via socket
    const socketHost = process.env.SOCKET_HOST || "localhost";
    const socketPort = process.env.SOCKET_PORT || "3002";
    const socketProtocol =
      process.env.SOCKET_USE_SSL === "true" ? "https" : "http";
    const socketUrl = `${socketProtocol}://${socketHost}:${socketPort}/update-message`;

    await axios.post(socketUrl, {
      _id: message._id,
      ratings: message.ratings || [],
      text: message.text,
      sender: user.name,
      userId: user._id,
      role: user.role,
      roomId,
      attachments: message.attachments || [],
      image: user.image,
      banner: user.banner,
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
