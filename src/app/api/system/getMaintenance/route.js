import System from "@/models/systemVariables"; // A te System modelled
import connect from "@/utils/db";
import { NextResponse } from "next/server";

export const GET = async (request) => {
  try {
    // Adatbázis csatlakozás
    await connect();

    // System dokumentum lekérdezése
    const system = await System.findOne();
    if (!system) {
      return new NextResponse(
        JSON.stringify({ error: "Rendszer konfiguráció nem található" }),
        { status: 404 }
      );
    }

    // Ha nincs maintenanceEnds beállítva, adjunk vissza egy üzenetet
    if (!system.maintenanceEnds) {
      return new NextResponse(
        JSON.stringify({ message: "Jelenleg nincs karbantartás beállítva" }),
        { status: 200 }
      );
    }

    // Visszaadjuk a maintenanceEnds dátumot
    return new NextResponse(
      JSON.stringify({
        maintenanceEnds: system.maintenanceEnds,
      }),
      { status: 200 }
    );
  } catch (err) {
    console.error("Hiba a karbantartási idő lekérdezésekor:", err);
    return new NextResponse(
      JSON.stringify({
        error: "Szerver hiba történt",
        details: err.message,
      }),
      { status: 500 }
    );
  }
};
