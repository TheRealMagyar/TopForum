// scripts/addPoints.js
import User from "@/models/user";
import connect from "@/utils/db";

export async function addXp(userId, xps) {
  await connect();

  if (!userId || typeof xps !== "number") {
    throw new Error("userId and points (number) are required");
  }

  const updatedUser = await User.findByIdAndUpdate(
    userId,
    { $inc: { xp: xps } },
    { new: true, runValidators: true }
  );

  if (!updatedUser) {
    throw new Error("User not found");
  }

  return {
    id: updatedUser._id,
    xp: updatedUser.xp,
  };
}
