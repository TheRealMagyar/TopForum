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
    const sort = url.searchParams.get("sort") || "new";
    const timeFilter = url.searchParams.get("timeFilter") || "all";
    const searchTerm = url.searchParams.get("searchTerm") || "";

    if (!categoryId || !roomId) {
      return new NextResponse("Hiányzó categoryId vagy roomId", {
        status: 400,
      });
    }

    if (
      !mongoose.Types.ObjectId.isValid(categoryId) ||
      !mongoose.Types.ObjectId.isValid(roomId)
    ) {
      return new NextResponse("Érvénytelen categoryId vagy roomId", {
        status: 400,
      });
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
      {
        $lookup: {
          from: "users",
          localField: "rooms.messages.sender",
          foreignField: "_id",
          as: "senderInfo",
        },
      },
      { $unwind: "$senderInfo" },
      {
        $project: {
          _id: "$rooms.messages._id",
          text: "$rooms.messages.text",
          sender: "$senderInfo.name",
          userId: "$rooms.messages.sender",
          ratings: "$rooms.messages.ratings",
          createdAt: "$rooms.messages.createdAt",
          totalVotes: "$rooms.messages.totalVotes",
          role: "$senderInfo.role",
          image: "$senderInfo.image",
          attachments: "$rooms.messages.attachments", // attachemtns
        },
      },
    ];

    // Időszűrő alkalmazása
    if (timeFilter !== "all") {
      const timeThreshold = new Date();
      if (timeFilter === "24h") {
        timeThreshold.setHours(timeThreshold.getHours() - 24);
      } else if (timeFilter === "1w") {
        timeThreshold.setDate(timeThreshold.getDate() - 7);
      }
      pipeline.push({
        $match: { createdAt: { $gte: timeThreshold } },
      });
    }

    // Keresési feltétel alkalmazása
    if (searchTerm) {
      pipeline.push({
        $match: { text: { $regex: searchTerm, $options: "i" } },
      });
    }

    // Rendezés alkalmazása
    if (sort === "new") {
      pipeline.push({ $sort: { createdAt: -1 } });
      pipeline.push({ $limit: 15 });
    } else if (sort === "top") {
      pipeline.push({ $sort: { totalVotes: -1, createdAt: -1 } });
      pipeline.push({ $limit: 100 });
    }

    // Korlátozás az utolsó 15 üzenetre

    const messages = await Category.aggregate(pipeline);
    return NextResponse.json(messages, { status: 200 });
  } catch (err) {
    console.error("Hiba az üzenetek lekérdezésekor:", err);
    return new NextResponse("Hiba az üzenetek lekérdezésekor", { status: 500 });
  }
};
