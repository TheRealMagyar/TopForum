"use client";
import { useState, useEffect, useRef } from "react";
import { FiMoreHorizontal, FiShield, FiTrash2, FiClock } from "react-icons/fi";
import { sendForumMessage } from "@/utils/fetchFunctions";
import { useSession } from "next-auth/react";
import { fetchOldMessages } from "@/utils/fetchFunctions";
import { useModal } from "@/utils/ModalProvider";

export default function MusicChannel({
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
}) {
  const { data: session } = useSession();
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const messagesRef = useRef(null);
  const [firstTime, setFirstTime] = useState(false);
  const { openModal } = useModal();

  const [muteRemaining, setMuteRemaining] = useState(null);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [profilePopup, setProfilePopup] = useState(null);
  const profileRef = useRef(null);

  // Némítás hátralévő idejének frissítése a punishments alapján
  useEffect(() => {
    if (!punishments?.activeMute) {
      setMuteRemaining(null);
      return;
    }

    let intervalId;

    const updateMuteRemaining = () => {
      const now = Date.now();
      const muteEndTime = new Date(punishments.muteEnds).getTime();
      const remainingMs = muteEndTime - now;

      if (remainingMs <= 0) {
        setMuteRemaining(null);
        setPunishments({
          ...punishments,
          activeMute: false,
          muteEnds: 0,
        });
        if (intervalId) clearInterval(intervalId);
      } else {
        const days = Math.floor(remainingMs / (1000 * 60 * 60 * 24));
        const hours = Math.floor(
          (remainingMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
        );
        const minutes = Math.floor(
          (remainingMs % (1000 * 60 * 60)) / (1000 * 60)
        );
        const seconds = Math.floor((remainingMs % (1000 * 60)) / 1000);

        let timeString = "";
        if (days > 0) timeString += `${days}n `;
        if (hours > 0 || days > 0) timeString += `${hours}ó `;
        timeString += `${minutes}p ${seconds}mp`;

        setMuteRemaining(timeString.trim());
      }
    };

    updateMuteRemaining();
    if (new Date(punishments.muteEnds) > new Date()) {
      intervalId = setInterval(updateMuteRemaining, 1000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [punishments, setPunishments]);

  // Leaderboard lekérdezése
  useEffect(() => {
    if (showLeaderboard) {
      const fetchLeaderboard = async () => {
        try {
          const res = await fetch("/api/forum/music/getLeaderboard");
          if (res.ok) {
            const data = await res.json();
            // Normalizáljuk az adatokat: biztosítjuk, hogy ratings mindig tömb legyen
            const normalizedData = data.map((entry) => ({
              ...entry,
              ratings: Array.isArray(entry.ratings) ? entry.ratings : [],
            }));
            setLeaderboard(normalizedData);
          } else {
            console.error("Hiba a leaderboard lekérdezésekor:", res.status);
          }
        } catch (err) {
          console.error("Hiba a fetch során:", err);
        }
      };
      fetchLeaderboard();
    }
  }, [showLeaderboard]);

  // Szoba és kategória ID lekérése
  function getRoomIdByName(obj, roomName) {
    for (const category of obj) {
      const room = category.rooms.find((r) => r.name === roomName);
      if (room) return room._id;
    }
    return null;
  }

  function getCategoryIdByRoomName(categories, roomName) {
    for (const category of categories) {
      for (const room of category.rooms) {
        if (room.name === roomName) return category._id;
      }
    }
    return null;
  }

  // Görgetés az üzenetek aljára
  useEffect(() => {
    if (firstTime || messages[selectedRoomId]?.length === 0) return;
    const messageContainer = messagesRef.current;
    if (!messageContainer) return;
    messageContainer.scrollTop = messageContainer.scrollHeight;
    setFirstTime(true);
  }, [messages[selectedRoomId]]);

  useEffect(() => {
    const scrollToBottom = () => {
      messagesRef.current.scrollTo({
        top: messagesRef.current.scrollHeight,
        behavior: "smooth",
      });
    };
    scrollToBottom();
  }, [selectedRoomId]);

  useEffect(() => {
    if (messagesRef.current) {
      const container = messagesRef.current;
      const isNearBottom =
        container.scrollHeight - container.scrollTop <=
        container.clientHeight + 3 * 80;

      if (isNearBottom) {
        messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
      }
    }
  }, [messages]);

  useEffect(() => {
    if (!roomCategories || !selectedRoom) return;
    const fetchRoomId = async () => {
      const roomId = getRoomIdByName(roomCategories, selectedRoom);
      setSelectedRoomId(roomId);
    };
    const fetchCategoryId = async () => {
      const categoryId = getCategoryIdByRoomName(roomCategories, selectedRoom);
      setSelectedCategoryId(categoryId);
    };
    fetchRoomId();
    fetchCategoryId();
  }, [selectedRoom, roomCategories]);

  // Régebbi üzenetek betöltése
  useEffect(() => {
    const messageContainer = messagesRef.current;
    if (!messageContainer) return;
    const handleScroll = async () => {
      if (messageContainer.scrollTop === 0 && !loadingMore) {
        setLoadingMore(true);
        const previousHeight = messageContainer.scrollHeight;
        const oldMessages = await fetchOldMessages(
          selectedCategoryId,
          selectedRoomId,
          oldestMessageDate[selectedRoomId]
        );
        if (oldMessages.length > 0) {
          setMessages((prev) => ({
            ...prev,
            [selectedRoomId]: [...oldMessages, ...prev[selectedRoomId]],
          }));
          setOldestMessageDate((prev) => ({
            ...prev,
            [selectedRoomId]: oldMessages?.[0]?.createdAt ?? null,
          }));
          setTimeout(() => {
            const newHeight = messageContainer.scrollHeight;
            messageContainer.scrollTop = newHeight - previousHeight;
          }, 0);
        }
        setLoadingMore(false);
      }
    };
    messageContainer.addEventListener("scroll", handleScroll);
    return () => messageContainer.removeEventListener("scroll", handleScroll);
  }, [
    selectedRoomId,
    loadingMore,
    selectedCategoryId,
    oldestMessageDate,
    setMessages,
    setOldestMessageDate,
  ]);

  const spotifyTrackRegex = /^https:\/\/open.spotify.com\/track\/[a-zA-Z0-9]+/;

  const handleSendMessage = () => {
    if (punishments?.activeMute) {
      alert("Némítva vagy, nem küldhetsz üzenetet.");
      return;
    }
    if (spotifyTrackRegex.test(input.trim())) {
      sendForumMessage(selectedCategoryId, selectedRoomId, input)
        .then(() => setInput(""))
        .catch((error) =>
          alert(error.message || "Az üzenet küldése nem sikerült.")
        );
    } else {
      alert("Csak Spotify track linket küldhetsz!");
    }
  };

  const handleRatingChange = async (messageId, newRating) => {
    if (isNaN(newRating) || newRating < 1 || newRating > 10) {
      return; // Érvénytelen érték esetén nem történik semmi
    }
    try {
      const res = await fetch("/api/forum/music/rate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categoryId: selectedCategoryId,
          roomId: selectedRoomId,
          messageId: messageId,
          rating: newRating,
        }),
      });
      if (res.ok) {
        // Frissítjük a csevegőüzeneteket
        setMessages((prevMessages) => ({
          ...prevMessages,
          [selectedRoomId]: prevMessages[selectedRoomId].map((msg) =>
            msg._id === messageId
              ? {
                  ...msg,
                  ratings: msg.ratings.some(
                    (r) => r.user.toString() === session.user.id
                  )
                    ? msg.ratings.map((r) =>
                        r.user.toString() === session.user.id
                          ? { ...r, rating: newRating }
                          : r
                      )
                    : [
                        ...msg.ratings,
                        { user: session.user.id, rating: newRating },
                      ],
                }
              : msg
          ),
        }));

        // Frissítjük a leaderboardot
        setLeaderboard((prevLeaderboard) =>
          prevLeaderboard.map((entry) =>
            entry._id === messageId
              ? {
                  ...entry,
                  ratings: entry.ratings.some(
                    (r) => r.user.toString() === session.user.id
                  )
                    ? entry.ratings.map((r) =>
                        r.user.toString() === session.user.id
                          ? { ...r, rating: newRating }
                          : r
                      )
                    : [
                        ...entry.ratings,
                        { user: session.user.id, rating: newRating },
                      ],
                  averageRating: calculateAverageRating([
                    ...(entry.ratings.some(
                      (r) => r.user.toString() === session.user.id
                    )
                      ? entry.ratings.map((r) =>
                          r.user.toString() === session.user.id
                            ? { ...r, rating: newRating }
                            : r
                        )
                      : [
                          ...entry.ratings,
                          { user: session.user.id, rating: newRating },
                        ]),
                  ]),
                }
              : entry
          )
        );
      } else {
        console.error("Hiba az értékelés beküldésekor:", await res.text());
      }
    } catch (err) {
      console.error("Hiba:", err);
    }
  };

  // Segédfüggvény az átlag kiszámításához
  const calculateAverageRating = (ratings) => {
    if (!ratings || ratings.length === 0) return 0;
    const sum = ratings.reduce((acc, r) => acc + r.rating, 0);
    return (sum / ratings.length).toFixed(2);
  };

  const getSenderColorClass = (role) => {
    switch (role) {
      case 0:
        return "text-white";
      case 1:
        return "text-blue-500";
      case 2:
        return "text-red-500";
      default:
        return "text-white";
    }
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 1:
        return <img src="./shield.svg" title="Moderátor" />;
      case 2:
        return <img src="./crown.svg" title="Adminisztrátor" />;
      default:
        return null;
    }
  };

  const handleNameClick = (msg, event) => {
    const rect = event.target.getBoundingClientRect();
    const containerHeight = 300;
    const viewportHeight = window.innerHeight;
    const spaceBelow = viewportHeight - rect.bottom;
    const position = {
      left: rect.left + window.scrollX,
      top:
        spaceBelow < containerHeight
          ? rect.top + window.scrollY - containerHeight - 10
          : rect.bottom + window.scrollY + 10,
    };
    setProfilePopup({
      userId: msg.sender._id || msg.userId,
      sender: msg.sender.name || msg.sender,
      role: msg.role,
      image: msg.image,
      position,
    });
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfilePopup(null);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [profilePopup]);

  const isMuted = punishments?.activeMute;

  return (
    <div className="flex-1 flex flex-col text-white bgdef2">
      <div className="flex flex-col h-full">
        <div className="p-4 border-b border-gray-300 flex items-center space-x-6">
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
          <div className="flex w-full items-center justify-between">
            <h2 className="text-lg font-semibold text-center text-white">
              {selectedRoom}
            </h2>
            <button
              onClick={() => setShowLeaderboard(!showLeaderboard)}
              className="bg-green-500 text-white p-2 rounded-lg hover:bg-green-600"
            >
              {showLeaderboard ? "Üzenetek" : "Leaderboard"}
            </button>
          </div>
        </div>

        {showLeaderboard ? (
          <div className="flex-1 p-4 overflow-y-auto space-y-3 custom-scrollbar">
            <h3 className="text-xl font-semibold text-white mb-4">
              Leaderboard - Top 30
            </h3>
            {leaderboard.length === 0 ? (
              <p className="text-gray-400">Nincsenek még értékelt zenék</p>
            ) : (
              leaderboard.map((entry, index) => (
                <div
                  key={entry._id}
                  className="flex gap-3 p-2 rounded-md bg-gray-800 hover:bg-gray-700"
                >
                  <span className="text-lg font-bold text-yellow-400">
                    {index + 1}.
                  </span>
                  <div className="flex-1">
                    <iframe
                      src={`https://open.spotify.com/embed/track/${entry.text
                        .split("/")
                        .pop()}`}
                      width="100%"
                      height="80"
                      frameBorder="0"
                      allow="encrypted-media"
                      title="Spotify Content"
                      className="rounded-md"
                    ></iframe>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-yellow-400">★</span>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        step="1"
                        value={
                          entry.ratings.find(
                            (r) => r.user.toString() === session?.user?.id
                          )?.rating || 5
                        }
                        onChange={(e) => {
                          const value = e.target.value;
                          const rating = parseInt(value);
                          if (!isNaN(rating) && rating >= 1 && rating <= 10) {
                            handleRatingChange(entry._id, rating);
                          }
                        }}
                        className="w-12 p-1 text-center bg-gray-900 text-white border border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-green-500 hover:border-gray-400 transition-colors custom-number-input"
                      />
                    </div>
                    <p className="text-sm text-gray-400 mt-1">
                      Értékelés: {entry.averageRating}
                    </p>
                    <p className="text-sm text-gray-500">
                      Küldte: {entry.sender}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div
            ref={messagesRef}
            className="flex-1 p-4 overflow-y-auto space-y-3 custom-scrollbar"
          >
            {loadingMore && (
              <p className="text-center text-gray-400">Töltés...</p>
            )}
            {messages[selectedRoomId]?.map((msg, index) => {
              const isSpotifyTrack = spotifyTrackRegex.test(msg.text.trim());
              let iframeSrc = "";
              if (isSpotifyTrack) {
                iframeSrc = `https://open.spotify.com/embed/track/${msg.text
                  .split("/")
                  .pop()}`;
              }

              return (
                <div
                  key={index}
                  className="relative flex gap-3 p-2 rounded-md hover:bg-white hover:bg-opacity-10 group"
                >
                  <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                    {msg.image ? (
                      <img
                        src={msg.image}
                        className="w-full h-full object-cover rounded-full"
                        alt={msg.sender}
                      />
                    ) : (
                      <span className="text-gray-600 text-sm">
                        {msg.sender[0].toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-semibold cursor-pointer ${getSenderColorClass(
                          msg.role
                        )}`}
                        onClick={(e) => handleNameClick(msg, e)}
                      >
                        {msg.sender.name || msg.sender}
                      </span>
                      {getRoleIcon(msg.role)}
                      <p className="text-sm text-gray-500">
                        • {new Date(msg.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="p-2 bg-gray-700 rounded-md">
                      {isSpotifyTrack ? (
                        <iframe
                          src={iframeSrc}
                          width="100%"
                          height="80"
                          frameBorder="0"
                          allow="encrypted-media"
                          title="Spotify Track"
                          className="rounded-md"
                        ></iframe>
                      ) : (
                        <p className="p-2 rounded-md md text-gray-100">
                          {msg.text}
                        </p>
                      )}
                      <div className="flex items-center gap-2 bg-gray-800 p-2 rounded-md border border-gray-700">
                        <span className="text-yellow-400">★</span>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          step="1"
                          value={
                            msg.ratings.find(
                              (r) => r.user.toString() === session?.user?.id
                            )?.rating || 5
                          }
                          onChange={(e) => {
                            const value = e.target.value;
                            const rating = parseInt(value);
                            if (!isNaN(rating) && rating >= 1 && rating <= 10) {
                              handleRatingChange(msg._id, rating);
                            }
                          }}
                          className="w-12 p-1 text-center bg-gray-900 text-white border border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-green-500 hover:border-gray-400 transition-colors custom-number-input"
                        />
                      </div>
                    </div>
                  </div>
                  <div
                    className="absolute top-[-25px] right-4 transform translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2 bg-gray-700 border border-gray-600 rounded-md p-1"
                    style={{
                      display: `${
                        session.user.id == msg.userId || session.user.role >= 1
                          ? "flex"
                          : "none"
                      }`,
                    }}
                  >
                    <FiShield
                      className="text-blue-500 cursor-pointer"
                      onClick={() =>
                        openModal("moderatorBanAction", {
                          messageId: msg._id,
                          userId: msg.userId,
                        })
                      }
                      style={{
                        display: `${session.user.role >= 1 ? "block" : "none"}`,
                      }}
                    />
                    <FiTrash2
                      className="text-red-500 cursor-pointer"
                      onClick={() =>
                        openModal("moderatorMessageAction", {
                          messageId: msg._id,
                          setMessages,
                          messages,
                          selectedCategoryId,
                          selectedRoomId,
                        })
                      }
                      style={{
                        display: `${
                          session.user.id == msg.userId ||
                          session.user.role >= 1
                            ? "block"
                            : "none"
                        }`,
                      }}
                    />
                    <FiClock
                      className="text-yellow-500 cursor-pointer"
                      onClick={() =>
                        openModal("moderatorMuteAction", { userId: msg.userId })
                      }
                      style={{
                        display: `${session.user.role >= 1 ? "block" : "none"}`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
            {profilePopup && (
              <div
                ref={profileRef}
                className="fixed z-50 bg-gray-800 rounded-lg shadow-lg p-4 w-80 border border-gray-700"
                style={{
                  top: `${profilePopup.position.top}px`,
                  left: `${profilePopup.position.left}px`,
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="relative">
                  <div className="h-20 bg-gray-600 rounded-t-lg"></div>
                  <div className="absolute top-12 left-4 w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center border-4 border-gray-800">
                    {profilePopup.image ? (
                      <img
                        src={profilePopup.image}
                        className="w-full h-full object-cover rounded-full"
                        alt={profilePopup.sender}
                      />
                    ) : (
                      <span className="text-gray-600 text-sm">
                        {profilePopup.sender[0].toUpperCase()}
                      </span>
                    )}
                  </div>
                  <button
                    className="absolute top-2 right-2 text-white"
                    onClick={() => setProfilePopup(null)}
                  >
                    ✕
                  </button>
                </div>
                <div className="mt-12">
                  <h3 className="text-lg font-semibold text-white">
                    {profilePopup.sender}
                  </h3>
                  <p className="text-sm text-gray-400">
                    ID: {profilePopup.userId}
                  </p>
                  <p className="text-sm text-gray-300 mt-2">
                    Rang:{" "}
                    {profilePopup.role === 0
                      ? "Tag"
                      : profilePopup.role === 1
                      ? "Moderátor"
                      : "Adminisztrátor"}
                  </p>
                  <div className="mt-4">
                    <a
                      href="#"
                      onClick={() => {
                        const domain = "topartiforum.eu";
                        const useSSL = true;
                        const link = `${
                          useSSL ? "https" : "http"
                        }://${domain}/u/${profilePopup.sender}`;
                        window.open(link, "_blank", "noopener,noreferrer");
                      }}
                      className="text-blue-400 hover:underline text-sm"
                    >
                      Profil megtekintése
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div
          className={`flex border-t border-gray-300 p-3 items-center gap-2 ${
            punishments?.activeMute ? "bgdef2" : "bg-[#0b5225]"
          }`}
        >
          {punishments?.activeMute ? (
            <div className="text-red-500 flex items-center justify-center w-full">
              Némítva lettél. Hátralévő idő: {muteRemaining}
            </div>
          ) : (
            <>
              <img src="/spotify.svg" className="h-8 w-8" />
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Csak Spotify track linket küldhetsz be!"
                className="flex-1 p-2 bg-white text-black border border-gray-400 rounded-lg"
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    input.trim() !== "" &&
                    !punishments?.activeMute
                  ) {
                    handleSendMessage();
                  }
                }}
                disabled={punishments?.activeMute}
              />
              <button
                onClick={handleSendMessage}
                className={`bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600 ${
                  punishments?.activeMute ? "opacity-50 cursor-not-allowed" : ""
                }`}
                disabled={punishments?.activeMute}
              >
                ➤
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
