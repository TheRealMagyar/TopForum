import Category from "@/models/category"; // Kategória modell hozzáadása
import Message from "@/models/message";
import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const DELETE = async (request, { params }) => {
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

  // Paraméterek kinyerése az útvonalból
  const { categoryId, roomId, messageId } = params;

  try {
    // 1. Kategória keresése
    const category = await Category.findById(categoryId);
    if (!category) {
      return new NextResponse("Kategória nem található", { status: 404 });
    }

    // 2. Szoba ellenőrzése a kategóriában
    const room = category.rooms.find((r) => r._id.toString() === roomId);
    if (!room) {
      return new NextResponse("Szoba nem található a kategóriában", {
        status: 404,
      });
    }

    // 3. Üzenet keresése a megadott roomId és messageId alapján
    const message = await Message.findOne({ _id: messageId, roomId });
    if (!message) {
      return new NextResponse("Üzenet nem található", { status: 404 });
    }

    // Üzenet törlése
    await Message.deleteOne({ _id: messageId });
    return new NextResponse("Üzenet sikeresen törölve", { status: 200 });
  } catch (err) {
    console.error("Hiba az üzenet törlése során:", err);
    return new NextResponse("Hiba történt az üzenet törlésekor", {
      status: 500,
    });
  }
};
