import Category from "@/models/category";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import mongoose from "@/utils/mongoose-shim";

export const GET = async (request) => {
  await connect();

  try {
    const url = new URL(request.url);
    const categoryId = url.searchParams.get("categoryId");
    const roomId = url.searchParams.get("roomId");
    const lastMessageDate = url.searchParams.get("lastMessageDate");

    // Validate inputs
    if (!categoryId || !roomId) {
      return new NextResponse("Missing categoryId or roomId", { status: 400 });
    }

    // Validate ObjectId
    if (
      !mongoose.isValidObjectId(categoryId) ||
      !mongoose.isValidObjectId(roomId)
    ) {
      return new NextResponse("Invalid categoryId or roomId format", {
        status: 400,
      });
    }

    // Validate lastMessageDate
    let parsedLastMessageDate = null;
    if (lastMessageDate) {
      parsedLastMessageDate = new Date(lastMessageDate);
      if (isNaN(parsedLastMessageDate)) {
        return new NextResponse("Invalid lastMessageDate format", {
          status: 400,
        });
      }
    }

    // Find category and room
    const categoryDoc = await Category.findOne(
      {
        _id: new mongoose.Types.ObjectId(categoryId),
        "rooms._id": new mongoose.Types.ObjectId(roomId),
      },
      { "rooms.$": 1 }
    ).lean();

    if (!categoryDoc) {
      return new NextResponse("Category or Room not found", { status: 404 });
    }

    const room = categoryDoc.rooms[0];
    if (!room) {
      return new NextResponse("Room not found", { status: 404 });
    }

    // Unified aggregation pipeline
    const messagesPipeline = [
      { $match: { _id: new mongoose.Types.ObjectId(categoryId) } },
      { $unwind: "$rooms" },
      { $match: { "rooms._id": new mongoose.Types.ObjectId(roomId) } },
      {
        $unwind: { path: "$rooms.messages", preserveNullAndEmptyArrays: true },
      },
      parsedLastMessageDate
        ? {
            $match: {
              "rooms.messages.createdAt": { $lt: parsedLastMessageDate },
            },
          }
        : {},
      {
        $lookup: {
          from: "users",
          localField: "rooms.messages.sender",
          foreignField: "_id",
          as: "senderInfo",
        },
      },
      { $unwind: { path: "$senderInfo", preserveNullAndEmptyArrays: true } },
      {
        $match: {
          "rooms.messages": { $exists: true }, // Csak létező üzeneteket adjunk vissza
        },
      },
      {
        $project: {
          _id: "$rooms.messages._id",
          text: "$rooms.messages.text",
          sender: { $ifNull: ["$senderInfo.name", "Unknown"] },
          userId: "$rooms.messages.sender",
          ratings: "$rooms.messages.ratings",
          createdAt: "$rooms.messages.createdAt",
          attachments: "$rooms.messages.attachments",
          role: { $ifNull: ["$senderInfo.role", 0] },
          image: "$senderInfo.image",
          banner: "$senderInfo.banner",
        },
      },
      { $sort: { createdAt: -1 } },
      { $limit: 10 },
    ];

    const messages = await Category.aggregate(messagesPipeline);

    // Ha nincs üzenet, üres tömböt adunk vissza
    return NextResponse.json(messages.length > 0 ? messages.reverse() : [], {
      status: 200,
    });
  } catch (err) {
    console.error("Error fetching messages:", err);
    return new NextResponse(`Error fetching messages: ${err.message}`, {
      status: 500,
    });
  }
};
