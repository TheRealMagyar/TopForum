// src/app/api/admin/editUser/[id]/route.js
import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import mongoose from "@/utils/mongoose-shim";

export const PATCH = async (request, { params }) => {
  try {
    await connect();

    const session = await getServerSession(authOptions);
    if (!session) {
      return new NextResponse(JSON.stringify({ error: "Nincs jogosultság" }), {
        status: 401,
      });
    }

    const currentUser = await User.findById(session.user.id);
    if (!currentUser) {
      return new NextResponse(
        JSON.stringify({ error: "Jelenlegi felhasználó nem található" }),
        {
          status: 404,
        }
      );
    }
    if (currentUser.role <= 1) {
      return new NextResponse(
        JSON.stringify({
          error: "Hozzáférés megtagadva",
          role: currentUser.role,
        }),
        {
          status: 403,
        }
      );
    }

    const { id } = await params;
    const body = await request.json();

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return new NextResponse(
        JSON.stringify({ error: "Érvénytelen felhasználó ID" }),
        {
          status: 400,
        }
      );
    }

    const allowedFields = {};
    if (body.name !== undefined) allowedFields.name = String(body.name);
    if (body.email !== undefined) allowedFields.email = String(body.email);
    if (body.points !== undefined) allowedFields.points = Number(body.points);
    if (body.role !== undefined) allowedFields.role = Number(body.role);
    if (body.banEnds !== undefined)
      allowedFields.banEnds = body.banEnds ? new Date(body.banEnds) : null;
    if (body.muteEnds !== undefined)
      allowedFields.muteEnds = body.muteEnds ? new Date(body.muteEnds) : null;

    if (Object.keys(allowedFields).length === 0) {
      return new NextResponse(
        JSON.stringify({ error: "Nincs frissíthető mező megadva" }),
        {
          status: 400,
        }
      );
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: allowedFields },
      { new: true, runValidators: true }
    ).select("name email points role banEnds muteEnds");

    if (!updatedUser) {
      return new NextResponse(
        JSON.stringify({ error: "Cél felhasználó nem található" }),
        {
          status: 404,
        }
      );
    }

    return new NextResponse(JSON.stringify(updatedUser), { status: 200 });
  } catch (err) {
    console.error("Hiba a felhasználó frissítésekor:", err);
    return new NextResponse(
      JSON.stringify({
        error: "Szerver hiba történt",
        details: err.message,
      }),
      { status: 500 }
    );
  }
};
