"use client";
import { useEffect, useState, useRef } from "react";
import { useSession } from "next-auth/react";
import { io } from "socket.io-client";
import "@/styles/categoriesandrooms.css";

import { env } from "@/app/env";

// Socket inicializálása
// Socket inicializálása
const socketProtocol = env.SOCKET_USE_SSL === "true" ? "https" : "http";
const socket = io(
  `${socketProtocol}://${env.SOCKET_HOST}` || "http://localhost:3002"
);

export default function ChatChannel({ selectedRoom, input, setInput }) {
  const { data: session } = useSession();
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const scrollRef = useRef(null);

  // Socket.IO kezelés
  useEffect(() => {
    socket.on("connect", () => console.log("✅ Csatlakozva a szerverhez"));
    socket.on("tunder-message", (data) => {
      if (data.roomId === selectedRoom?._id) {
        setMessages((prev) => {
          // Ellenőrizzük, hogy az üzenet már szerepel-e
          if (!prev.some((msg) => msg._id === data._id)) {
            return [...prev, data];
          }
          return prev;
        });
      }
    });
    socket.on("disconnect", () => console.log("❌ Leválasztva a szerverről"));
    return () => {
      socket.off("tunder-message");
      socket.off("connect");
      socket.off("disconnect");
    };
  }, [selectedRoom?._id]);

  const fetchMessages = async (before = null) => {
    if (!selectedRoom?._id || loading || !hasMore) {
      return; // Ne fusson, ha nincs szoba, már tölt, vagy nincs több üzenet
    }

    setLoading(true);
    try {
      const url = before
        ? `/api/tunder/messages?roomId=${selectedRoom._id}&before=${before}`
        : `/api/tunder/messages?roomId=${selectedRoom._id}`;
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();
      console.log("Fetched messages:", data);

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch messages");
      }

      if (data.length < 40) {
        setHasMore(false); // Ha kevesebb mint 40 üzenet van, nincs több
      }

      setMessages((prev) => {
        // Szűrjük ki a duplikált üzeneteket
        const newMessages = data.filter(
          (newMsg) => !prev.some((msg) => msg._id === newMsg._id)
        );
        return [...newMessages, ...prev]; // Új üzenetek az elejére
      });
      setError(null);
    } catch (error) {
      console.error("Fetch error:", error.message);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    try {
      const response = await fetch("/api/tunder/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: input,
          sender: session?.user?.id,
          roomId: selectedRoom._id,
          name: session?.user?.name,
        }),
      });

      if (!response.ok) throw new Error("Failed to send message");
      setInput(""); // Ürítjük a beviteli mezőt
    } catch (error) {
      console.error("Send message error:", error.message);
    }
  };

  // Görgetés figyelése
  useEffect(() => {
    const handleScroll = () => {
      if (scrollRef.current) {
        const { scrollTop } = scrollRef.current;
        if (scrollTop === 0 && hasMore && !loading) {
          const oldestMessage = messages[0];
          if (oldestMessage) {
            fetchMessages(oldestMessage.createdAt); // További üzenetek betöltése
          }
        }
      }
    };

    const scrollElement = scrollRef.current;
    if (scrollElement) {
      scrollElement.addEventListener("scroll", handleScroll);
    }

    return () => {
      if (scrollElement) {
        scrollElement.removeEventListener("scroll", handleScroll);
      }
    };
  }, [messages, hasMore, loading]);

  // Kezdeti üzenetek betöltése
  useEffect(() => {
    if (selectedRoom?._id) {
      setMessages([]); // Töröljük a korábbi üzeneteket
      setHasMore(true); // Új szoba, lehet több üzenet
      fetchMessages(); // Csak egyszer fut le szoba váltáskor
    }
  }, [selectedRoom?._id]);

  return (
    <div className="flex-1 flex flex-col">
      <div className="flex flex-col h-full">
        {/* Üzenetek szekció */}
        <div
          ref={scrollRef}
          className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-200px)] custom-scrollbar2"
        >
          {loading && <p>Betöltés...</p>}
          {messages.length > 0 &&
          (messages[0]?._id != null || messages[1]?._id != null) ? (
            messages
              .filter((msg) => msg && msg._id) // Csak érvényes üzenetek renderelése
              .map((msg) => (
                <div
                  key={msg._id}
                  className={`flex flex-col ${
                    msg.userId === session?.user?.id
                      ? "items-end"
                      : "items-start"
                  }`}
                >
                  <span className="text-xs text-gray-500">
                    {msg.name || "Unknown"}
                  </span>
                  <div
                    className={`p-2 rounded-lg shadow max-w-xs ${
                      msg.userId === session?.user?.id
                        ? "bg-blue-500 text-white"
                        : "bg-white"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))
          ) : (
            <p className="text-gray-600">Még nincs üzenet :/</p>
          )}
        </div>

        {/* Beviteli mező */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Írj egy üzenetet..."
            className="flex-1 p-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
            onKeyDown={(e) => {
              if (e.key === "Enter" && input.trim() !== "") {
                handleSendMessage();
              }
            }}
          />
          <button
            onClick={handleSendMessage}
            className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600"
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}
