"use client";
import { useModal } from "@/utils/ModalProvider";
import { deleteForumMessage } from "@/utils/fetchFunctions";
import { useState } from "react";

export default function ModeratorMessageAction() {
  const { closeModal, data } = useModal();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  async function onConfirm() {
    setIsLoading(true);
    setError(null);

    try {
      const res = await deleteForumMessage(
        data.selectedCategoryId,
        data.selectedRoomId,
        data.messageId
      );

      if (res.ok) {
        data.setMessages((prev) => ({
          ...prev,
          [data.selectedRoomId]: prev[data.selectedRoomId].filter(
            (msg) => msg._id !== data.messageId
          ),
        }));
        closeModal();
      } else {
        setError("Nem sikerült törölni az üzenetet");
      }
    } catch (err) {
      setError(err.message || "Hiba történt a törlés során");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-4 rounded-md text-black">
        <h3>Üzenet törlése</h3>
        {error && <p className="text-red-500 mt-2">{error}</p>}
        <div className="mt-4 flex gap-2">
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`bg-green-500 text-white p-2 rounded ${
              isLoading ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {isLoading ? "Törlés..." : "Megerősítés"}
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
