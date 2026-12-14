// src/app/api/forum/messages/get/route.js
import Category from "@/models/category";
import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { verifyAndUpgradeApiKey } from "@/utils/secrets";

export const GET = async (request) => {
  await connect();

  // Try to get NextAuth session
  const session = await getServerSession(authOptions);
  let user;

  // Check for API key authentication if no session
  if (!session) {
    const url = new URL(request.url);
    const clientID = url.searchParams.get("clientID");
    const apiKey = url.searchParams.get("apiKey");

    if (!clientID || !apiKey) {
      return new NextResponse("Missing clientID or apiKey", { status: 401 });
    }

    // Find bot user by clientID
    user = await User.findOne({ _id: clientID, isBot: true });
    if (!user) {
      return new NextResponse("Invalid clientID or not a bot", { status: 401 });
    }

    if (!(await verifyAndUpgradeApiKey(user, apiKey))) {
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
  } else {
    // Use session-based authentication
    user = await User.findById(session.user.id);
    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }
  }

  try {
    const url = new URL(request.url);
    const categoryId = url.searchParams.get("categoryId");
    const roomId = url.searchParams.get("roomId");

    if (!categoryId || !roomId) {
      return new NextResponse("Missing categoryId or roomId", { status: 400 });
    }

    // Check if user is muted
    if (user.muteEnds && new Date(user.muteEnds) > new Date()) {
      return new NextResponse("You are muted and cannot access messages", {
        status: 403,
      });
    }

    // Fetch category with specified room
    const categoryDoc = await Category.findOne(
      { _id: categoryId, "rooms._id": roomId },
      { "rooms.$": 1 }
    ).lean();

    if (!categoryDoc) {
      return new NextResponse("Category or Room not found", { status: 404 });
    }

    const room = categoryDoc.rooms[0];
    if (!room) {
      return new NextResponse("Room not found", { status: 404 });
    }

    // Aggregate messages with user info
    const messages = await Category.aggregate([
      { $match: { _id: categoryDoc._id } },
      { $unwind: "$rooms" },
      { $match: { "rooms._id": room._id } },
      {
        $project: {
          messages: { $slice: ["$rooms.messages", -30] }, // Last 15 messages
        },
      },
      { $unwind: "$messages" },
      {
        $lookup: {
          from: "users",
          localField: "messages.sender",
          foreignField: "_id",
          as: "senderInfo",
        },
      },
      {
        $unwind: "$senderInfo",
      },
      {
        $project: {
          _id: "$messages._id",
          text: "$messages.text",
          sender: "$senderInfo.name",
          userId: "$messages.sender",
          ratings: "$messages.ratings",
          createdAt: "$messages.createdAt",
          attachments: "$messages.attachments",
          role: "$senderInfo.role",
          image: "$senderInfo.image",
          banner: "$senderInfo.banner",
        },
      },
    ]);

    return NextResponse.json(messages, { status: 200 });
  } catch (err) {
    console.error("Error fetching messages:", err);
    return new NextResponse("Error fetching messages", { status: 500 });
  }
};
