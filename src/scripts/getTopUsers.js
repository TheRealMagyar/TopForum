import User from "@/models/user";
import connect from "@/utils/db";

export async function getTopUsers(limit = 50) {
  await connect();

  const topUsers = await User.find()
    .sort({ points: -1 }) // Csökkenő sorrend pontok szerint
    .limit(limit) // Top X felhasználó (alapértelmezett 50)
    .select("name points") // Csak név és pontszám
    .lean(); // Egyszerű JS objektumként kapjuk vissza

  if (!topUsers || topUsers.length === 0) {
    const error = new Error("No users found");
    error.status = 404;
    throw error;
  }

  return topUsers.map((user) => ({
    name: user.name,
    points: user.points || 0,
  }));
}
