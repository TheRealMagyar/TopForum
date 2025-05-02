"use client";
import { useState, useEffect, useRef } from "react";
import { FiSearch } from "react-icons/fi";
import { debounce } from "lodash";
import { useCallback } from "react";
import { fetchSearchMessages, fetchOldMessages } from "@/utils/fetchFunctions";
import Input from "./channelTools/input";
import PopUp from "./channelTools/popUp";
import DisplayMessage from "./channelTools/displayMessage";

export default function ChatChannel({
  selectedRoom,
  roomCategories,
  userName,
  messages,
  setMessages,
  input,
  setInput,
  oldestMessageDate,
  setOldestMessageDate,
  punishments,
  setPunishments,
  CARPanel,
  setCARPanel,
  customEmojis,
  setCustomEmojis,
  searchResult,
}) {
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const messagesRef = useRef(null);
  const [profilePopup, setProfilePopup] = useState(null);
  const profileRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState(""); // Keresési kifejezés
  const [searchResults, setSearchResults] = useState([]); // Találatok
  const listRef = useRef(null); // Referencia a List komponenshez
  const [loadingMore, setLoadingMore] = useState(false);

  return (
    <div className="flex-1 flex flex-col text-white bgdef2">
      <div className="flex flex-col h-full">
        <div className="p-4 border-b border-gray-300 flex justify-between items-center space-x-6">
          <div className="flex space-x-4 items-center">
            {!CARPanel && (
              <button
                onClick={() => {
                  setCARPanel(true);
                }}
                className=""
              >
                <img src="/layout-left.svg" />
              </button>
            )}
            <h2 className="text-lg font-semibold text-center text-white">
              {selectedRoom}
            </h2>
          </div>
          {/* Keresősáv */}
          {/* <div className="sticky top-0 z-[1000] bg-gray-900/95 backdrop-blur-sm p-4">
            <div className="relative max-w-md mx-auto">
              <div className="relative">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Keresés az üzenetekben..."
                  className="w-full pl-10 pr-10 py-2 rounded-lg bg-gray-800 text-white border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 placeholder-gray-400"
                  disabled={searchLoading}
                />
                {searchLoading && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <svg
                      className="animate-spin h-5 w-5 text-blue-500"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                  </div>
                )}
              </div>
              {searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 max-h-64 overflow-y-auto bg-gray-800 rounded-lg border border-gray-700 shadow-xl z-[1000]">
                  {searchResults.map((msg) => (
                    <div
                      key={msg._id}
                      className="px-4 py-3 hover:bg-gray-700 cursor-pointer flex items-center gap-3 transition-colors duration-150"
                      onClick={() => scrollToMessage(msg._id)}
                    >
                      <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center overflow-hidden">
                        {msg.image ? (
                          <img
                            src={msg.image}
                            className="w-full h-full object-cover"
                            alt={msg.sender}
                          />
                        ) : (
                          <span className="text-gray-300 text-sm font-medium">
                            {msg.sender?.[0]?.toUpperCase() || "?"}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white font-semibold truncate">
                          {msg.sender}
                        </p>
                        <p className="text-sm text-gray-400 truncate">
                          {msg.text}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(msg.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {searchQuery && searchResults.length === 0 && !searchLoading && (
                <div className="absolute top-full left-0 right-0 mt-2 px-4 py-3 bg-gray-800 rounded-lg border border-gray-700 shadow-xl text-gray-400 text-sm z-[1000]">
                  Nincs találat a keresett kifejezésre.
                </div>
              )}
            </div>
          </div> */}
        </div>

        {/* Üzenetek megjelenítése */}
        <DisplayMessage
          setSearchQuery={setSearchQuery}
          searchQuery={searchQuery}
          searchResults={searchResults}
          setSearchResults={setSearchResults}
          setSelectedCategoryId={setSelectedCategoryId}
          setSelectedRoomId={setSelectedRoomId}
          roomCategories={roomCategories}
          selectedRoom={selectedRoom}
          setProfilePopup={setProfilePopup}
          messagesRef={messagesRef}
          messages={messages}
          setMessages={setMessages}
          selectedRoomId={selectedRoomId}
          customEmojis={customEmojis}
          selectedCategoryId={selectedCategoryId}
          oldestMessageDate={oldestMessageDate}
          setOldestMessageDate={setOldestMessageDate}
          listRef={listRef}
          loadingMore={loadingMore}
          setLoadingMore={setLoadingMore}
        />

        {/* Profilkonténer */}
        {profilePopup && (
          <PopUp
            profileRef={profileRef}
            profilePopup={profilePopup}
            setProfilePopup={setProfilePopup}
          />
        )}

        {/* Üzenetküldő sáv */}
        <Input
          roomCategories={roomCategories}
          punishments={punishments}
          setPunishments={setPunishments}
          selectedRoom={selectedRoom}
          input={input}
          setInput={setInput}
          customEmojis={customEmojis}
          setCustomEmojis={setCustomEmojis}
          selectedCategoryId={selectedCategoryId}
          selectedRoomId={selectedRoomId}
          messagesRef={messagesRef}
        />
      </div>
    </div>
  );
}
