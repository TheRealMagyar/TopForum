"use client";
import { useModal } from "@/utils/ModalProvider";
import { deleteForumMessage } from "@/utils/fetchFunctions";
import { useState } from "react";

export default function ModeratorMessageAction() {
  const { closeModal, data } = useModal();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const onConfirm = async () => {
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
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
      <div className="bg-white p-4 rounded-lg shadow-lg w-full max-w-sm sm:max-w-md">
        <h3 className="text-lg font-semibold mb-3 sm:text-xl">
          Üzenet törlése
        </h3>

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        <div className="space-y-3">
          <p className="text-sm sm:text-base text-gray-700">
            Biztosan törölni szeretnéd az üzenetet?
          </p>

          <div className="flex justify-end gap-2">
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className={`px-4 py-2 bg-green-500 text-white rounded-lg text-sm sm:text-base hover:bg-green-600 ${
                isLoading ? "opacity-50 cursor-not-allowed" : ""
              }`}
              aria-label="Üzenet törlésének megerősítése"
            >
              {isLoading ? "Törlés..." : "Megerősítés"}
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
