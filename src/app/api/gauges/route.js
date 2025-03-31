import connect from "@/utils/db.js";
import Gauge from "@/models/gauge.js";
import { NextResponse } from "next/server";
import { insertDefaultGauges } from "@/utils/insertDefaultGauges.js";

// Inicializáció egyszeri futtatása
let isInitialized = false;
async function initializeGauges() {
  if (!isInitialized) {
    await connect();
    await insertDefaultGauges();
    isInitialized = true;
  }
}

export const GET = async () => {
  try {
    await initializeGauges();
    const gauges = await Gauge.find();
    return NextResponse.json(gauges, { status: 200 });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: "Error fetching gauges" },
      { status: 500 }
    );
  }
};
