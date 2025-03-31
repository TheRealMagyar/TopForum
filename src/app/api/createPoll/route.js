import connect from "@/utils/db";
import Poll from "@/models/poll";
import { NextResponse } from "next/server";

// GET - Pollok lekérése
export const GET = async () => {
  await connect();

  try {
    const polls = await Poll.find().sort({ createdAt: -1 }); // Pollok lekérése legfrissebb először
    return new NextResponse(JSON.stringify(polls), { status: 200 });
  } catch (err) {
    console.error(err);
    return new NextResponse("Error fetching polls", { status: 500 });
  }
};

// POST - Poll létrehozása
export const POST = async (request) => {
  const { question, options } = await request.json();

  if (!question || !options || options.length < 2) {
    return new NextResponse("Invalid poll data", { status: 400 });
  }

  await connect();

  const newPoll = new Poll({
    question,
    options,
    votes: Array(options.length).fill(0),
  });

  try {
    await newPoll.save();
    return new NextResponse("Poll created successfully", { status: 201 });
  } catch (err) {
    console.error(err);
    return new NextResponse("Error creating poll", { status: 500 });
  }
};
