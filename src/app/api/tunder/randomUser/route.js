import { getServerSession } from "next-auth";
import dbConnect from "@/utils/db";
import User from "@/models/user";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(req) {
  await dbConnect();
  const session = await getServerSession(authOptions);

  if (!session) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    // A bejelentkezett felhasználó _id-ja
    const currentUserId = session.user.id;

    // Ellenőrizzük az aktuális felhasználót az adatbázisban
    const currentUser = await User.findOne({ _id: currentUserId });

    // Számoljuk meg a többi felhasználót (kivéve a bejelentkezettet)
    const userCount = await User.countDocuments({
      _id: { $ne: currentUserId },
    });

    if (userCount === 0) {
      return new Response(JSON.stringify({ error: "No other users found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Generáljunk random indexet a többi felhasználó közül
    const randomIndex = Math.floor(Math.random() * userCount);

    // Lekérjük a random felhasználót, kivéve a bejelentkezettet
    const randomUser = await User.findOne({ _id: { $ne: currentUserId } })
      .skip(randomIndex)
      .select("name role image banner xp points interests");

    if (!randomUser) {
      return new Response(JSON.stringify({ error: "No user found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ user: randomUser }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: "Server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
