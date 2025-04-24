"use client";
import {
  renameForumRoomById,
  deleteForumRoomById,
  changeForumRoomTimeoutbyId,
} from "@/utils/fetchFunctions";
import { useModal } from "@/utils/ModalProvider";
import { useState } from "react";
import { useSession } from "next-auth/react";

export default function EditForumRoom() {
  const { data: session } = useSession();
  const { data, closeModal } = useModal();
  const [roomToEdit, setRoomToEdit] = useState({
    ...data,
    name: data.name || "",
    timeout: data.timeout || 0,
    writeAccess: data.writeAccess || "everyone",
  });
  const [error, setError] = useState("");

  // Validation logic without setting state
  const isFormValid = () => {
    return (
      roomToEdit.name.trim() !== "" &&
      roomToEdit.name.length <= 18 &&
      roomToEdit.timeout >= 1
    );
  };

  // Validate and set error messages only during save
  const validateAndSave = async () => {
    if (!roomToEdit.name.trim()) {
      setError("A szoba neve nem lehet üres!");
      return false;
    }
    if (roomToEdit.name.length > 18) {
      setError("A szoba neve maximum 18 karakter lehet!");
      return false;
    }
    if (roomToEdit.timeout < 1) {
      setError("A timeout értéke legalább 1 kell legyen!");
      return false;
    }
    setError("");
    return true;
  };

  const handleSave = async () => {
    if (!(await validateAndSave())) return;

    try {
      await Promise.all([
        renameForumRoomById(roomToEdit._id, roomToEdit.name),
        changeForumRoomTimeoutbyId(roomToEdit._id, roomToEdit.timeout),
        // Add API call for writeAccess if needed
      ]);
      closeModal();
    } catch (error) {
      console.error("Hiba a szoba módosításakor:", error);
      setError("Hiba történt a szoba módosítása közben!");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteForumRoomById(roomToEdit._id);
      closeModal();
    } catch (error) {
      console.error("Hiba a szoba törlésekor:", error);
      setError("Hiba történt a szoba törlése közben!");
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex items-center justify-center z-50 px-4">
      <div className="bg-white p-4 rounded-lg shadow-lg w-full max-w-md sm:max-w-lg">
        <h3 className="text-lg font-semibold mb-3 sm:text-xl">
          Szoba Beállítások
        </h3>

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        <div className="space-y-3">
          {/* Room Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Név
            </label>
            <input
              type="text"
              required
              placeholder="Szoba neve"
              value={roomToEdit.name}
              onChange={(e) => {
                if (e.target.value.length <= 18) {
                  setRoomToEdit({ ...roomToEdit, name: e.target.value });
                  setError("");
                }
              }}
              className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              {roomToEdit.name.length}/18 karakter
            </p>
          </div>

          {/* Timeout */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Timeout (mp)
            </label>
            <input
              type="number"
              placeholder="Timeout"
              value={roomToEdit.timeout}
              onChange={(e) => {
                const value = parseInt(e.target.value, 10);
                if (value >= 1 || e.target.value === "") {
                  setRoomToEdit({ ...roomToEdit, timeout: value || "" });
                  setError("");
                }
              }}
              className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="1"
            />
          </div>

          {/* Write Access */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ki írhat ebbe a szobába?
            </label>
            <select
              value={roomToEdit.writeAccess}
              onChange={(e) => {
                setRoomToEdit({ ...roomToEdit, writeAccess: e.target.value });
                setError("");
              }}
              className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="everyone">Mindenki</option>
              <option value="only-moderator-write">Csak moderátor</option>
            </select>
          </div>

          {/* Buttons */}
          <div className="flex justify-between gap-2">
            {session?.user?.role > 1 && (
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm sm:text-base hover:bg-red-600"
                aria-label="Szoba törlése"
              >
                Törlés
              </button>
            )}
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm sm:text-base hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                disabled={!isFormValid()}
                aria-label="Módosítások mentése"
              >
                Mentés
              </button>
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg text-sm sm:text-base hover:bg-gray-600"
                aria-label="Mégse"
              >
                Mégse
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
