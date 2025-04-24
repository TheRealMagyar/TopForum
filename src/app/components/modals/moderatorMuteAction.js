"use client";
import { useModal } from "@/utils/ModalProvider";
import { useState } from "react";
import { muteForumUser } from "@/utils/fetchFunctions";

export default function ModeratorMuteAction() {
  const { closeModal, data } = useModal();
  const [duration, setDuration] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const onConfirm = async () => {
    if (!duration) {
      setError("Kérlek, válassz egy időtartamot!");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await muteForumUser(data.userId, duration);

      if (res.ok) {
        closeModal();
      } else {
        setError("Nem sikerült némítani a felhasználót");
      }
    } catch (err) {
      setError(err.message || "Hiba történt a némítás során");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
      <div className="bg-white p-4 rounded-lg shadow-lg w-full max-w-sm sm:max-w-md">
        <h3 className="text-lg font-semibold mb-3 sm:text-xl">
          Felhasználó némítása
        </h3>

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        <div className="space-y-3">
          {/* Duration Select */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Némítás időtartama
            </label>
            <select
              value={duration}
              onChange={(e) => {
                setDuration(e.target.value);
                setError("");
              }}
              className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isLoading}
            >
              <option value="" disabled>
                Válassz időtartamot
              </option>
              <option value="0 m">Némítás feloldása</option>
              <option value="5 m">5 perc</option>
              <option value="15 m">15 perc</option>
              <option value="30 m">30 perc</option>
              <option value="1 h">1 óra</option>
              <option value="4 h">4 óra</option>
              <option value="8 h">8 óra</option>
              <option value="1 d">1 nap</option>
              <option value="3 d">3 nap</option>
            </select>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2">
            <button
              onClick={onConfirm}
              disabled={isLoading || !duration}
              className={`px-4 py-2 bg-green-500 text-white rounded-lg text-sm sm:text-base hover:bg-green-600 ${
                isLoading || !duration ? "opacity-50 cursor-not-allowed" : ""
              }`}
              aria-label="Némítás megerősítése"
            >
              {isLoading ? "Némítás..." : "Megerősítés"}
            </button>
            <button
              onClick={closeModal}
              disabled={isLoading}
              className={`px-4 py-2 bg-red-500 text-white rounded-lg text-sm sm:text-base hover:bg-red-600 ${
                isLoading ? "opacity-50 cursor-not-allowed" : ""
              }`}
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
