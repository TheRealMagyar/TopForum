import Gauge from "../models/gauge.js";

const defaultGauges = [
  {
    title: "Moderáció",
    description:
      "Értékeld hogy mennyire vagy megelégedve a forum moderációjával ezen a héten.",
    votes: [],
  },
  {
    title: "Rádiós zenék",
    description:
      "Értékeld, hogy mennyire vagy megelégedve a heti rádiós zenékkel.",
    votes: [],
  },
];

export async function insertDefaultGauges() {
  for (const gauge of defaultGauges) {
    const existingGauge = await Gauge.findOne({ title: gauge.title });
    if (!existingGauge) {
      await Gauge.create(gauge);
      console.log(`✅ Gauge létrehozva: ${gauge.title}`);
    }
  }
}
