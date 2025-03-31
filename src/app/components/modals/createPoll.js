"use client";
import { useModal } from "@/utils/ModalProvider";
import React, { useState } from "react";

const CreatePoll = () => {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]); // Default two options
  const [optionCount, setOptionCount] = useState(2); // Default two options

  const { closeModal } = useModal(); // Assuming useModal provides `isOpen` and `closeModal`

  // Poll creation handler
  const handleCreatePoll = async (e) => {
    e.preventDefault();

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
        setOptionCount(2); // Reset after creation
        closeModal();
      } else {
        console.error("Error creating poll");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  // Add new option
  const addOption = () => {
    if (optionCount < 10) {
      setOptions([...options, ""]);
      setOptionCount(optionCount + 1);
    }
  };

  // Remove option
  const removeOption = (index) => {
    if (optionCount > 2) {
      const newOptions = options.filter((_, i) => i !== index);
      setOptions(newOptions);
      setOptionCount(optionCount - 1);
    }
  };

  // Handle option change
  const handleOptionChange = (index, value) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center z-50">
      <div className="max-w-lg mx-auto p-6 bg-white shadow-md rounded-lg">
        <button
          onClick={closeModal}
          className="absolute top-2 right-2 text-gray-600 text-xl"
        >
          &times;
        </button>
        <h2 className="text-2xl font-semibold mb-4">Új szavazás létrehozása</h2>
        <form onSubmit={handleCreatePoll}>
          <label className="block mb-2">
            Kérdés:
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full p-2 mt-1 border rounded-md"
              required
            />
          </label>
          <div className="space-y-2 mb-4">
            {options.map((option, index) => (
              <div key={index} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  placeholder={`Option ${index + 1}`}
                  className="w-full p-2 mt-1 border rounded-md"
                  required
                />
                {optionCount > 2 && (
                  <button
                    type="button"
                    onClick={() => removeOption(index)}
                    className="bg-red-500 text-white p-2 rounded-md hover:bg-red-600"
                  >
                    Eltávolítás
                  </button>
                )}
              </div>
            ))}
          </div>
          {optionCount < 10 && (
            <button
              type="button"
              onClick={addOption}
              className="w-full py-2 px-4 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              Új lehetőség hozzáadása
            </button>
          )}
          <button
            type="submit"
            className="w-full py-2 px-4 bg-green-500 text-white rounded-md hover:bg-green-600 mt-4"
          >
            Szavazás létrehozása
          </button>
          <button
            onClick={() => closeModal()}
            className="w-full py-2 px-4 bg-green-500 text-white rounded-md hover:bg-green-600 mt-4"
          >
            Bezárás
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreatePoll;
