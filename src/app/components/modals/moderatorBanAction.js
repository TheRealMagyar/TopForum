"use client";
import { useModal } from "@/utils/ModalProvider";
import { useState, useEffect } from "react";
import { banUser } from "@/utils/fetchFunctions";
export default function ModeratorBanAction() {
  const { closeModal, data } = useModal();
  const [duration, setDuration] = useState("");
  async function onConfirm() {
    await banUser(data.userId, duration);
    closeModal();
  }
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-4 rounded-md text-black">
        <h3>User bannolása</h3>
        <select
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          className="mt-2 p-2 border rounded"
        >
          <option value="">Válassz időtartamot</option>
          <option value="permanent">Végleges</option>
          <option value="1 h">1 óra</option>
          <option value="1 d">1 nap</option>
          <option value="1 w">1 hét</option>
        </select>
        <div className="mt-4 flex gap-2">
          <button
            onClick={onConfirm}
            className="bg-green-500 text-white p-2 rounded"
          >
            Megerősítés
          </button>
          <button
            onClick={closeModal}
            className="bg-red-500 text-white p-2 rounded"
          >
            Bezárás
          </button>
        </div>
      </div>
    </div>
  );
}
