import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const PUT = async (request) => {
  await connect();
  const session = await getServerSession(authOptions);
  if (!session || (await User.findById(session.user.id)).role < 1) {
    return new NextResponse("Nincs jogosultság", { status: 403 });
  }

  const { userId } = await request.json();

  try {
    const user = await User.findById(userId);
    if (!user) {
      return new NextResponse("Felhasználó nem található", { status: 404 });
    }

    user.muteEnds = null;
    await user.save();
    return new NextResponse("Némítás feloldva", { status: 200 });
  } catch (err) {
    console.error("Hiba a némítás feloldásakor:", err);
    return new NextResponse("Hiba történt", { status: 500 });
  }
};
