import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const PUT = async (request) => {
  await connect();
  const session = await getServerSession(authOptions);
  if (!session) {
    return new NextResponse("Nincs jogosultság", { status: 401 });
  }

  const currentUser = await User.findById(session.user.id);
  if (!currentUser || currentUser.role > session.user.role) {
    return new NextResponse("Hozzáférés megtagadva", { status: 403 });
  }

  const { userId, banDuration } = await request.json();

  if (!userId) {
    return new NextResponse("Felhasználó ID hiányzik", { status: 400 });
  }

  try {
    const userToBan = await User.findById(userId);
    if (!userToBan) {
      return new NextResponse("Felhasználó nem található", { status: 404 });
    }

    if (banDuration === "permanent") {
      userToBan.banEnds = null;
    } else {
      const durationMs = parseDuration(banDuration);
      userToBan.banEnds = new Date(Date.now() + durationMs);
    }

    await userToBan.save();
    return new NextResponse("Felhasználó sikeresen bannolva", { status: 200 });
  } catch (err) {
    console.error("Hiba a bannolás során:", err);
    return new NextResponse("Hiba történt a bannoláskor", { status: 500 });
  }
};

function parseDuration(duration) {
  const [amount, unit] = duration.split(" ");
  const amountNum = parseInt(amount);
  switch (unit) {
    case "h":
      return amountNum * 60 * 60 * 1000;
    case "d":
      return amountNum * 24 * 60 * 60 * 1000;
    case "w":
      return amountNum * 7 * 24 * 60 * 60 * 1000;
    default:
      throw new Error("Érvénytelen időtartam egység");
  }
}
