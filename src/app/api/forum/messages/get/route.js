import Category from "@/models/category";
import connect from "@/utils/db";
import { NextResponse } from "next/server";

export const GET = async (request) => {
  await connect();

  try {
    const url = new URL(request.url);
    const categoryId = url.searchParams.get("categoryId");
    const roomId = url.searchParams.get("roomId");

    if (!categoryId || !roomId) {
      return new NextResponse("Missing categoryId or roomId", { status: 400 });
    }

    // Kategória lekérdezése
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

    // Üzenetek lekérése aggregációval, profilkép hozzáadásával
    const messages = await Category.aggregate([
      { $match: { _id: categoryDoc._id } },
      { $unwind: "$rooms" },
      { $match: { "rooms._id": room._id } },
      {
        $project: {
          messages: { $slice: ["$rooms.messages", -15] }, // Utolsó 15 üzenet
        },
      },
      { $unwind: "$messages" }, // Üzenetek kibontása
      {
        $lookup: {
          from: "users", // A User kollekció neve (ellenőrizd, hogy "users" a helyes név)
          localField: "messages.sender",
          foreignField: "_id",
          as: "senderInfo",
        },
      },
      {
        $unwind: "$senderInfo", // Kibontjuk a senderInfo-t
      },
      {
        $project: {
          _id: "$messages._id",
          text: "$messages.text",
          sender: "$senderInfo.name", // Felhasználó neve
          userId: "$messages.sender", // Felhasználó ID-ja
          ratings: "$messages.ratings", // Ratings tömb
          createdAt: "$messages.createdAt",
          attachments: "$messages.attachments", // attachemtns
          role: "$senderInfo.role", // Felhasználó szerepköre
          image: "$senderInfo.image", // Felhasználó profilképe
          banner: "$senderInfo.banner", // Felhasználó bannerje
        },
      },
    ]);

    return NextResponse.json(messages, { status: 200 });
  } catch (err) {
    console.error("Error fetching messages:", err);
    return new NextResponse("Error fetching messages", { status: 500 });
  }
};
