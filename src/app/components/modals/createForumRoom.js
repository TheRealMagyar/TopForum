"use client";
import { createForumRoom } from "@/utils/fetchFunctions";
import { useModal } from "@/utils/ModalProvider";
import { useEffect, useState } from "react";

export default function CreateForumRoom() {
  const { closeModal, data } = useModal();
  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomType, setNewRoomType] = useState("chat");
  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-1/3">
        <h3 className="text-xl font-semibold mb-4">Új Szoba Létrehozása</h3>
        <input
          type="text"
          placeholder="Szoba neve"
          required
          value={newRoomName}
          onChange={(e) => setNewRoomName(e.target.value)}
          className="w-full p-2 border rounded-lg mb-4"
        />
        <select
          value={newRoomType}
          onChange={(e) => setNewRoomType(e.target.value)}
          className="w-full p-2 border rounded-lg mb-4"
        >
          <option value="chat">Chat</option>
          <option value="music">Zene</option>
          <option value="image">Kép</option>
          <option value="image">Poszt</option>
          <option value="immutable">Immutable</option>
        </select>
        <div className="flex justify-end">
          <button
            onClick={async () => {
              if (newRoomName.trim().length > 0) {
                await createForumRoom(
                  data.categoryId,
                  newRoomName,
                  newRoomType
                );
                closeModal();
              }
            }}
            className="bg-blue-500 text-white p-2 rounded-lg mr-2"
          >
            Létrehozás
          </button>
          <button
            onClick={() => {
              closeModal();
            }}
            className="bg-gray-500 text-white p-2 rounded-lg"
          >
            Mégse
          </button>
        </div>
      </div>
    </div>
  );
}
