// src/app/api/admin/updateSystem/route.js
import System from "@/models/systemVariables";
import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

function parseDuration(durationStr) {
  const regex = /(\d+d)?\s*(\d+h)?\s*(\d+m)?\s*(\d+s)?/i;
  const matches = durationStr.match(regex);
  if (!matches) throw new Error("Invalid duration format");

  let milliseconds = 0;
  if (matches[1]) milliseconds += parseInt(matches[1]) * 24 * 60 * 60 * 1000; // days
  if (matches[2]) milliseconds += parseInt(matches[2]) * 60 * 60 * 1000; // hours
  if (matches[3]) milliseconds += parseInt(matches[3]) * 60 * 1000; // minutes
  if (matches[4]) milliseconds += parseInt(matches[4]) * 1000; // seconds

  return milliseconds;
}

export const PATCH = async (request) => {
  try {
    await connect();

    const session = await getServerSession(authOptions);
    if (!session) {
      return new NextResponse(JSON.stringify({ error: "Nincs jogosultság" }), {
        status: 401,
      });
    }

    const currentUser = await User.findById(session.user.id);
    if (!currentUser || currentUser.role <= 1) {
      return new NextResponse(
        JSON.stringify({
          error: "Hozzáférés megtagadva",
          role: currentUser?.role,
        }),
        {
          status: 403,
        }
      );
    }

    const body = await request.json();
    const allowedFields = {};

    if (body.maintenanceDuration !== undefined) {
      const durationMs = parseDuration(body.maintenanceDuration);
      const now = new Date();
      allowedFields.maintenanceEnds = new Date(now.getTime() + durationMs);
    }

    if (Object.keys(allowedFields).length === 0) {
      return new NextResponse(
        JSON.stringify({ error: "Nincs frissíthető mező megadva" }),
        {
          status: 400,
        }
      );
    }

    const updatedSystem = await System.findOneAndUpdate(
      {},
      { $set: allowedFields },
      { new: true, runValidators: true, upsert: true }
    );

    return new NextResponse(JSON.stringify(updatedSystem), { status: 200 });
  } catch (err) {
    console.error("Error updating system data:", err);
    return new NextResponse(
      JSON.stringify({
        error: "Szerver hiba történt",
        details: err.message,
      }),
      { status: 500 }
    );
  }
};
