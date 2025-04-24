"use client";
import { createForumRoom } from "@/utils/fetchFunctions";
import { useModal } from "@/utils/ModalProvider";
import { useState } from "react";

export default function CreateForumRoom() {
  const { closeModal, data } = useModal();
  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomType, setNewRoomType] = useState("chat");

  const handleCreateRoom = async () => {
    if (newRoomName.trim().length === 0) {
      alert("A szoba neve nem lehet üres!");
      return;
    }
    try {
      await createForumRoom(data.categoryId, newRoomName, newRoomType);
      closeModal();
    } catch (error) {
      console.error("Hiba a szoba létrehozásakor:", error);
      alert("Hiba történt a szoba létrehozása közben!");
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex items-center justify-center z-50 px-4">
      <div className="bg-white p-4 rounded-lg shadow-lg w-full max-w-md sm:max-w-lg">
        <h3 className="text-lg font-semibold mb-3 sm:text-xl">
          Új Szoba Létrehozása
        </h3>

        <div className="space-y-3">
          {/* Room Name Input */}
          <input
            type="text"
            placeholder="Szoba neve"
            required
            value={newRoomName}
            onChange={(e) => setNewRoomName(e.target.value)}
            className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {/* Room Type Select */}
          <select
            value={newRoomType}
            onChange={(e) => setNewRoomType(e.target.value)}
            className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="chat">Chat</option>
            <option value="music">Zene</option>
            <option value="image">Kép</option>
            <option value="poszt">Poszt</option>
            <option value="immutable">Immutable</option>
          </select>

          {/* Buttons */}
          <div className="flex justify-end gap-2">
            <button
              onClick={handleCreateRoom}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm sm:text-base hover:bg-blue-600"
            >
              Létrehozás
            </button>
            <button
              onClick={closeModal}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg text-sm sm:text-base hover:bg-gray-600"
            >
              Mégse
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
