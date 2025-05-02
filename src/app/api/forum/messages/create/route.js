// src/app/api/forum/messages/create/route.js
import Message from "@/models/message";
import Category from "@/models/category";
import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import axios from "axios";
import { addPoints } from "@/scripts/addPoint";
import { addXp } from "@/scripts/addXp";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const POST = async (request) => {
  await connect();

  // Parse the request body once
  const body = await request.json();
  const { clientID, apiKey, categoryId, roomId, text, attachment } = body;

  // Try to get NextAuth session
  const session = await getServerSession(authOptions);
  let userId, sender, user;

  // Check for API key authentication if no session
  if (!session) {
    if (!clientID || !apiKey) {
      return new NextResponse("Missing clientID or apiKey", { status: 401 });
    }

    // Find bot user by clientID (assuming clientID is the bot's _id)
    user = await User.findOne({ _id: clientID, isBot: true });
    if (!user) {
      return new NextResponse("Invalid clientID or not a bot", { status: 401 });
    }

    // Verify API key (direct comparison since apiKey is plaintext)
    if (apiKey !== user.apiKey) {
      return new NextResponse("Invalid apiKey", { status: 401 });
    }

    // Rate limiting for bots (1 request per second)
    const minIntervalMs = 1000; // 1 second
    const now = new Date();
    const lastRequest = user.lastRequest ? new Date(user.lastRequest) : null;

    if (lastRequest && now - lastRequest < minIntervalMs) {
      return new NextResponse(
        "Rate limit exceeded: 1 request per second allowed",
        {
          status: 429,
          headers: { "Retry-After": "1" },
        }
      );
    }

    // Update lastRequest timestamp
    user.lastRequest = now;
    await user.save();

    userId = user._id;
    sender = user.name;
  } else {
    // Use session-based authentication
    userId = session.user.id;
    sender = session.user.name;
    user = await User.findById(userId);
    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }
  }

  try {
    if (!text && !attachment) {
      return new NextResponse("Wrong parameters", { status: 403 });
    }

    if (user.muteEnds && new Date(user.muteEnds) > new Date()) {
      return new NextResponse("You are muted and cannot send messages", {
        status: 403,
      });
    }

    const categoryDoc = await Category.findById(categoryId);
    if (!categoryDoc) {
      return new NextResponse("Category not found", { status: 404 });
    }

    const roomDoc = categoryDoc.rooms.id(roomId);
    if (!roomDoc) {
      return new NextResponse("Room not found", { status: 404 });
    }

    const newMessage = new Message({
      text,
      sender: userId,
      attachments: attachment ? [attachment] : [],
    });

    roomDoc.messages.push(newMessage);
    await categoryDoc.save();

    const points = 1;
    const xp = Math.floor(Math.random() * 10) + 1;
    await addPoints(userId, points);
    await addXp(userId, xp);

    // Socket server URL generation
    const socketHost = process.env.SOCKET_HOST || "localhost";
    const socketPort = process.env.SOCKET_PORT || "3002";
    const socketProtocol =
      process.env.SOCKET_USE_SSL === "true" ? "https" : "http";
    const socketUrl = `${socketProtocol}://${socketHost}:${socketPort}/send-message`;

    await axios.post(socketUrl, {
      _id: newMessage._id,
      ratings: [],
      text,
      sender,
      userId,
      role: user.role,
      createdAt: Date.now(),
      roomId,
      categoryId,
      attachments: newMessage.attachments,
      image: user.image,
      banner: user.banner,
    });

    return new NextResponse("Message created successfully", { status: 201 });
  } catch (err) {
    console.error("Error sending message:", err);
    return new NextResponse("Error creating message", { status: 500 });
  }
};
