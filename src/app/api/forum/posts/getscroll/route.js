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

    if (!categoryId || !roomId) {
      return new NextResponse("Missing categoryId or roomId", { status: 400 });
    }

    const pipeline = [
      { $match: { _id: new mongoose.Types.ObjectId(categoryId) } },
      { $unwind: "$rooms" },
      { $match: { "rooms._id": new mongoose.Types.ObjectId(roomId) } },
      { $unwind: "$rooms.messages" },
      {
        $addFields: {
          "rooms.messages.totalVotes": {
            $sum: "$rooms.messages.ratings.rating",
          },
        },
      },
    ];

    if (lastMessageDate) {
      pipeline.push({
        $match: {
          "rooms.messages.createdAt": { $lt: new Date(lastMessageDate) },
        },
      });
    }

    pipeline.push({ $sort: { "rooms.messages.createdAt": -1 } });
    pipeline.push({ $limit: 10 });

    pipeline.push({
      $project: {
        _id: "$rooms.messages._id",
        text: "$rooms.messages.text",
        sender: "$rooms.messages.sender",
        ratings: "$rooms.messages.ratings",
        createdAt: "$rooms.messages.createdAt",
        totalVotes: "$rooms.messages.totalVotes",
        attachments: "$rooms.messages.attachments", // attachemtns
      },
    });

    const messages = await Category.aggregate(pipeline);

    return NextResponse.json(messages, { status: 200 });
  } catch (err) {
    console.error("Error fetching scroll posts:", err);
    return new NextResponse("Error fetching scroll posts", { status: 500 });
  }
};
