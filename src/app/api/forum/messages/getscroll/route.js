import Category from "@/models/category";
import connect from "@/utils/db";
import { NextResponse } from "next/server";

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

    let messages;
    if (lastMessageDate) {
      messages = await Category.aggregate([
        { $match: { _id: categoryDoc._id } },
        { $unwind: "$rooms" },
        { $match: { "rooms._id": room._id } },
        {
          $project: {
            messages: {
              $filter: {
                input: "$rooms.messages",
                as: "msg",
                cond: { $lt: ["$$msg.createdAt", new Date(lastMessageDate)] },
              },
            },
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
        { $unwind: "$senderInfo" },
        {
          $project: {
            _id: "$messages._id",
            text: "$messages.text",
            sender: "$senderInfo.name",
            userId: "$messages.sender",
            ratings: "$messages.ratings",
            createdAt: "$messages.createdAt",
            role: "$senderInfo.role",
            image: "$senderInfo.image", // Hozzáadjuk a profilkép mezőt
            banner: "$senderInfo.banner", // Felhasználó bannerje
          },
        },
        {
          $group: {
            _id: null,
            messages: { $push: "$$ROOT" },
          },
        },
        {
          $project: {
            messages: { $slice: ["$messages", -10] }, // Utolsó 10 üzenet
          },
        },
      ]);
      messages = messages[0]?.messages || [];
    } else {
      messages = await Category.aggregate([
        { $match: { _id: categoryDoc._id } },
        { $unwind: "$rooms" },
        { $match: { "rooms._id": room._id } },
        { $unwind: "$rooms.messages" },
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
            attachments: "$messages.attachments", // attachemtns
            role: "$senderInfo.role",
            image: "$senderInfo.image", // Már itt van, de ellenőrzésképpen marad
            banner: "$senderInfo.banner", // Felhasználó bannerje
          },
        },
        {
          $group: {
            _id: null,
            messages: { $push: "$$ROOT" },
          },
        },
        {
          $project: {
            messages: { $slice: ["$messages", -10] },
          },
        },
      ]);
      messages = messages[0]?.messages || [];
    }

    return NextResponse.json(messages.reverse(), { status: 200 });
  } catch (err) {
    console.error("Error fetching messages:", err);
    return new NextResponse("Error fetching messages", { status: 500 });
  }
};
