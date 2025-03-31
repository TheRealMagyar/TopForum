"use client";
import { useState, useEffect } from "react";

export default function TunderRoom({
  room,
  setRooms,
  OpenChat,
  setOtherUserName,
  currentUser,
}) {
  // Find the user in the room who is not the current user
  const otherUser = room.users.find((user) => user.id !== currentUser._id);
  const [timeLeft, setTimeLeft] = useState(""); // Visszaszámláló

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date().getTime();
      const endTime = new Date(room.expires).getTime();
      const diff = endTime - now;

      if (diff <= 0) {
        setTimeLeft("Lejárt");
        // Töröljük a szobát a rooms tömbből
        setRooms((prevRooms) => prevRooms.filter((r) => r._id !== room._id));
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [room.expires]);

  console.log("sigma rooms: ", room);
  return (
    <div className="mb-4 w-full flex">
      <div className="border p-4 bg-gray-50 w-full flex justify-between">
        <h4 className="text-md font-semibold text-black">
          {otherUser ? otherUser.name : "Ismeretlen"}
        </h4>
        <div>
          <p>⏳ {timeLeft}</p>
        </div>
        <button
          onClick={() => {
            setOtherUserName(otherUser.name);
            OpenChat(room);
          }}
        >
          Megnyitás
        </button>
      </div>
    </div>
  );
}
