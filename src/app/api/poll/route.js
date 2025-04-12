import connect from "@/utils/db";
import Poll from "@/models/poll";
import { NextResponse } from "next/server";
import axios from "axios";

export const GET = async (request) => {
  const url = new URL(request.url);
  const userId = url.searchParams.get("userId");

  await connect();

  try {
    const polls = await Poll.find().select("-votes").sort({ createdAt: -1 });

    if (userId) {
      const pollsWithVoteStatus = await Promise.all(
        polls.map(async (poll) => {
          const hasVoted = await Poll.exists({
            _id: poll._id,
            "votes.userId": userId,
          });
          return { ...poll.toJSON(), hasVoted: !!hasVoted };
        })
      );
      return new NextResponse(JSON.stringify(pollsWithVoteStatus), {
        status: 200,
      });
    }

    return new NextResponse(JSON.stringify(polls), { status: 200 });
  } catch (err) {
    console.error(err);
    return new NextResponse(
      JSON.stringify({ message: "Error fetching polls" }),
      { status: 500 }
    );
  }
};

export const POST = async (request) => {
  const { question, options } = await request.json();

  if (!question || !options || options.length < 2) {
    return new NextResponse(JSON.stringify({ message: "Invalid poll data" }), {
      status: 400,
    });
  }

  await connect();

  const newPoll = new Poll({
    question,
    options,
  });

  try {
    const savedPoll = await newPoll.save();

    // Socket szerver URL generálása környezeti változókból
    const socketHost = process.env.SOCKET_HOST || "localhost";
    const socketPort = process.env.SOCKET_PORT || "3002";
    const socketProtocol =
      process.env.SOCKET_USE_SSL === "true" ? "https" : "http";
    const socketUrl = `${socketProtocol}://${socketHost}:${socketPort}/create-poll`; //    const socketUrl = `https://socket.topartiforum.eu/send-message`;

    await axios.post(socketUrl, savedPoll.toJSON());

    return new NextResponse(
      JSON.stringify({ message: "Poll created successfully" }),
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return new NextResponse(
      JSON.stringify({ message: "Error creating poll" }),
      { status: 500 }
    );
  }
};
