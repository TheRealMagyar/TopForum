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
    const query = url.searchParams.get("query");

    // Naplózzuk a beérkező paramétereket
    console.log("GET /api/forum/messages/search params:", {
      categoryId,
      roomId,
      query,
    });

    // Validate inputs
    if (!categoryId || !roomId || !query) {
      console.error("Missing categoryId, roomId, or query");
      return new NextResponse("Missing categoryId, roomId, or query", {
        status: 400,
      });
    }

    // Validate ObjectId
    if (
      !mongoose.isValidObjectId(categoryId) ||
      !mongoose.isValidObjectId(roomId)
    ) {
      console.error("Invalid ObjectId format:", { categoryId, roomId });
      return new NextResponse("Invalid categoryId or roomId format", {
        status: 400,
      });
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
      console.error("Category or Room not found:", { categoryId, roomId });
      return new NextResponse("Category or Room not found", { status: 404 });
    }

    const room = categoryDoc.rooms[0];
    if (!room) {
      console.error("Room not found:", { roomId });
      return new NextResponse("Room not found", { status: 404 });
    }

    // Aggregation pipeline for searching messages
    const searchPipeline = [
      { $match: { _id: new mongoose.Types.ObjectId(categoryId) } },
      { $unwind: "$rooms" },
      { $match: { "rooms._id": new mongoose.Types.ObjectId(roomId) } },
      { $unwind: "$rooms.messages" },
      {
        $match: {
          "rooms.messages.text": { $regex: query, $options: "i" }, // Case-insensitive search
        },
      },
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
      { $limit: 20 }, // Limit to 20 results for performance
    ];

    const messages = await Category.aggregate(searchPipeline);

    return NextResponse.json(messages.reverse(), { status: 200 });
  } catch (err) {
    console.error("Error searching messages:", err.message);
    return new NextResponse(`Error searching messages: ${err.message}`, {
      status: 500,
    });
  }
};
