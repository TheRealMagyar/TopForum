"use client";
import { useState, useEffect } from "react";
import ChatChannel from "./msgPanel/chatChannel";
import MusicChannel from "./msgPanel/musicChannel";
import RulesChannel from "./msgPanel/rulesChannel";
import PostChannel from "./msgPanel/postChannel";
import ModVoteChannel from "./msgPanel/modVoteChannel";
import { getForumMessages } from "@/utils/fetchFunctions";
import WhistleChannel from "./msgPanel/whistleChannel";
import LogChannel from "./msgPanel/logChannel";
import ParliamentChannel from "./msgPanel/parliamentChannel";
import { useSession, signOut } from "next-auth/react";
export default function MsgPanel({
  selectedRoomTypes,
  roomCategories,
  selectedRoom,
  userName,
  userEmail,
  punishments,
  setPunishments,
  CARPanel,
  setCARPanel,
  socket,
  customEmojis,
  setCustomEmojis,
}) {
  const [input, setInput] = useState("");
  const { data: session } = useSession();
  const [messages, setMessages] = useState({});
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [oldestMessageDate, setOldestMessageDate] = useState({ "": null });

  // Socket.IO kezelés %%%
  useEffect(() => {
    socket.on("message", (data) => {
      if (data.roomId === selectedRoomId) {
        setMessages((prev) => ({
          ...prev,
          [selectedRoomId]: [...(prev[selectedRoomId] || []), data],
        }));
      }
    });
    socket.on("update-message", (updatedMessage) => {
      if (updatedMessage.roomId === selectedRoomId) {
        setMessages((prev) => ({
          ...prev,
          [selectedRoomId]: prev[selectedRoomId].map((msg) =>
            msg._id === updatedMessage._id
              ? {
                  ...msg,
                  text: updatedMessage.text,
                  attachments: updatedMessage.attachments,
                  ratings: updatedMessage.ratings || [],
                  updatedAt: updatedMessage.updatedAt,
                }
              : msg
          ),
        }));
      }
    });
    socket.on("userMuted", (data) => {
      if (data.userId === session?.user?.id) {
        setPunishments({
          ...punishments,
          activeMute: true,
          muteEnds: data.muteEnds,
        });
      }
    });
    socket.on("logout", () => {
      console.log("Logout event received, signing out...");
      signOut({ callbackUrl: "/" });
    });
    socket.on("disconnect", () => console.log("❌ Leválasztva a szerverről"));
    return () => {
      socket.off("message");
      socket.off("disconnect");
    };
  }, [selectedRoomId, setMessages, setPunishments, punishments]);

  // Szobák keresése név alapján
  function getRoomIdByName(categories, roomName) {
    for (const category of categories) {
      const room = category.rooms.find((r) => r.name === roomName);
      if (room) {
        return room._id;
      }
    }
    return null;
  }

  // Kategória ID keresése szobanév alapján
  function getCategoryIdByRoomName(categories, roomName) {
    for (const category of categories) {
      if (category.rooms.some((r) => r.name === roomName)) {
        return category._id;
      }
    }
    return null;
  }

  // Szoba és kategória ID frissítése
  useEffect(() => {
    if (!roomCategories || !selectedRoom) return;

    setSelectedRoomId(getRoomIdByName(roomCategories, selectedRoom));
    setSelectedCategoryId(
      getCategoryIdByRoomName(roomCategories, selectedRoom)
    );
  }, [selectedRoom, roomCategories]);

  // Üzenetek lekérése
  useEffect(() => {
    if (!selectedRoomId || !selectedCategoryId) return;
    if (selectedRoomTypes.includes("poszt")) return;

    const fetchMessages = async () => {
      try {
        const messages = await getForumMessages(
          selectedCategoryId,
          selectedRoomId
        );
        console.log("Üzenetek:", messages);
        setMessages((prev) => ({
          ...prev,
          [selectedRoomId]: messages,
        }));
        setOldestMessageDate((prev) => ({
          ...prev,
          [selectedRoomId]: messages?.[0]?.createdAt ?? null,
        }));
      } catch (error) {
        console.error("Hiba az üzenetek lekérésekor:", error);
      }
    };

    fetchMessages();
    const intervalId = setInterval(fetchMessages, 4000);
    const onRefresh = () => fetchMessages();
    window.addEventListener("forum-refresh", onRefresh);
    return () => {
      clearInterval(intervalId);
      window.removeEventListener("forum-refresh", onRefresh);
    };
  }, [selectedRoomId, selectedCategoryId]);

  if (selectedRoomTypes.includes("chat")) {
    return (
      <ChatChannel
        roomCategories={roomCategories}
        selectedRoom={selectedRoom}
        userName={userName}
        userEmail={userEmail}
        messages={messages}
        setMessages={setMessages}
        input={input}
        setInput={setInput}
        oldestMessageDate={oldestMessageDate}
        setOldestMessageDate={setOldestMessageDate}
        punishments={punishments}
        setPunishments={setPunishments}
        CARPanel={CARPanel}
        setCARPanel={setCARPanel}
        customEmojis={customEmojis}
        setCustomEmojis={setCustomEmojis}
      />
    );
  } else if (selectedRoomTypes.includes("music")) {
    return (
      <MusicChannel
        roomCategories={roomCategories}
        selectedRoom={selectedRoom}
        userName={userName}
        userEmail={userEmail}
        messages={messages}
        setMessages={setMessages}
        input={input}
        setInput={setInput}
        oldestMessageDate={oldestMessageDate}
        setOldestMessageDate={setOldestMessageDate}
        punishments={punishments}
        setPunishments={setPunishments}
        CARPanel={CARPanel}
        setCARPanel={setCARPanel}
      />
    );
  } else if (selectedRoomTypes.includes("poszt")) {
    return (
      <PostChannel
        roomCategories={roomCategories}
        selectedRoom={selectedRoom}
        userName={userName}
        userEmail={userEmail}
        messages={messages}
        setMessages={setMessages}
        input={input}
        setInput={setInput}
        oldestMessageDate={oldestMessageDate}
        setOldestMessageDate={setOldestMessageDate}
        CARPanel={CARPanel}
        setCARPanel={setCARPanel}
      />
    );
  } else if (selectedRoomTypes.includes("rules")) {
    return (
      <RulesChannel
        selectedRoom={selectedRoom}
        CARPanel={CARPanel}
        setCARPanel={setCARPanel}
      />
    );
  } else if (selectedRoomTypes.includes("vote")) {
    return (
      <ModVoteChannel
        roomCategories={roomCategories}
        selectedRoom={selectedRoom}
        userName={userName}
        userEmail={userEmail}
        CARPanel={CARPanel}
        setCARPanel={setCARPanel}
        socket={socket}
      />
    );
  } else if (selectedRoomTypes.includes("whistle")) {
    return (
      <WhistleChannel
        roomCategories={roomCategories}
        selectedRoom={selectedRoom}
        userName={userName}
        userEmail={userEmail}
        messages={messages}
        setMessages={setMessages}
        input={input}
        setInput={setInput}
        oldestMessageDate={oldestMessageDate}
        setOldestMessageDate={setOldestMessageDate}
        CARPanel={CARPanel}
        setCARPanel={setCARPanel}
      />
    );
  } else if (selectedRoomTypes.includes("log")) {
    return (
      <LogChannel
        selectedRoom={selectedRoom}
        CARPanel={CARPanel}
        setCARPanel={setCARPanel}
      />
    );
  } else if (selectedRoomTypes.includes("parliament")) {
    return (
      <ParliamentChannel
        selectedRoom={selectedRoom}
        CARPanel={CARPanel}
        setCARPanel={setCARPanel}
        socket={socket}
      />
    );
  }
}
