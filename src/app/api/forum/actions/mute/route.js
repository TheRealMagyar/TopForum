import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import axios from "axios";

export const PUT = async (request) => {
  await connect();

  // Session ellenőrzés
  const session = await getServerSession(authOptions);
  if (!session) {
    return new NextResponse("Nincs jogosultság", { status: 401 });
  }

  // Felhasználó jogosultság ellenőrzés
  const currentUser = await User.findById(session.user.id);
  if (!currentUser || currentUser.role > session.user.role) {
    return new NextResponse("Hozzáférés megtagadva", { status: 403 });
  }

  try {
    // Paraméterek kinyerése a kérésből
    const { userId, muteDuration } = await request.json();

    // Ellenőrzés, hogy a userId érvényes-e
    if (!userId) {
      return new NextResponse("Felhasználó azonosító hiányzik", {
        status: 400,
      });
    }

    // **Ellenőrzés: Magadat nem némíthatod**
    if (userId === session.user.id) {
      return new NextResponse("Nem némíthatod saját magadat", { status: 403 });
    }

    // Felhasználó keresése
    const userToMute = await User.findById(userId);
    if (!userToMute) {
      return new NextResponse("Felhasználó nem található", { status: 404 });
    }

    // **Ellenőrzés: Csak alacsonyabb rangúakat némíthatsz**
    if (userToMute.role >= currentUser.role) {
      return new NextResponse(
        "Csak alacsonyabb rangú felhasználókat némíthatsz",
        { status: 403 }
      );
    }

    // Némítás időtartamának kiszámítása
    const durationMs = parseDuration(muteDuration);
    userToMute.muteEnds = new Date(Date.now() + durationMs);

    // Felhasználó mentése
    await userToMute.save();

    // HTTP POST kérés küldése a Socket.IO szervernek
    // Socket szerver URL generálása környezeti változókból
    const socketHost = process.env.SOCKET_HOST || "localhost";
    const socketPort = process.env.SOCKET_PORT || "3002";
    const socketProtocol =
      process.env.SOCKET_USE_SSL === "true" ? "https" : "http";
    const socketUrl = `${socketProtocol}://${socketHost}:${socketPort}/mute-user`; //

    await axios.post(socketUrl, {
      userId: userToMute._id,
      muteEnds: userToMute.muteEnds,
    });

    return new NextResponse("Felhasználó sikeresen némítva", { status: 200 });
  } catch (err) {
    console.error("Hiba a némítás során:", err);
    return new NextResponse("Hiba történt a némításkor", { status: 500 });
  }
};

// Időtartam átalakítása milliszekundummá
function parseDuration(duration) {
  const [amount, unit] = duration.split(" ");
  const amountNum = parseInt(amount);
  switch (unit) {
    case "m": // perc
      return amountNum * 60 * 1000;
    case "h": // óra
      return amountNum * 60 * 60 * 1000;
    case "d": // nap
      return amountNum * 24 * 60 * 60 * 1000;
    case "w": // hét
      return amountNum * 7 * 24 * 60 * 60 * 1000;
    default:
      throw new Error("Érvénytelen időtartam egység");
  }
}
