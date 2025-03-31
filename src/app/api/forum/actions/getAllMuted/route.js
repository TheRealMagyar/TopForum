import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const GET = async () => {
  await connect();
  const session = await getServerSession(authOptions);
  if (!session || !(await User.findById(session.user.id)).role >= 2) {
    return new NextResponse("Nincs jogosultság", { status: 403 });
  }

  try {
    const mutedUsers = await User.find({
      muteEnds: { $exists: true, $gt: new Date() }, // Csak aktív némítások
    }).select("name muteEnds");

    return new NextResponse(JSON.stringify(mutedUsers), { status: 200 });
  } catch (err) {
    console.error("Hiba a némított userek lekérdezésekor:", err);
    return new NextResponse("Hiba történt", { status: 500 });
  }
};
