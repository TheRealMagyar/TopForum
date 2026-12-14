"use client";
import { useState, useEffect, useRef } from "react";
import {
  FiMoreHorizontal,
  FiShield,
  FiTrash2,
  FiClock,
  FiChevronDown,
} from "react-icons/fi";
import { useSession } from "next-auth/react";
import { fetchOldMessages } from "@/utils/fetchFunctions";
import { useModal } from "@/utils/ModalProvider";

export default function PostChannel({
  selectedRoom,
  roomCategories,
  userName,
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
  const [messages, setMessages] = useState({});
  const messagesRef = useRef(null);
  const { openModal } = useModal();
  const [sort, setSort] = useState("new");
  const [timeFilter, setTimeFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const [muteRemaining, setMuteRemaining] = useState(null);
  const [profilePopup, setProfilePopup] = useState(null);
  const profileRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!selectedRoomId || !selectedCategoryId) return;
    fetchMessages("new", "all");
    const onRefresh = () => fetchMessages("new", "all");
    window.addEventListener("forum-refresh", onRefresh);
    return () => window.removeEventListener("forum-refresh", onRefresh);
  }, [selectedRoomId, selectedCategoryId]);

  // Némítás hátralévő idejének frissítése
  useEffect(() => {
    if (!punishments?.activeMute) {
      setMuteRemaining(null);
      return;
    }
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
    const intervalId = setInterval(updateMuteRemaining, 1000);
    return () => clearInterval(intervalId);
  }, [punishments, setPunishments]);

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

  useEffect(() => {
    if (!roomCategories || !selectedRoom) return;
    const roomId = getRoomIdByName(roomCategories, selectedRoom);
    const categoryId = getCategoryIdByRoomName(roomCategories, selectedRoom);
    setSelectedRoomId(roomId);
    setSelectedCategoryId(categoryId);
    fetchMessages("new", "all"); // Alapértelmezett lekérdezés
  }, [selectedRoom, roomCategories]);

  // Régebbi üzenetek betöltése
  useEffect(() => {
    const messageContainer = messagesRef.current;
    if (!messageContainer) return;

    const handleScroll = async () => {
      if (
        messageContainer.scrollTop + messageContainer.clientHeight >=
          messageContainer.scrollHeight - 1 &&
        !loadingMore
      ) {
        setLoadingMore(true);
        const oldMessages = await fetchOldMessages(
          selectedCategoryId,
          selectedRoomId,
          oldestMessageDate[selectedRoomId]
        );
        if (oldMessages.length > 0) {
          setMessages((prev) => ({
            ...prev,
            [selectedRoomId]: [...(prev[selectedRoomId] || []), ...oldMessages],
          }));
          setOldestMessageDate((prev) => ({
            ...prev,
            [selectedRoomId]:
              oldMessages.length > 0
                ? oldMessages.reduce((oldest, msg) =>
                    !oldest ||
                    new Date(msg.createdAt) < new Date(oldest.createdAt)
                      ? msg
                      : oldest
                  ).createdAt
                : null,
          }));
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

  // Üzenetek lekérdezése
  const fetchMessages = async (currentSort, currentTimeFilter) => {
    if (!selectedRoomId || !selectedCategoryId) return;
    setIsFetching(true);
    try {
      const response = await fetch(
        `/api/forum/posts/get?categoryId=${selectedCategoryId}&roomId=${selectedRoomId}&sort=${currentSort}&timeFilter=${currentTimeFilter}&searchTerm=${searchTerm}`
      );
      const data = await response.json();
      setMessages((prev) => ({
        ...prev,
        [selectedRoomId]: data,
      }));
      setOldestMessageDate((prev) => ({
        ...prev,
        [selectedRoomId]:
          data.length > 0
            ? data.reduce((oldest, msg) =>
                !oldest || new Date(msg.createdAt) < new Date(oldest.createdAt)
                  ? msg
                  : oldest
              ).createdAt
            : null,
      }));
      const messageContainer = messagesRef.current;
      if (messageContainer) {
        messageContainer.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (error) {
      console.error("Hiba az üzenetek lekérdezésekor:", error);
    } finally {
      setIsFetching(false);
    }
  };

  // "New" gomb kattintás
  const handleNewClick = () => {
    setSort("new");
    setTimeFilter("all");
    fetchMessages("new", "all"); // Azonnali lekérdezés
  };

  // "Top" gomb kattintás
  const handleTopClick = () => {
    setSort("top");
    setTimeFilter("all");
    fetchMessages("top", "all"); // Azonnali lekérdezés
  };

  const handleUpvote = async (messageId) => {
    try {
      const response = await fetch("/api/forum/posts/upvote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messageId, userId: session.user.id }),
      });
      if (response.ok) fetchMessages(sort, timeFilter);
    } catch (error) {
      console.error("Error upvoting:", error);
    }
  };

  const handleDownvote = async (messageId) => {
    try {
      const response = await fetch("/api/forum/posts/downvote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messageId, userId: session.user.id }),
      });
      if (response.ok) fetchMessages(sort, timeFilter);
    } catch (error) {
      console.error("Error downvoting:", error);
    }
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
        return (
          <img
            src="./shield.svg"
            alt="Moderátor"
            title="Moderátor"
            className="w-4 h-4"
          />
        );
      case 2:
        return (
          <img
            src="./crown.svg"
            alt="Admin"
            title="Adminisztrátor"
            className="w-4 h-4"
          />
        );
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
      userId: msg.userId,
      sender: msg.sender,
      role: msg.role,
      image: msg.image,
      position,
    });
  };

  const closeProfilePopup = () => setProfilePopup(null);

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
        <div className="flex justify-between items-center p-4 border-b border-gray-300 flex-wrap sm:flex-nowrap">
          <div className="flex items-center space-x-4 flex-nowrap">
            {!CARPanel && (
              <button
                onClick={() => setCARPanel(true)}
                className="p-1.5 sm:p-2"
                aria-label="Open panel"
              >
                <img
                  src="/layout-left.svg"
                  className="w-5 h-5 sm:w-6 sm:h-6"
                  alt="Open panel"
                />
              </button>
            )}
            <h2 className="text-base font-semibold text-white truncate sm:text-lg">
              {selectedRoom}
            </h2>
          </div>
          <div className="flex items-center space-x-2 z-20 flex-nowrap">
            <div className="flex border border-gray-500 rounded-lg overflow-hidden">
              <button
                className={`p-1.5 text-sm text-white ${
                  sort === "new"
                    ? "bg-blue-500"
                    : "bg-gray-500 hover:bg-gray-600"
                } sm:p-2 sm:text-base`}
                onClick={handleNewClick}
              >
                Új
              </button>
              <button
                className={`p-1.5 text-sm text-white ${
                  sort === "top"
                    ? "bg-blue-500"
                    : "bg-gray-500 hover:bg-gray-600"
                } sm:p-2 sm:text-base`}
                onClick={handleTopClick}
              >
                Top
              </button>
            </div>
            {/* Search icon button for mobile, input for larger screens */}
            <div className="sm:hidden">
              <button
                onClick={() =>
                  openModal("searchModal", {
                    searchTerm,
                    setSearchTerm,
                    fetchMessages,
                    sort,
                    timeFilter,
                    isFetching,
                  })
                }
                className="bg-blue-500 text-white p-1.5 rounded-lg hover:bg-blue-600 sm:p-2"
                aria-label="Keresés"
              >
                <img
                  src="./search.svg"
                  className="w-5 h-5 sm:w-6 sm:h-6"
                  alt="Keresés"
                />
              </button>
            </div>
            <div className="hidden sm:flex items-center space-x-2">
              <input
                type="text"
                placeholder="Keresés..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="min-w-0 flex-1 p-1.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-black text-sm sm:p-2 sm:text-base"
              />
              <button
                onClick={() => fetchMessages(sort, timeFilter)}
                className="bg-blue-500 text-white p-1.5 rounded-lg hover:bg-blue-600 sm:p-2"
                disabled={isFetching}
              >
                <img
                  src="./search.svg"
                  className="w-5 h-5 sm:w-6 sm:h-6"
                  alt="Keresés"
                />
              </button>
            </div>
            <button
              onClick={() =>
                openModal("createForumPost", {
                  categoryId: selectedCategoryId,
                  roomId: selectedRoomId,
                  userId: session.user.id,
                  username: session.user.name,
                })
              }
              className="bg-blue-500 text-white p-1.5 rounded-lg hover:bg-blue-600 sm:p-2"
            >
              <img
                src="./add2.svg"
                className="w-5 h-5 sm:w-6 sm:h-6"
                alt="Hozzáadás"
              />
            </button>
          </div>
        </div>
        <div
          ref={messagesRef}
          className="flex-1 p-4 overflow-y-auto space-y-3 custom-scrollbar"
        >
          {messages[selectedRoomId]?.map((msg, index) => (
            <div
              key={index}
              className="flex bgt1 p-4 rounded-lg shadow-md w-full mx-auto relative group"
            >
              <div className="flex flex-col items-center space-y-1 mr-4">
                <button
                  className="text-gray-400 hover:text-orange-500 transition"
                  onClick={() => handleUpvote(msg._id)}
                >
                  ▲
                </button>
                <span className="font-semibold text-white">
                  {msg.totalVotes || 0}
                </span>
                <button
                  className="text-gray-400 hover:text-blue-500 transition"
                  onClick={() => handleDownvote(msg._id)}
                >
                  ▼
                </button>
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2">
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
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-semibold cursor-pointer ${getSenderColorClass(
                        msg.role
                      )}`}
                      onClick={(e) => handleNameClick(msg, e)}
                    >
                      {msg.sender.name || msg.sender}
                    </span>
                    {getRoleIcon(msg.role)}
                    <span className="text-sm text-gray-500">
                      {msg.title || "Üzenet"} •{" "}
                      {new Date(msg.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
                <p className="text-white mt-2">
                  {msg.text.split("\n").map((line, index) => (
                    <span key={index}>
                      <span
                        className={
                          index < msg.text.split("\n").length - 1
                            ? "text-red-500 text-lg font-bold"
                            : "text-white"
                        }
                      >
                        {line}
                      </span>
                      {index < msg.text.split("\n").length - 1 && <br />}
                    </span>
                  ))}
                </p>
                {msg.attachments && msg.attachments.length > 0 && (
                  <div className="mt-2">
                    {msg.attachments.map((attachment, idx) => {
                      const fileType = attachment
                        .split(".")
                        .pop()
                        .toLowerCase();
                      if (["jpg", "jpeg", "png", "gif"].includes(fileType)) {
                        return (
                          <img
                            key={idx}
                            src={attachment}
                            alt="Csatolmány"
                            className="max-w-auto max-h-40 rounded-md"
                          />
                        );
                      } else if (["mp4", "webm"].includes(fileType)) {
                        return (
                          <video
                            key={idx}
                            controls
                            className="max-w-auto max-h-80 rounded-md"
                          >
                            <source
                              src={attachment}
                              type={`video/${fileType}`}
                            />
                          </video>
                        );
                      } else {
                        return (
                          <a
                            key={idx}
                            href={attachment}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 underline"
                          >
                            Fájl letöltése
                          </a>
                        );
                      }
                    })}
                  </div>
                )}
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
                      session.user.id == msg.userId || session.user.role >= 1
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
          ))}
          {loadingMore && (
            <p className="text-center text-gray-400">Töltés...</p>
          )}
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
                  onClick={closeProfilePopup}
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
                      const domain = "topartiforum.eu"; //localhost:3000
                      const useSSL = true; //alapból false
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
      </div>
    </div>
  );
}
