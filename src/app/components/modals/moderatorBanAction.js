"use client";
import { useModal } from "@/utils/ModalProvider";
import { useState } from "react";
import { banUser } from "@/utils/fetchFunctions";

export default function ModeratorBanAction() {
  const { closeModal, data } = useModal();
  const [duration, setDuration] = useState("");
  const [error, setError] = useState("");

  const onConfirm = async () => {
    if (!duration) {
      setError("Kérlek, válassz egy időtartamot!");
      return;
    }

    try {
      await banUser(data.userId, duration);
      closeModal();
    } catch (error) {
      console.error("Hiba a felhasználó bannolása közben:", error);
      setError("Hiba történt a bannolás közben!");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
      <div className="bg-white p-4 rounded-lg shadow-lg w-full max-w-sm sm:max-w-md">
        <h3 className="text-lg font-semibold mb-3 sm:text-xl">
          Felhasználó bannolása
        </h3>

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        <div className="space-y-3">
          {/* Duration Select */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bannolás időtartama
            </label>
            <select
              value={duration}
              onChange={(e) => {
                setDuration(e.target.value);
                setError("");
              }}
              className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="" disabled>
                Válassz időtartamot
              </option>
              <option value="1 h">1 óra</option>
              <option value="4 h">4 óra</option>
              <option value="16 h">16 óra</option>
              <option value="1 d">1 nap</option>
              <option value="3 d">3 nap</option>
              <option value="1 w">1 hét</option>
            </select>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2">
            <button
              onClick={onConfirm}
              className="px-4 py-2 bg-green-500 text-white rounded-lg text-sm sm:text-base hover:bg-green-600"
              aria-label="Bannolás megerősítése"
            >
              Megerősítés
            </button>
            <button
              onClick={closeModal}
              className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm sm:text-base hover:bg-red-600"
              aria-label="Modal bezárása"
            >
              Bezárás
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
