"use client";
import { useModal } from "@/utils/ModalProvider";
import React, { useState } from "react";

const CreatePoll = () => {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]); // Default two options
  const [optionCount, setOptionCount] = useState(2); // Default two options
  const [error, setError] = useState(""); // Error state for user feedback
  const { closeModal } = useModal();

  // Poll creation handler
  const handleCreatePoll = async (e) => {
    e.preventDefault();

    // Validate inputs
    if (!question.trim()) {
      setError("A kérdés mező nem lehet üres!");
      return;
    }
    if (options.some((opt) => !opt.trim())) {
      setError("Minden opció mező kitöltése kötelező!");
      return;
    }

    const pollData = {
      question,
      options,
      votes: Array(options.length).fill(0),
    };

    try {
      const response = await fetch("/api/poll", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(pollData),
      });

      if (response.ok) {
        const createdPoll = await response.json();
        console.log("Poll created:", createdPoll);
        setQuestion("");
        setOptions(["", ""]);
        setOptionCount(2);
        setError("");
        closeModal();
      } else {
        setError("Hiba történt a szavazás létrehozása közben!");
      }
    } catch (error) {
      console.error("Error:", error);
      setError("Hiba történt a szavazás létrehozása közben!");
    }
  };

  // Add new option
  const addOption = () => {
    if (optionCount < 10) {
      setOptions([...options, ""]);
      setOptionCount(optionCount + 1);
      setError("");
    }
  };

  // Remove option
  const removeOption = (index) => {
    if (optionCount > 2) {
      const newOptions = options.filter((_, i) => i !== index);
      setOptions(newOptions);
      setOptionCount(optionCount - 1);
      setError("");
    }
  };

  // Handle option change
  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
    setError("");
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex items-center justify-center z-50 px-4">
      <div className="bg-white p-4 rounded-lg shadow-lg w-full max-w-md sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <button
          onClick={closeModal}
          className="absolute top-2 right-2 text-gray-600 text-xl font-bold"
          aria-label="Modal bezárása"
        >
          ×
        </button>
        <h2 className="text-lg font-semibold mb-3 sm:text-xl">
          Új szavazás létrehozása
        </h2>

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        <form onSubmit={handleCreatePoll} className="space-y-3">
          {/* Question */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Kérdés
            </label>
            <input
              type="text"
              value={question}
              onChange={(e) => {
                setQuestion(e.target.value);
                setError("");
              }}
              className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              placeholder="Írd be a kérdést"
            />
          </div>

          {/* Options */}
          <div className="space-y-2">
            {options.map((option, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="text"
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  placeholder={`Opció ${index + 1}`}
                  className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                {optionCount > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(index)}
                    className="px-3 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600"
                    aria-label={`Opció ${index + 1} eltávolítása`}
                  >
                    X
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Add Option Button */}
          {optionCount < 10 && (
            <button
              type="button"
              onClick={addOption}
              className="w-full py-2 px-4 bg-blue-500 text-white rounded-lg text-sm sm:text-base hover:bg-blue-600"
            >
              Új opció hozzáadása
            </button>
          )}

          {/* Submit and Cancel Buttons */}
          <div className="flex justify-end gap-2">
            <button
              type="submit"
              className="px-4 py-2 bg-green-500 text-white rounded-lg text-sm sm:text-base hover:bg-green-600"
            >
              Szavazás létrehozása
            </button>
            <button
              type="button"
              onClick={closeModal}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg text-sm sm:text-base hover:bg-gray-600"
            >
              Bezárás
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePoll;
