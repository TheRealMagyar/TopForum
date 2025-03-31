"use client";
import { useModal } from "@/utils/ModalProvider";
import { useState } from "react";
import { muteForumUser } from "@/utils/fetchFunctions";

export default function ModeratorMuteAction() {
  const { closeModal, data } = useModal();
  const [duration, setDuration] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  async function onConfirm() {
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
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-4 rounded-md text-black">
        <h3>User némítása</h3>
        {error && <p className="text-red-500 mt-2">{error}</p>}
        <select
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          className="mt-2 p-2 border rounded"
          disabled={isLoading}
        >
          <option value="">Válassz időtartamot</option>
          <option value="0 m">Némítás feloldása</option>
          <option value="5 m">5 perc</option>
          <option value="15 m">15 perc</option>
          <option value="30 m">30 perc</option>
          <option value="1 h">1 óra</option>
          <option value="8 h">8 óra</option> {/* Fixed duplicate 1h value */}
          <option value="1 d">1 nap</option>
          <option value="3 d">3 nap</option>
        </select>
        <div className="mt-4 flex gap-2">
          <button
            onClick={onConfirm}
            disabled={isLoading || !duration} // Disable if no duration selected
            className={`bg-green-500 text-white p-2 rounded ${
              isLoading ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {isLoading ? "Némítás..." : "Megerősítés"}
          </button>
          <button
            onClick={closeModal}
            disabled={isLoading}
            className={`bg-red-500 text-white p-2 rounded ${
              isLoading ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            Bezárás
          </button>
        </div>
      </div>
    </div>
  );
}
