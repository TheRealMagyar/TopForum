// src/app/api/forum/actions/delete-message/route.js
import Category from "@/models/category";
import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { minioClient } from "@/utils/minioClient";
import { verifyAndUpgradeApiKey } from "@/utils/secrets";

export const DELETE = async (request) => {
  await connect();

  // Parse the request body
  const body = await request.json();
  const { clientID, apiKey, categoryId, roomId, messageId } = body;

  // Try to get NextAuth session
  const session = await getServerSession(authOptions);
  let userId, user;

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

    if (!(await verifyAndUpgradeApiKey(user, apiKey))) {
      return new NextResponse("Invalid apiKey", { status: 401 });
    }

    // Rate limiting for bots (1 request per second)
    const minIntervalMs = 1000;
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
  } else {
    // Use session-based authentication
    userId = session.user.id;
    user = await User.findById(userId);
    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }
  }

  try {
    // Validate parameters
    if (!categoryId || !roomId || !messageId) {
      return new NextResponse("Missing categoryId, roomId, or messageId", {
        status: 400,
      });
    }

    // Kategória megkeresése
    const categoryDoc = await Category.findById(categoryId);
    if (!categoryDoc) {
      return new NextResponse("Kategória nem található", { status: 404 });
    }

    // Szoba megkeresése a kategórián belül
    const roomDoc = categoryDoc.rooms.id(roomId);
    if (!roomDoc) {
      return new NextResponse("Szoba nem található", { status: 404 });
    }

    // Üzenet megkeresése
    const messageIndex = roomDoc.messages.findIndex(
      (msg) => msg._id.toString() === messageId
    );
    if (messageIndex === -1) {
      return new NextResponse("Üzenet nem található", { status: 404 });
    }

    // Az üzenet objektum kinyerése
    const message = roomDoc.messages[messageIndex];

    // Felhasználó jogosultság ellenőrzés
    const isSender = user._id.toString() === message.sender.toString();
    const isAdmin = user.role >= 1;

    // Csak az üzenet küldője vagy admin törölhet
    if (!isSender && !isAdmin) {
      return new NextResponse("Hozzáférés megtagadva", { status: 403 });
    }

    // Csatolmányok törlése a MinIO-ból, ha vannak
    if (message.attachments && message.attachments.length > 0) {
      const bucketName = "chat-attachments";
      for (const attachment of message.attachments) {
        const objectName = attachment.split("/").pop();
        try {
          await minioClient.removeObject(bucketName, objectName);
          console.log(`Fájl törölve a MinIO-ból: ${objectName}`);
        } catch (error) {
          console.error(`Hiba a fájl törlésekor: ${objectName}`, error);
        }
      }
    }

    // Üzenet törlése a tömbből
    roomDoc.messages.splice(messageIndex, 1);

    // Módosítások mentése a MongoDB-ben, validáció kihagyásával
    await categoryDoc.save({
      validateBeforeSave: false,
    });

    return new NextResponse("Üzenet és csatolmányok sikeresen törölve", {
      status: 200,
    });
  } catch (err) {
    console.error("Hiba az üzenet törlése során:", err);
    return new NextResponse("Hiba történt az üzenet törlésekor", {
      status: 500,
    });
  }
};
