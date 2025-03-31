// scripts/userPoints.js
import User from "@/models/user";
import connect from "@/utils/db";

export async function getUserPoints(userId) {
  await connect();

  if (!userId) {
    const error = new Error("userId is required");
    error.status = 400;
    throw error;
  }

  const user = await User.findById(userId).select("points"); // Csak a points mezőt kérjük le

  if (!user) {
    const error = new Error("User not found");
    error.status = 404;
    throw error;
  }

  return {
    id: user._id,
    points: user.points || 0, // Ha nincs points, 0-t adunk vissza
  };
}
