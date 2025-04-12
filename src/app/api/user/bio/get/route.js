// app/api/user/route.js
import User from "@/models/user";
import connect from "@/utils/db";
import { NextResponse } from "next/server";

export const GET = async (request) => {
  await connect();

  try {
    // Query paraméter kinyerése az URL-ből
    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");

    if (!username) {
      return new NextResponse("Missing username parameter", { status: 400 });
    }

    const user = await User.findOne({
      name: { $regex: `^${username}$`, $options: "i" },
    }).select("name image bio.links bio.theme bio.description");

    if (!user) {
      return new NextResponse("User not found", { status: 404 });
    }

    // JSON válasz küldése
    return new NextResponse(JSON.stringify(user), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    return new NextResponse("Error fetching user", { status: 500 });
  }
};
