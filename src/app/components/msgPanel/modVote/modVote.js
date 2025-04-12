"use client";
import { useState, useEffect } from "react";
import { submitModVote } from "@/utils/fetchFunctions";

export default function ModVote({ vote, userId, session }) {
  const [hasVoted, setHasVoted] = useState(false);
  const [userVote, setUserVote] = useState(null); // 'yes' vagy 'no'
  const [timeLeft, setTimeLeft] = useState(""); // Visszaszámláló

  const formatDateTime = (isoString) => {
    const date = new Date(isoString);
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");
    const hours = String(date.getUTCHours()).padStart(2, "0");
    const minutes = String(date.getUTCMinutes()).padStart(2, "0");
    return `${year}.${month}.${day} ${hours}:${minutes}`;
  };

  useEffect(() => {
    if (vote.yes.includes(session.user.id)) {
      setHasVoted(true);
      setUserVote("yes");
    } else if (vote.no.includes(session.user.id)) {
      setHasVoted(true);
      setUserVote("no");
    }
  }, [vote, session.user.id]);

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date().getTime();
      const endTime = new Date(vote.endingDate).getTime();
      const diff = endTime - now;

      if (diff <= 0) {
        setTimeLeft("Lejárt");
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${hours}ó ${minutes}p ${seconds}mp`);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [vote.endingDate]);

  const handleVote = (choice) => {
    if (!hasVoted && timeLeft !== "Lejárt") {
      console.log(`Felhasználó ${session.user.id} szavazott: ${choice}`);
      setHasVoted(true);
      setUserVote(choice);
      submitModVote(vote._id, session.user.id, choice);
    }
  };

  const renderVoteDetails = () => {
    switch (vote.type) {
      case "deleteForum":
        return (
          <p className="text-sm text-gray-300">
            <strong>Indoklás:</strong> {vote.param2 || "Nincs indoklás."}
          </p>
        );
      case "banUser":
        return (
          <>
            <p className="text-sm text-gray-300">
              <strong>Indoklás:</strong> {vote.param2 || "Nincs indoklás."}
            </p>
            <p className="text-sm text-gray-300">
              <strong>Kitiltandó felhasználó ID:</strong>{" "}
              {vote.param3 || "Nincs megadva."}
            </p>
          </>
        );
      case "newChannel":
        return (
          <>
            <p className="text-sm text-gray-300">
              <strong>Indoklás:</strong> {vote.param2 || "Nincs indoklás."}
            </p>
            <p className="text-sm text-gray-300">
              <strong>Szoba típusa:</strong> {vote.param3 || "Nincs megadva."}
            </p>
            <p className="text-sm text-gray-300">
              <strong>Írhatósági szint:</strong>{" "}
              {vote.param4 === "everyone"
                ? "Mindenki"
                : vote.param4 === "only-moderator-write"
                ? "Csak moderátorok"
                : "Nincs megadva."}
            </p>
            <p className="text-sm text-gray-300">
              <strong>Kategória:</strong> {vote.param5 || "Nincs megadva."}
            </p>
          </>
        );
      case "deleteChannel":
        return (
          <>
            <p className="text-sm text-gray-300">
              <strong>Indoklás:</strong> {vote.param2 || "Nincs indoklás."}
            </p>
            <p className="text-sm text-gray-300">
              <strong>Törölni kívánt csatorna ID:</strong>{" "}
              {vote.param3 || "Nincs megadva."}
            </p>
          </>
        );
      case "createNewInviteCode":
        return (
          <>
            <p className="text-sm text-gray-300">
              <strong>Indoklás:</strong> {vote.param2 || "Nincs indoklás."}
            </p>
            <p className="text-sm text-gray-300">
              <strong>Új meghívókód:</strong> {vote.param3 || "Nincs megadva."}
            </p>
          </>
        );
      case "addEmoji":
        return (
          <>
            <p className="text-sm text-gray-300">
              <strong>Indoklás:</strong> {vote.param2 || "Nincs indoklás."}
            </p>
            <p className="text-sm text-gray-300">
              <strong>Emoji neve:</strong> {vote.param1 || "Nincs megadva."}
            </p>
            <p className="text-sm text-gray-300">
              <strong>Emoji képe:</strong>
              {vote.param3 ? (
                <img
                  src={vote.param3}
                  alt={vote.param1 || "Emoji"}
                  className="w-8 h-8 inline-block ml-2"
                />
              ) : (
                " Nincs megadva URL."
              )}
            </p>
          </>
        );
      case "deleteEmoji":
        return (
          <>
            <p className="text-sm text-gray-300">
              <strong>Indoklás:</strong> {vote.param2 || "Nincs indoklás."}
            </p>
            <p className="text-sm text-gray-300">
              <strong>Törlendő emoji ID:</strong>{" "}
              {vote.param3 || "Nincs megadva."}
            </p>
          </>
        );
      default:
        return (
          <p className="text-sm text-gray-300">
            <strong>Ismeretlen szavazás típus</strong>
          </p>
        );
    }
  };

  return (
    <li className="relative p-4 bg-gray-800 text-white rounded-lg shadow-lg border border-gray-700 transition hover:shadow-xl mx-2 sm:mx-4">
      <div className="flex flex-col sm:flex-row sm:absolute sm:top-2 sm:right-2 items-start sm:items-end space-y-2 sm:space-y-0 sm:space-x-1">
        <div className="bg-green-600 border border-gray-600 text-gray-300 text-xs px-2 py-1 rounded-md shadow-md">
          <p>
            <strong>Igen</strong> {vote.yes.length}
          </p>
        </div>
        <div className="bg-red-600 border border-gray-600 text-gray-300 text-xs px-2 py-1 rounded-md shadow-md">
          <p>
            <strong>Nem</strong> {vote.no.length}
          </p>
        </div>
        <div className="bg-gray-900 border border-gray-600 text-gray-300 text-xs px-2 py-1 rounded-md shadow-md">
          ⏳ {timeLeft}
        </div>
      </div>

      <h3 className="text-lg sm:text-xl font-bold text-gray-100 mt-2">
        {typeLabels[vote.type] || vote.type}
      </h3>
      <p className="text-xs sm:text-sm text-gray-300">
        <strong>Kezdés:</strong> {formatDateTime(vote.startingDate)}
      </p>
      <p className="text-xs sm:text-sm text-gray-300">
        <strong>Befejezés:</strong> {formatDateTime(vote.endingDate)}
      </p>
      {renderVoteDetails()}

      <div className="flex flex-col sm:flex-row justify-between space-y-4 sm:space-y-0 sm:space-x-4 mt-4">
        <div className="flex space-x-2">
          <button
            onClick={() => handleVote("yes")}
            disabled={hasVoted || timeLeft === "Lejárt"}
            className={`px-4 py-2 rounded-md text-white font-semibold transition text-sm sm:text-base ${
              hasVoted && userVote !== "yes"
                ? "bg-gray-600 cursor-not-allowed opacity-50"
                : userVote === "yes" || timeLeft === "Lejárt"
                ? "bg-green-500 cursor-not-allowed opacity-50"
                : "bg-green-600 hover:bg-green-700"
            }`}
          >
            Igen
          </button>
          <button
            onClick={() => handleVote("no")}
            disabled={hasVoted || timeLeft === "Lejárt"}
            className={`px-4 py-2 rounded-md text-white font-semibold transition text-sm sm:text-base ${
              hasVoted && userVote !== "no"
                ? "bg-gray-600 cursor-not-allowed opacity-50"
                : userVote === "no" || timeLeft === "Lejárt"
                ? "bg-red-500 cursor-not-allowed opacity-50"
                : "bg-red-600 hover:bg-red-700"
            }`}
          >
            Nem
          </button>
        </div>
        <div className="flex items-end">
          <p className="text-xs sm:text-sm">
            <strong>Kimenet:</strong> {vote.solution || "Döntés alatt..."}
          </p>
        </div>
      </div>
    </li>
  );
}

const typeLabels = {
  deleteForum: "Fórum törlése",
  banUser: "Felhasználó kitiltása (végleges)",
  newChannel: "Új csatorna létrehozása",
  deleteChannel: "Csatorna törlése",
  createNewInviteCode: "Meghívókód megváltoztatása",
  addEmoji: "Új emoji hozzáadása", // Új típus
  deleteEmoji: "Emoji törlése", // Új típus
};
