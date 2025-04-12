"use client";

import React, { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

const Polls = ({ polls, setPolls }) => {
  const { data: session } = useSession();
  const [userId, setUserId] = useState();

  useEffect(() => {
    if (!session.user.id) return;
    setUserId(session.user.id);
  }, [session]);
  // Pollok lekérése a backendről
  useEffect(() => {
    if (!session.user.id) return;
    const fetchPolls = async () => {
      try {
        const response = await fetch(`/api/poll?userId=${userId}`);
        if (!response.ok) {
          throw new Error("Failed to fetch polls");
        }
        const data = await response.json();
        setPolls(data);
      } catch (error) {
        console.error("Error fetching polls:", error);
      }
    };

    fetchPolls();
  }, [userId]);

  // Szavazat kezelése
  const handleVote = async (pollId, optionIndex) => {
    try {
      const response = await fetch(`/api/poll/${pollId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ optionIndex, userId }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to register vote");
      }

      // Helyi állapot frissítése a backend válaszával
      setPolls((prevPolls) =>
        prevPolls.map((poll) =>
          poll._id === pollId
            ? { ...poll, votesCount: data.votesCount, hasVoted: true }
            : poll
        )
      );
    } catch (error) {
      console.error("Vote registration failed:", error.message);
    }
  };

  return (
    <div className="w-full p-4">
      {polls.map((poll) => (
        <div
          key={poll._id}
          className="text-white shadow-md rounded-lg p-6 mb-4 bg-gray-800 rounded-lg shadow-lg border-gray-700 transition hover:shadow-xl"
        >
          <h2 className="text-xl text-white font-semibold mb-4">
            {poll.question}
          </h2>
          <div className="space-y-2">
            {poll.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleVote(poll._id, index)}
                disabled={poll.hasVoted}
                className={`w-full py-2 px-4 text-left rounded-md ${
                  poll.hasVoted
                    ? "bg-gray-500"
                    : "bg-blue-500 hover:bg-blue-600"
                } text-white`}
              >
                {option}
              </button>
            ))}
          </div>
          <div className="mt-4">
            <h3 className="text-lg text-white font-medium">Eredmények:</h3>
            {poll.votesCount.map((count, index) => (
              <p key={index} className="text-white">
                {poll.options[index]}: {count} szavazat
              </p>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Polls;
