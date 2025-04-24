"use client";
import React, { useState, useEffect } from "react";
import PollingPanel from "../PollingPanel";
import { useModal } from "@/utils/ModalProvider";
import { useSession } from "next-auth/react";

// Egyedi Gauge komponens
const CustomGauge = ({ score }) => {
  const totalLength = 251.33;
  const filledLength = (score / 100) * totalLength;
  const unfilledLength = totalLength - filledLength;

  const gradientColor =
    score <= 50
      ? "red"
      : `hsl(${Math.min((score - 50) * 2.4, 120)}, 100%, 50%)`;

  return (
    <svg width="200" height="120" viewBox="0 0 200 120">
      <path
        d="M 20 100 A 80 80 0 0 1 180 100"
        fill="none"
        stroke="#4B5563"
        strokeWidth="40"
      />
      <path
        d="M 20 100 A 80 80 0 0 1 180 100"
        fill="none"
        stroke={gradientColor}
        strokeWidth="40"
        strokeDasharray={`${filledLength} ${unfilledLength}`}
        strokeDashoffset="0"
      />
      <text
        x="100"
        y="80"
        fill="white"
        fontSize="24"
        fontWeight="bold"
        textAnchor="middle"
        dominantBaseline="middle"
      >
        {score.toFixed(0)}%
      </text>
    </svg>
  );
};

export default function ParliamentChannel({ setCARPanel, CARPanel, socket }) {
  const { data: session } = useSession();
  const [gauges, setGauges] = useState([]);
  const [view, setView] = useState("polls");
  const [showTooltip, setShowTooltip] = useState(null);
  const { openModal } = useModal();
  const [userId, setUserId] = useState();

  //userID
  useEffect(() => {
    if (!session.user.id) return;
    setUserId(session.user.id);
  }, [session]);

  // Gauge-ek lekérdezése a szerverről
  useEffect(() => {
    const fetchGauges = async () => {
      try {
        const response = await fetch("/api/gauges");
        const data = await response.json();
        setGauges(data);
      } catch (error) {
        console.error("Error fetching gauges:", error);
      }
    };
    fetchGauges();
  }, []); // Üres dependency array, mert nem szobákhoz kötött

  const handleVote = async (gaugeId, value) => {
    try {
      const response = await fetch(`/api/gauges/${gaugeId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ value, userId }),
      });
      const result = await response.json();
      if (response.ok) {
        setGauges((prevGauges) =>
          prevGauges.map((gauge) =>
            gauge._id === gaugeId ? { ...gauge, votes: result.votes } : gauge
          )
        );
      } else {
        console.error(result.message);
      }
    } catch (error) {
      console.error("Error submitting vote:", error);
    }
  };

  const calculateScore = (votes) => {
    if (votes.length === 0) return 50;

    const voteValues = votes.map((vote) => {
      if (vote.value === "szomorú") return 0;
      if (vote.value === "semleges") return 50;
      if (vote.value === "vidám") return 100;
      return 0;
    });

    const totalScore = voteValues.reduce((acc, val) => acc + val, 0);
    return totalScore / votes.length;
  };

  const renderCharts = () => (
    <div className="flex flex-wrap gap-6 justify-center">
      {gauges.map((gauge, index) => {
        const score = calculateScore(gauge.votes);
        const voteCount = gauge.votes.length;

        return (
          <div
            key={gauge._id}
            className="w-80 h-auto bg-gray-800 rounded-xl shadow-lg pt-4 pl-4 pr-4 flex flex-col transition-transform hover:scale-105 mb-3 relative"
          >
            <div className="flex justify-between w-full mb-5">
              <h2 className="text-lg font-semibold text-white">
                {gauge.title}
              </h2>
              <button
                className="ml-2 text-white hover:text-gray-300"
                onClick={() =>
                  setShowTooltip(showTooltip === index ? null : index)
                }
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M13 16h-1v-4h-1m1-4h.01M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"
                  />
                </svg>
              </button>
              {showTooltip === index && (
                <div className="absolute top-8 left-0 bg-gray-700 text-white text-sm p-2 rounded shadow-lg z-10 w-64">
                  {gauge.description}
                </div>
              )}
            </div>
            <div className="w-full mb-3 relative">
              <div className="w-full flex justify-center">
                <CustomGauge score={score} />
              </div>
              <div className="flex justify-center space-x-3 w-full mt-2">
                <button
                  onClick={() => handleVote(gauge._id, "szomorú")}
                  className="p-2 rounded-md bg-gray-500 hover:bg-red-600"
                >
                  😢
                </button>
                <button
                  onClick={() => handleVote(gauge._id, "semleges")}
                  className="p-2 rounded-md bg-gray-500 hover:bg-yellow-600"
                >
                  😐
                </button>
                <button
                  onClick={() => handleVote(gauge._id, "vidám")}
                  className="p-2 rounded-md bg-gray-500 hover:bg-green-600"
                >
                  😊
                </button>
              </div>
              <div className="text-sm text-gray-300 mt-3 flex justify-end items-center space-x-1">
                <img src="/users.svg" className="w-4 h-4" />
                <p>{voteCount}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="flex-1 flex flex-col text-white bgdef2">
      <div className="p-4 border-b border-gray-300 flex justify-between items-center">
        <div className="flex space-x-6">
          {!CARPanel && (
            <button
              className="text-white hover:text-gray-300"
              onClick={() => setCARPanel(true)}
            >
              <img src="/layout-left.svg" />
            </button>
          )}
          <h2 className="text-lg font-semibold text-center text-white flex-1">
            Parlament
          </h2>
        </div>
        <div className="flex space-x-2">
          <div className="flex py-1 px-1 rounded-md bg-blue-500 gap-1">
            <button
              className={`px-3 py-1 rounded-lg transition-colors ${
                view === "polls"
                  ? "bg-green-900 text-white"
                  : "bg-green-600 text-white hover:bg-green-700"
              }`}
              onClick={() => setView("polls")}
            >
              <img src="./vote2.svg" />
            </button>
            <button
              className={`px-3 py-1 rounded-lg transition-colors ${
                view === "pinned"
                  ? "bg-red-900 text-white"
                  : "bg-red-600 text-white hover:bg-red-700"
              }`}
              onClick={() => setView("pinned")}
            >
              <img src="./gauges.svg" />
            </button>
          </div>
          <button
            onClick={() => openModal("createPoll")}
            className="bg-blue-500 text-white px-2 py-2 rounded-md hover:bg-blue-600"
          >
            <img src="/add2.svg" />
          </button>
        </div>
      </div>
      <div className="overflow-y-auto custom-scrollbar2 p-4">
        {view === "pinned" ? renderCharts() : <PollingPanel socket={socket} />}
      </div>
    </div>
  );
}
