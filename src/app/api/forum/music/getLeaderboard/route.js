import Category from "@/models/category";
import connect from "@/utils/db";
import { NextResponse } from "next/server";

export const GET = async () => {
  await connect();

  try {
    // Összes kategória lekérdezése
    const categories = await Category.find().populate(
      "rooms.messages.sender",
      "name"
    );

    // Spotify linkeket tartalmazó üzenetek kigyűjtése
    const messages = [];
    categories.forEach((category) => {
      category.rooms.forEach((room) => {
        room.messages.forEach((msg) => {
          if (
            /^https:\/\/open\.spotify\.com\/track\/[a-zA-Z0-9]+/.test(msg.text)
          ) {
            messages.push({
              _id: msg._id,
              text: msg.text,
              sender: msg.sender.name || msg.sender.toString(),
              ratings: msg.ratings || [],
              createdAt: msg.createdAt,
            });
          }
        });
      });
    });

    console.log("Lekérdezett Spotify üzenetek:", messages);

    // Ha nincs találat, üres tömböt adunk vissza
    if (!messages.length) {
      return new NextResponse(JSON.stringify([]), { status: 200 });
    }

    // Átlagos értékelések számítása és rendezés
    const leaderboard = messages
      .map((msg) => {
        const ratings = msg.ratings;
        const averageRating =
          ratings.length > 0
            ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
            : 0; // Ha nincs értékelés, az átlag 0
        return {
          _id: msg._id,
          text: msg.text,
          sender: msg.sender,
          averageRating: parseFloat(averageRating.toFixed(2)), // 2 tizedesjegy pontosság
          createdAt: msg.createdAt,
        };
      })
      .sort((a, b) => b.averageRating - a.averageRating) // Csökkenő sorrend
      .slice(0, 30); // Top 30

    console.log("Leaderboard adatok:", leaderboard);

    return new NextResponse(JSON.stringify(leaderboard), { status: 200 });
  } catch (err) {
    console.error("Hiba a leaderboard lekérdezése során:", err);
    return new NextResponse("Hiba történt a leaderboard lekérdezésekor", {
      status: 500,
    });
  }
};
