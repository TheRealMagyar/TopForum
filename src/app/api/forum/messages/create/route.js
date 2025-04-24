// app/api/messages/route.js
import Message from "@/models/message";
import Category from "@/models/category";
import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import axios from "axios";
import { addPoints } from "@/scripts/addPoint";
import { addXp } from "@/scripts/addXp";

export const POST = async (request) => {
  await connect();

  try {
    const { categoryId, roomId, sender, userId, text, attachment } =
      await request.json();

    if (!text && !attachment)
      return new NextResponse("Wrong parameters", { status: 403 });

    const user = await User.findById(userId);
    if (!user) {
      return new NextResponse("User not found", { status: 404 });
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
      attachments: attachment ? [attachment] : [], // Csatolmány hozzáadása
    });

    roomDoc.messages.push(newMessage);
    await categoryDoc.save();

    const points = 1;
    const xp = Math.floor(Math.random() * 10) + 1; //random xp between 1 and 10
    await addPoints(userId, points);
    await addXp(userId, xp);

    // Socket szerver URL generálása környezeti változókból
    const socketHost = process.env.SOCKET_HOST || "localhost";
    const socketPort = process.env.SOCKET_PORT || "3002";
    const socketProtocol =
      process.env.SOCKET_USE_SSL === "true" ? "https" : "http";
    const socketUrl = `${socketProtocol}://${socketHost}:${socketPort}/send-message`; //    const socketUrl = `https://socket.topartiforum.eu/send-message`;

    await axios.post(socketUrl, {
      _id: newMessage._id,
      ratings: [],
      text,
      sender,
      userId,
      role: user.role,
      createdAt: Date.now(),
      roomId,
      attachments: newMessage.attachments, // Csatolmány továbbítása
      image: user.image,
      banner: user.banner,
    });

    return new NextResponse("Message created successfully", { status: 201 });
  } catch (err) {
    console.error("Error sending message:", err);
    return new NextResponse("Error creating message", { status: 500 });
  }
};
