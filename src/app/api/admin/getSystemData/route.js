// src/app/api/admin/getSystemData/route.js
import System from "@/models/systemVariables";
import User from "@/models/user"; // Added missing import
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export const GET = async (request) => {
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

    const systemData = await System.findOne();
    if (!systemData) {
      return new NextResponse(
        JSON.stringify({ error: "System data not found" }),
        { status: 404 }
      );
    }

    return new NextResponse(JSON.stringify(systemData), { status: 200 });
  } catch (err) {
    console.error("Error fetching system data:", err);
    return new NextResponse(
      JSON.stringify({
        error: "Szerver hiba történt",
        details: err.message,
      }),
      { status: 500 }
    );
  }
};
