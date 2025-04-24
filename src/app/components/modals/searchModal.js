"use client";
import { useState } from "react";
import { useModal } from "@/utils/ModalProvider";

export default function SearchModal() {
  const { closeModal, data } = useModal();
  const {
    searchTerm,
    setSearchTerm,
    fetchMessages,
    sort,
    timeFilter,
    isFetching,
  } = data;
  const [inputValue, setInputValue] = useState(searchTerm);

  // Handle form submission
  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    // if (!inputValue.trim()) {
    //   alert("A keresési mező nem lehet üres!");
    //   return;
    // }
    try {
      setSearchTerm(inputValue);
      await fetchMessages(sort, timeFilter);
      closeModal();
    } catch (error) {
      console.error("Hiba a keresés során:", error);
      alert("Hiba történt a keresés közben!");
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-11/12 max-w-md">
        <h3 className="text-xl font-semibold mb-4">Keresés</h3>

        <form onSubmit={handleSearchSubmit}>
          {/* Search Input */}
          <input
            type="text"
            placeholder="Keresés..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="w-full p-2 border rounded-lg mb-4 text-black"
            // required
          />

          {/* Buttons */}
          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={isFetching}
              className={`bg-blue-500 text-white p-2 rounded-lg ${
                isFetching
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-blue-600"
              }`}
            >
              Keresés
            </button>
            <button
              type="button"
              onClick={closeModal}
              disabled={isFetching}
              className={`bg-gray-500 text-white p-2 rounded-lg ${
                isFetching
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-gray-600"
              }`}
            >
              Mégse
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
