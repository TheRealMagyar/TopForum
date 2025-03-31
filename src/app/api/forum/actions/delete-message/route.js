import Category from "@/models/category";
import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { minioClient } from "@/utils/minioClient"; // MinIO kliens importálása

export const DELETE = async (request) => {
  await connect();

  // Session ellenőrzés
  const session = await getServerSession(authOptions);
  if (!session) {
    return new NextResponse("Nincs jogosultság", { status: 401 });
  }

  // Felhasználó jogosultság ellenőrzés
  const currentUser = await User.findById(session.user.id);
  if (!currentUser || currentUser.role < 2) {
    return new NextResponse("Hozzáférés megtagadva", { status: 403 });
  }

  try {
    // Paraméterek kinyerése a kérésből
    const { categoryId, roomId, messageId } = await request.json();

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

    // Csatolmányok törlése a MinIO-ból, ha vannak
    if (message.attachments && message.attachments.length > 0) {
      const bucketName = "chat-attachments"; // A MinIO bucket neve
      for (const attachment of message.attachments) {
        // Az objektum neve az URL utolsó részéből (pl. "fajlnev.jpg")
        const objectName = attachment.split("/").pop();
        try {
          await minioClient.removeObject(bucketName, objectName);
          console.log(`Fájl törölve a MinIO-ból: ${objectName}`);
        } catch (error) {
          console.error(`Hiba a fájl törlésekor: ${objectName}`, error);
          // Folytatjuk a folyamatot, még ha egy fájl törlése sikertelen is
        }
      }
    }

    // Üzenet törlése a tömbből
    roomDoc.messages.splice(messageIndex, 1);

    // Módosítások mentése a MongoDB-ben, validáció kihagyásával
    await categoryDoc.save({
      validateBeforeSave: false, // Validáció kihagyása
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
