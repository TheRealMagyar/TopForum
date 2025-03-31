import connect from "@/utils/db.js";
import Gauge from "@/models/gauge.js";
import { NextResponse } from "next/server";

export async function PATCH(request, context) {
  const { params } = context;
  const { id } = await params;
  const { value, userId } = await request.json();

  // Ellenőrizzük, hogy az adatok érvényesek-e
  if (!["szomorú", "semleges", "vidám"].includes(value) || !userId) {
    return NextResponse.json({ message: "Invalid data" }, { status: 400 });
  }

  // Csatlakozunk az adatbázishoz
  await connect();

  try {
    // Megkeressük a gauge-t az ID alapján
    const gauge = await Gauge.findById(id);
    if (!gauge) {
      return NextResponse.json({ message: "Gauge not found" }, { status: 404 });
    }

    // Megnézzük, hogy a felhasználó szavazott-e már
    const existingVoteIndex = gauge.votes.findIndex(
      (vote) => vote.userId === userId
    );

    if (existingVoteIndex !== -1) {
      // Ha már szavazott, frissítjük a meglévő szavazatot
      gauge.votes[existingVoteIndex].value = value;
      gauge.votes[existingVoteIndex].timestamp = new Date(); // Frissítjük az időbélyeget
    } else {
      // Ha még nem szavazott, hozzáadunk egy új szavazatot
      gauge.votes.push({ userId, value });
    }

    // Mentjük a módosításokat
    await gauge.save();

    // Sikeres válasz visszaküldése
    return NextResponse.json(
      {
        message: "Vote updated successfully",
        votes: gauge.votes,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: "Error updating vote" },
      { status: 500 }
    );
  }
}
