"use client";

import React, { useState, useEffect, useRef, memo } from "react";
import { useSession } from "next-auth/react";
import { getUserInfo } from "@/utils/fetchFunctions";
import { LeftPanel } from "../components/tunder/leftPanel";
import { RightPanel } from "../components/tunder/rightPanel";
import { MiddlePanel } from "../components/tunder/middlePanel";
import useLoading from "../components/hooks/useLoading";
import Loading from "@/app/components/loading";

function Tunder() {
  const { isLoading } = useLoading("/");
  const { data: session, status } = useSession();

  // **Állapotok**
  const [currentUser, setCurrentUser] = useState({
    name: "Loading...",
    email: null,
    _id: null,
    image: null,
    interests: [],
  });
  const [newInterest, setNewInterest] = useState("");
  const [otherUser, setOtherUser] = useState({
    name: "Loading...",
  });
  const [rooms, setRooms] = useState([]);
  const [chatStatus, setChatStatus] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatUserNames, setChatUserNames] = useState({});
  const [input, setInput] = useState("");
  const [screenWidth, setScreenWidth] = useState(0);
  const [activePanel, setActivePanel] = useState("middle");
  // **Képernyőméret figyelése**
  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // **Felhasználói adatok betöltése session alapján**
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const email = session.user.email;
      getUserInfo(session.user.id)
        .then((userData) => {
          // Feltételezem, hogy az email alapján is működhet, vagy userId kell
          if (userData) {
            setCurrentUser((prev) => ({
              ...prev,
              name: userData.userName || "Loading...",
              email: email || null,
              image: userData.image || null,
              _id: userData._id || session.user.id, // Ha a getUserInfo ad vissza _id-t
            }));
          }
        })
        .catch((error) => {
          console.error("Hiba a felhasználói adatok lekérdezése során:", error);
        });
      fetchInterests();
      fetchRooms();
      fetchRandomUser();
    }
  }, [session, status]);

  // **Üzenetek betöltése a kiválasztott szobához**
  useEffect(() => {
    if (selectedRoom) fetchMessages();
  }, [selectedRoom]);

  // **Felhasználónevek lekérése a szobákhoz**
  // useEffect(() => {
  //   if (rooms.length > 0) fetchUserNames();
  // }, [rooms]);

  // **API függvények**
  // const getUserIdByEmail = async (email) => {
  //   try {
  //     const res = await fetch(`/api/user/getUserId?email=${email}`);
  //     if (!res.ok) throw new Error("Failed to fetch user ID");
  //     const { userId } = await res.json();
  //     return userId || null;
  //   } catch (error) {
  //     console.error("Error fetching user ID:", error);
  //     return null;
  //   }
  // };

  const fetchInterests = async () => {
    try {
      const res = await fetch("/api/user/interests");
      if (!res.ok) throw new Error("Failed to fetch interests");
      const { interests } = await res.json();
      setCurrentUser((prev) => ({ ...prev, interests: interests || [] }));
    } catch (error) {
      console.error("Fetch error:", error);
    }
  };

  const fetchRooms = async () => {
    try {
      const res = await fetch(`/api/tunder/getRooms?userId=${session.user.id}`);
      if (!res.ok) throw new Error("Error fetching rooms");
      const { rooms } = await res.json();
      setRooms(rooms || []);
    } catch (error) {
      console.error(error.message || "Something went wrong");
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await fetch(
        `/api/tunder/messages?roomId=${selectedRoom._id}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch messages");
      }

      const data = await response.json();
      setMessages(data); // Az üzenetek tömbje közvetlenül a válaszban van
    } catch (error) {
      console.error("Fetch error:", error.message);
    }
  };

  const fetchRandomUser = async () => {
    try {
      const res = await fetch("/api/tunder/randomUser");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        console.warn(data.error || "Error fetching random user");
        return;
      }
      setOtherUser(data.user);
    } catch (error) {
      console.warn(error?.message || "Error fetching random user");
    }
  };

  // **Handler függvények**
  const handleAddInterest = async () => {
    if (!newInterest.trim()) return;
    if (newInterest.length > 14) {
      console.error("Az érdeklődés nem lehet hosszabb 14 karakternél!");
      return;
    }
    if (currentUser.interests.length >= 12) {
      console.error("Maximum 12 érdeklődésed lehet!");
      return;
    }
    try {
      const res = await fetch("/api/user/interests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newInterest: newInterest.trim() }),
      });
      if (!res.ok) throw new Error("Failed to add interest");
      const { interests } = await res.json();
      setCurrentUser((prev) => ({ ...prev, interests }));
      setNewInterest("");
    } catch (error) {
      console.error("Error adding interest:", error);
    }
  };

  const handleRemoveInterest = async (interestToRemove) => {
    try {
      const res = await fetch("/api/user/interests", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interestToRemove }),
      });
      if (!res.ok) throw new Error("Failed to remove interest");
      const { interests } = await res.json();
      setCurrentUser((prev) => ({ ...prev, interests }));
    } catch (error) {
      console.error("Error removing interest:", error);
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    const newMessage = {
      text: input,
      sender: currentUser._id,
      email: "sex@gmail.com",
      roomId: selectedRoom._id,
    };
    try {
      const res = await fetch("/api/tunder/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMessage),
      });
      if (!res.ok) throw new Error("Failed to send message");
      setMessages((prev) => [...prev, newMessage]);
      setInput("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const OpenChat = (roomObject) => {
    setChatStatus(true);
    setSelectedRoom(roomObject);
  };

  const onBackClick = () => setChatStatus(false);

  // **Renderelés**
  if (isLoading) {
    return <Loading />;
  }

  return (
    <div
      className="flex bgdef2 w-full"
      style={{ height: "100%" }}
    >
      {screenWidth == 0 ? (
        " "
      ) : screenWidth >= 1255 ? (
        <>
          <LeftPanel
            className="w-1/3"
            screenWidth={screenWidth}
            setActivePanel={setActivePanel}
            currentUser={currentUser}
            newInterest={newInterest}
            setNewInterest={setNewInterest}
            handleAddInterest={handleAddInterest}
            handleRemoveInterest={handleRemoveInterest}
            showRightBorder={true}
          />
          <MiddlePanel
            className="w-1/3"
            screenWidth={screenWidth}
            setActivePanel={setActivePanel}
            showRightBorder={true}
            otherUser={otherUser}
            fetchRandomUser={fetchRandomUser}
          />
          <RightPanel
            className="w-1/3"
            screenWidth={screenWidth}
            setActivePanel={setActivePanel}
            chatStatus={chatStatus}
            onBackClick={onBackClick}
            showRightBorder={false}
            rooms={rooms}
            setRooms={setRooms}
            chatUserNames={chatUserNames}
            OpenChat={OpenChat}
            selectedRoom={selectedRoom}
            messages={messages}
            sendMessage={sendMessage}
            input={input}
            setInput={setInput}
            currentUser={currentUser}
          />
        </>
      ) : screenWidth >= 724 ? (
        <>
          <LeftPanel
            className="w-1/2"
            screenWidth={screenWidth}
            setActivePanel={setActivePanel}
            currentUser={currentUser}
            newInterest={newInterest}
            setNewInterest={setNewInterest}
            handleAddInterest={handleAddInterest}
            handleRemoveInterest={handleRemoveInterest}
            showRightBorder={true}
          />
          {activePanel === "chats" ? (
            <RightPanel
              className="w-1/2"
              screenWidth={screenWidth}
              setActivePanel={setActivePanel}
              chatStatus={chatStatus}
              onBackClick={onBackClick}
              showRightBorder={false}
              rooms={rooms}
              setRooms={setRooms}
              chatUserNames={chatUserNames}
              OpenChat={OpenChat}
              selectedRoom={selectedRoom}
              messages={messages}
              sendMessage={sendMessage}
              input={input}
              setInput={setInput}
              currentUser={currentUser}
            />
          ) : (
            <MiddlePanel
              className="w-1/2"
              screenWidth={screenWidth}
              setActivePanel={setActivePanel}
              showRightBorder={false}
              otherUser={otherUser}
              fetchRandomUser={fetchRandomUser}
            />
          )}
        </>
      ) : (
        <>
          {activePanel === "profile" && (
            <LeftPanel
              className="w-full"
              screenWidth={screenWidth}
              setActivePanel={setActivePanel}
              currentUser={currentUser}
              newInterest={newInterest}
              setNewInterest={setNewInterest}
              handleAddInterest={handleAddInterest}
              handleRemoveInterest={handleRemoveInterest}
              showRightBorder={false}
            />
          )}
          {activePanel === "middle" && (
            <MiddlePanel
              className="w-full"
              screenWidth={screenWidth}
              setActivePanel={setActivePanel}
              showRightBorder={false}
              otherUser={otherUser}
              fetchRandomUser={fetchRandomUser}
            />
          )}
          {activePanel === "chats" && (
            <RightPanel
              className="w-full"
              screenWidth={screenWidth}
              setActivePanel={setActivePanel}
              chatStatus={chatStatus}
              onBackClick={onBackClick}
              showRightBorder={false}
              rooms={rooms}
              setRooms={setRooms}
              chatUserNames={chatUserNames}
              OpenChat={OpenChat}
              selectedRoom={selectedRoom}
              messages={messages}
              sendMessage={sendMessage}
              input={input}
              setInput={setInput}
              currentUser={currentUser}
            />
          )}
        </>
      )}
    </div>
  );
}

export default Tunder;
