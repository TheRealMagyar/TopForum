// scripts/addPoints.js
import User from "@/models/user";
import connect from "@/utils/db";

export async function addPoints(userId, points) {
  await connect();

  if (!userId || typeof points !== "number") {
    throw new Error("userId and points (number) are required");
  }

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { $inc: { points: points } },
    { new: true, runValidators: true }
  );

  if (!updatedUser) {
    throw new Error("User not found");
  }

  return {
    id: updatedUser._id,
    points: updatedUser.points,
  };
}
