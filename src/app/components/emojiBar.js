"use client";
import React, { useState, useEffect, useRef } from "react";

function EmojiBar({ onEmojiSelect, onClose, customEmojis, setCustomEmojis }) {
  const [loading, setLoading] = useState(true);
  const emojiBarRef = useRef(null);

  //loading
  useEffect(() => {
    setLoading(false);
  }, [customEmojis]);

  // Add effect for handling outside clicks
  useEffect(() => {
    function handleClickOutside(event) {
      if (emojiBarRef.current && !emojiBarRef.current.contains(event.target)) {
        onClose();
      }
    }

    // Bind the event listener
    document.addEventListener("mousedown", handleClickOutside);

    // Cleanup the event listener
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [onClose]);

  const handleSelect = (emoji) => {
    onEmojiSelect(`:${emoji.name}:`);
  };

  return (
    <div ref={emojiBarRef} className="absolute bottom-full mb-2 left-0 z-10">
      <div className="bg-gray-800 rounded-lg p-2 border border-gray-600 w-72">
        <div className="max-h-48 overflow-y-auto">
          {loading ? (
            <p className="text-gray-400 text-sm">Betöltés...</p>
          ) : customEmojis.length === 0 ? (
            <p className="text-gray-400 text-sm">Nincsenek egyedi emojik.</p>
          ) : (
            <div className="grid grid-cols-5 gap-2">
              {customEmojis.map((emoji) => (
                <button
                  key={emoji._id}
                  className="hover:bg-gray-700 rounded p-1"
                  onClick={() => handleSelect(emoji)}
                  title={emoji.name}
                >
                  <img
                    src={emoji.url}
                    alt={emoji.name}
                    className="w-8 h-8 object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-400 hover:text-white"
        >
          ×
        </button>
      </div>
    </div>
  );
}

export default EmojiBar;
