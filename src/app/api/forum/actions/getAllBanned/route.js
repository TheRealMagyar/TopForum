import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const GET = async () => {
  await connect();
  const session = await getServerSession(authOptions);
  if (!session) {
    return new NextResponse("Nincs jogosultság", { status: 401 });
  }

  const currentUser = await User.findById(session.user.id);
  if (!currentUser || currentUser.role < 1) {
    return new NextResponse("Hozzáférés megtagadva", { status: 403 });
  }

  try {
    const bannedUsers = await User.find({
      banEnds: { $ne: null, $gt: new Date() }, // Csak nem null és jövőbeli banok
    }).select("name banEnds");

    console.log("Bannolt userek:", bannedUsers); // Logolás ellenőrzéshez
    return new NextResponse(JSON.stringify(bannedUsers), { status: 200 });
  } catch (err) {
    console.error("Hiba a bannolt userek lekérdezésekor:", err);
    return new NextResponse("Hiba történt", { status: 500 });
  }
};
