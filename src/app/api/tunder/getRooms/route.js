import dbConnect from "@/utils/db";
import TunderRoom from "@/models/tunderRoom";
import User from "@/models/user";
import mongoose from "@/utils/mongoose-shim";

export async function GET(req) {
  try {
    // 1️⃣ Get userId from query parameters
    const userId = req.nextUrl.searchParams.get("userId");

    // 2️⃣ Validate userId
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return new Response(JSON.stringify({ error: "Invalid userId" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    await dbConnect();

    // 3️⃣ Fetch the user from the database
    const user = await User.findById(userId);

    if (!user) {
      return new Response(JSON.stringify({ error: "User not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    // 4️⃣ Check if tunder.roomIDs exists
    if (!user.tunder || !Array.isArray(user.tunder.roomIDs)) {
      return new Response(JSON.stringify({ message: "User has no room IDs" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const roomIDs = user.tunder.roomIDs;

    // 5️⃣ If the user has no rooms
    if (roomIDs.length === 0) {
      return new Response(
        JSON.stringify({ message: "No rooms found for this user" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    // 6️⃣ Fetch rooms based on roomIDs
    const rooms = await TunderRoom.find({ _id: { $in: roomIDs } });

    // 7️⃣ Get all user IDs from the rooms
    const allUserIds = rooms.reduce((ids, room) => {
      return [...ids, ...room.users];
    }, []);

    // Remove duplicates and convert to unique array
    const uniqueUserIds = [...new Set(allUserIds)];

    // 8️⃣ Fetch usernames for all user IDs
    const users = await User.find(
      { _id: { $in: uniqueUserIds } },
      "name" // Only fetch the name field
    );

    // Create a map of userId -> name for quick lookup
    const userNameMap = new Map(users.map((u) => [u._id.toString(), u.name]));

    // 9️⃣ Enhance rooms with usernames
    const roomsWithUsernames = rooms.map((room) => ({
      _id: room._id,
      users: room.users.map((userId) => ({
        id: userId,
        name: userNameMap.get(userId) || "Unknown", // Fallback if user not found
      })),
      messages: room.messages,
      expires: room.expires,
      createdAt: room.createdAt,
    }));

    return new Response(JSON.stringify({ rooms: roomsWithUsernames }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Server error:", error);
    return new Response(JSON.stringify({ error: "Server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
