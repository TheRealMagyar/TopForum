import connect from "@/utils/db";
import Poll from "@/models/poll";
import { NextResponse } from "next/server";

export const PATCH = async (request, context) => {
  // Aszinkron módon várjuk meg a params feloldását
  const { id } = await context.params; // Most helyesen awaitoljuk a params-ot
  const { optionIndex, userId } = await request.json();

  if (typeof optionIndex !== "number" || optionIndex < 0 || !userId) {
    return new NextResponse(JSON.stringify({ message: "Invalid data" }), {
      status: 400,
    });
  }

  await connect();

  try {
    const poll = await Poll.findById(id);
    if (!poll) {
      return new NextResponse(JSON.stringify({ message: "Poll not found" }), {
        status: 404,
      });
    }

    // Ellenőrizzük, hogy a felhasználó szavazott-e már
    const hasVoted = poll.votes.some((vote) => vote.userId === userId);
    if (hasVoted) {
      return new NextResponse(
        JSON.stringify({ message: "You have already voted" }),
        { status: 403 }
      );
    }

    // Szavazat hozzáadása
    poll.votes.push({ userId, option: optionIndex });
    poll.votesCount[optionIndex]++;
    await poll.save();

    return new NextResponse(
      JSON.stringify({
        message: "Vote registered successfully",
        votesCount: poll.votesCount,
      }),
      { status: 200 }
    );
  } catch (err) {
    console.error(err);
    return new NextResponse(
      JSON.stringify({ message: "Error registering vote" }),
      { status: 500 }
    );
  }
};
