import Category from "@/models/category"; // A modell most Category, nem Message
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const POST = async (request) => {
  await connect();

  // Session ellenőrzés
  const session = await getServerSession(authOptions);
  if (!session) {
    return new NextResponse("Nincs jogosultság", { status: 401 });
  }

  try {
    // Bejövő adatok kinyerése
    const { categoryId, roomId, messageId, rating } = await request.json();

    // Paraméterek ellenőrzése
    if (!categoryId || !roomId || !messageId || rating === undefined) {
      return new NextResponse("Hiányzó paraméterek", { status: 400 });
    }

    // Kategória keresése
    const category = await Category.findById(categoryId);
    if (!category) {
      return new NextResponse("Kategória nem található", { status: 404 });
    }

    // Szoba keresése a kategórián belül
    const room = category.rooms.id(roomId);
    if (!room) {
      return new NextResponse("Szoba nem található", { status: 404 });
    }

    // Üzenet keresése a szobán belül
    const message = room.messages.id(messageId);
    if (!message) {
      return new NextResponse("Üzenet nem található", { status: 404 });
    }

    // Ellenőrizzük, hogy Spotify link-e
    const spotifyRegex =
      /^https:\/\/open\.spotify\.com\/(track|album|playlist)\/[a-zA-Z0-9]+/;
    if (!spotifyRegex.test(message.text)) {
      return new NextResponse("Csak Spotify linkeket lehet értékelni", {
        status: 400,
      });
    }

    // Felhasználó azonosítója
    const userId = session.user.id;

    // Ellenőrizzük, hogy a felhasználó már értékelte-e
    const existingRatingIndex = message.ratings.findIndex(
      (r) => r.user.toString() === userId
    );
    if (existingRatingIndex !== -1) {
      // Ha már értékelt, frissítjük az értékelést
      message.ratings[existingRatingIndex].rating = rating;
    } else {
      // Ha még nem értékelt, új értékelést adunk hozzá
      message.ratings.push({ user: userId, rating });
    }

    // Mentsük a kategóriát a módosításokkal
    await category.save();

    return new NextResponse("Értékelés sikeresen beküldve", { status: 200 });
  } catch (err) {
    console.error("Hiba az értékelés beküldése során:", err);
    return new NextResponse("Hiba történt az értékelés beküldésekor", {
      status: 500,
    });
  }
};
