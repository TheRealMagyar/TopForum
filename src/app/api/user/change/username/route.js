// app/api/user/change-username/route.js (or wherever your endpoint is)
import { NextResponse } from "next/server";
import User from "@/models/user";
import connect from "@/utils/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function PUT(req) {
  await connect();
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { newUsername } = await req.json();
  if (!newUsername) {
    return NextResponse.json({ error: "Missing username" }, { status: 400 });
  }

  try {
    // Find the current user by email
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check if the new username is already taken (case-insensitive)
    const existingUserByName = await User.findOne({
      name: { $regex: `^${newUsername}$`, $options: "i" },
    });

    // If another user (not the current user) has this username
    if (
      existingUserByName &&
      existingUserByName._id.toString() !== user._id.toString()
    ) {
      return NextResponse.json(
        { error: "Ez a felhasználónév már foglalt" },
        { status: 400 }
      );
    }

    // Update the username
    user.name = newUsername;
    await user.save();

    return NextResponse.json(
      { message: "Username updated successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating username:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
