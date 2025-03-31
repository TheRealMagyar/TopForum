// Memoizált LeftPanel komponens
// Memoizált LeftPanel komponens
import React, { memo, useRef, useEffect } from "react";

// Memoizált InterestInput komponens
const InterestInput = memo(({ value, onChange, onAdd }) => {
  const inputRef = useRef(null);

  useEffect(() => {
    if (inputRef.current) inputRef.current.focus();
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && value.trim()) onAdd();
  };

  const handleChange = (e) => {
    const newValue = e.target.value;
    if (newValue.length <= 14) onChange(e); // Csak 14 karakterig engedjük a változást
  };

  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      className="mb-4 p-2 border rounded w-full"
      placeholder="Max 14 karakter..."
      maxLength={14} // HTML attribútum a maximális hosszhoz
    />
  );
});

export const LeftPanel = memo(
  ({
    className,
    screenWidth,
    setActivePanel,
    currentUser,
    newInterest,
    setNewInterest,
    handleAddInterest,
    handleRemoveInterest,
    showRightBorder,
  }) => (
    <div
      className={`${className} p-4 bgdef2 ${
        showRightBorder ? "border-r border-gray-300" : ""
      } relative`}
    >
      {screenWidth < 724 && (
        <button
          onClick={() => setActivePanel("middle")}
          className="absolute top-2 left-2 text-white"
        >
          ⬅️
        </button>
      )}
      <div className="flex items-center space-x-2 mb-4">
        <div className="w-24 h-24 bg-gray-300 border-4 border-gray-500 rounded-full flex items-center justify-center">
          {currentUser.image ? (
            <img
              src={currentUser.image}
              className="w-full h-full object-cover rounded-full"
            />
          ) : (
            <span className="text-gray-600 text-sm">
              {currentUser.name[0].toUpperCase()}
            </span>
          )}
        </div>
        <div className="flex-col">
          <h2 className="text-2xl font-semibold mt-2 text-white">
            {currentUser.name}
          </h2>
        </div>
      </div>
      <p className="text-lg text-white">
        Érdeklődés hozzádása ({currentUser.interests.length}/12):
      </p>
      <InterestInput
        value={newInterest}
        onChange={(e) => setNewInterest(e.target.value)}
        onAdd={handleAddInterest}
      />
      <div className="flex flex-wrap gap-2">
        {currentUser.interests.length ? (
          currentUser.interests.map((interest, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className="px-4 py-2 bg-gray-200 rounded-full text-black flex items-center">
                {interest}
                <button
                  onClick={() => handleRemoveInterest(interest)}
                  className="ml-2 text-red-500 hover:text-red-700 text-xs"
                >
                  x
                </button>
              </span>
            </div>
          ))
        ) : (
          <p className="text-gray-500">Im just a chill guy...</p>
        )}
      </div>
    </div>
  )
);
