// /api/forum/actions/getPunishments/route.js
import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const GET = async (request) => {
  await connect();

  // Session check
  const session = await getServerSession(authOptions);
  if (!session) {
    return new NextResponse("Authentication required", { status: 401 });
  }

  // User permission check
  const currentUser = await User.findById(session.user.id);
  if (!currentUser || currentUser.role < 1) {
    // Assuming moderators (role:1) can view punishments or the user can view own punishments xd
    if (currentUser._id != session.user.id)
      return new NextResponse("Access denied", { status: 403 });
  }

  try {
    // Get userId from query parameters
    const url = new URL(request.url);
    const userId = url.searchParams.get("userId");

    // Validate userId
    if (!userId) {
      return new NextResponse("User ID is required", { status: 400 });
    }

    // Find user and select only punishment-related fields
    const targetUser = await User.findById(userId)
      .select("warns muteEnds banEnds")
      .lean();

    if (!targetUser) {
      return new NextResponse("User not found", { status: 404 });
    }

    // Prepare response data
    const punishments = {
      warns: targetUser.warns || [],
      muteEnds: targetUser.muteEnds || null,
      banEnds: targetUser.banEnds || null,
      activeMute:
        targetUser.muteEnds && new Date(targetUser.muteEnds) > new Date(),
      activeBan:
        targetUser.banEnds && new Date(targetUser.banEnds) > new Date(),
    };

    return new NextResponse(JSON.stringify(punishments), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (err) {
    console.error("Error fetching punishments:", err);
    return new NextResponse("Error retrieving punishments", { status: 500 });
  }
};
