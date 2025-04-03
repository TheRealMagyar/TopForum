"use client";
import { useState, useEffect, useRef } from "react";
import { FiShield, FiTrash2, FiClock } from "react-icons/fi";
import { sendForumMessage } from "@/utils/fetchFunctions";
import { useSession } from "next-auth/react";
import { fetchOldMessages } from "@/utils/fetchFunctions";
import { io } from "socket.io-client";

import { env } from "@/app/env";

export default function WhistleChannel({
  selectedRoom,
  roomCategories,
  userName,
  messages,
  setMessages,
  input,
  setInput,
  oldestMessageDate,
  setOldestMessageDate,
  CARPanel,
  setCARPanel,
}) {
  const { data: session } = useSession();
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const messagesRef = useRef(null);
  const [firstTime, setFirstTime] = useState(false);
  const [timeoutRemaining, setTimeoutRemaining] = useState(null); // 15 perces timeout visszaszámláló
  const [lastMessageTime, setLastMessageTime] = useState(null); // Utolsó üzenetküldés ideje

  // Ellenőrzi, hogy moderátor-e a felhasználó (role > 0)
  const isModerator = session?.user?.role > 0;

  // Visszaszámláló logika (15 perc = 900 másodperc)
  useEffect(() => {
    if (timeoutRemaining !== null && timeoutRemaining > 0) {
      const interval = setInterval(() => {
        setTimeoutRemaining((prev) => {
          if (prev <= 0.1) {
            clearInterval(interval);
            return null; // Visszaáll nullára, ha lejárt
          }
          return prev - 0.1; // 0.1 másodpercenként csökken
        });
      }, 100); // 100ms frissítés
      return () => clearInterval(interval);
    }
  }, [timeoutRemaining]);

  // Utolsó üzenet idejének ellenőrzése a localStorage-ból
  useEffect(() => {
    const storedTime = localStorage.getItem("lastAnonymousMessageTime");
    if (storedTime) {
      const timeElapsed = (Date.now() - parseInt(storedTime)) / 1000; // Másodpercben
      if (timeElapsed < 900) {
        setTimeoutRemaining(900 - timeElapsed); // Hátralévő idő beállítása
        setLastMessageTime(parseInt(storedTime));
      }
    }
  }, []);

  // Anonim üzenet küldése
  const handleSendAnonymousMessage = () => {
    if (input.trim() !== "" && timeoutRemaining === null) {
      sendForumMessage(
        selectedCategoryId,
        selectedRoomId,
        "Anonymous", // Névtelen feladó
        null, // Nincs userId
        input
      );
      setInput(""); // Üres input mező
      setTimeoutRemaining(900); // 15 perc timeout indul
      const currentTime = Date.now();
      setLastMessageTime(currentTime);
      localStorage.setItem("lastAnonymousMessageTime", currentTime); // Tárolás
    }
  };

  // Socket.IO kapcsolat (csak moderátorok számára)
  useEffect(() => {
    // Socket inicializálása
    const socketProtocol = env.SOCKET_USE_SSL === "true" ? "https" : "http";
    const socket = io(
      `${socketProtocol}://${env.SOCKET_HOST}` || "http://localhost:3002"
    );

    if (!isModerator) return;

    socket.on("connect", () => console.log("✅ Connected to the server"));
    socket.on("message", (data) => {
      if (data.roomId === selectedRoomId) {
        setMessages((prev) => [...prev, data]);
      }
    });
    socket.on("disconnect", () => console.log("❌ Disconnected from server"));

    return () => {
      socket.off("message");
      socket.off("connect");
      socket.off("disconnect");
    };
  }, [selectedRoomId, isModerator]);

  // Szoba és kategória ID lekérése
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

  // Régi üzenetek betöltése (csak moderátorok számára)
  useEffect(() => {
    if (!isModerator || !messagesRef.current) return;

    const messageContainer = messagesRef.current;
    const handleScroll = async () => {
      if (messageContainer.scrollTop === 0 && !loadingMore) {
        setLoadingMore(true);
        const previousHeight = messageContainer.scrollHeight;
        const oldMessages = await fetchOldMessages(
          selectedCategoryId,
          selectedRoomId,
          oldestMessageDate
        );
        if (oldMessages.length > 0) {
          setMessages((prev) => [...oldMessages, ...prev]);
          setOldestMessageDate(oldMessages[0].createdAt);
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
  }, [selectedRoomId, loadingMore, isModerator]);

  // Automatikus görgetés az új üzenetekhez (moderátorok számára)
  useEffect(() => {
    if (!isModerator || firstTime || messages.length === 0) return;
    const messageContainer = messagesRef.current;
    if (!messageContainer) return;
    messageContainer.scrollTop = messageContainer.scrollHeight;
    setFirstTime(true);
  }, [messages, isModerator]);

  // Segédfüggvények a szoba és kategória ID-khoz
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

  return (
    <div className="flex-1 flex flex-col text-white bgdef2 h-full">
      <div className="p-4 border-b border-gray-300">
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
          {selectedRoom} - Névtelen Üzenetek
        </h2>
      </div>

      {isModerator ? (
        // Moderátorok számára chat felület
        <div
          ref={messagesRef}
          className="flex-1 p-4 overflow-y-auto space-y-3 custom-scrollbar"
        >
          {loadingMore && (
            <p className="text-center text-gray-400">Töltés...</p>
          )}
          {messages.map((msg, index) => (
            <div
              key={index}
              className="message relative flex gap-3 p-2 rounded-md hover:bg-white hover:bg-opacity-10"
            >
              <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-gray-600 text-sm">A</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white">
                    Anonymous
                  </span>
                  <p className="text-sm text-gray-500">
                    • {new Date(msg.createdAt).toLocaleString()}
                  </p>
                </div>
                <p className="p-2 rounded-md md text-gray-100">{msg.text}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        // Nem moderátorok számára üzenetküldési felület
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <p className="text-center text-gray-300 mb-4">
            Írj NÉVTELENÜL a moderátoroknak, akármiről, akármilyen véleményzés
            visszajelzés fejlesztés, nem egyetértés stb. Az ide küldött
            üzeneteket csak a moderátorok láthatják majd viszont nem fogják
            tudni ki küldte, csak 15 percenként küldhetsz ide üzenetet.
          </p>
          <div className="relative w-full max-w-md">
            {timeoutRemaining !== null && (
              <div className="absolute -top-8 left-0 right-0 text-center text-blue-500 font-semibold">
                ⏲️ Új üzenet küldésig: {Math.ceil(timeoutRemaining / 60)} perc
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Írj egy üzenetet..."
                className="flex-1 p-2 bg-white text-black border border-gray-400 rounded-lg"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSendAnonymousMessage();
                  }
                }}
                disabled={timeoutRemaining !== null}
              />
              <button
                onClick={handleSendAnonymousMessage}
                className={`p-2 rounded-lg text-white ${
                  timeoutRemaining !== null
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-500 hover:bg-blue-600"
                }`}
                disabled={timeoutRemaining !== null}
              >
                ➤
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
