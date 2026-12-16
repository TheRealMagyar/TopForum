import { NextResponse } from "next/server";
import dbConnect from "@/utils/db";
import User from "@/models/user";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route"; // Adjust path as needed

export async function POST(req) {
  try {
    await dbConnect();
    const session = await getServerSession(authOptions);

    if (!session || !session.user?.name) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { links, theme } = await req.json();

    // Validate inputs
    if (links && !Array.isArray(links)) {
      return NextResponse.json(
        { error: "Links must be an array" },
        { status: 400 }
      );
    }
    if (theme && typeof theme !== "string") {
      return NextResponse.json({ error: "Invalid theme" }, { status: 400 });
    }

    // Prepare update object
    const updateData = {};
    if (links) updateData["bio.links"] = links;
    if (theme) updateData["bio.theme"] = theme.toLowerCase();

    // If no valid data provided, return error
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No valid data provided" },
        { status: 400 }
      );
    }

    // Update user by username (name)
    const user = await User.findOneAndUpdate(
      { name: session.user.name },
      updateData,
      { new: true }
    ).select("bio.links bio.theme");

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      links: user.bio?.links || [],
      theme: user.bio?.theme || null,
    });
  } catch (error) {
    console.error("Error updating bio:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
