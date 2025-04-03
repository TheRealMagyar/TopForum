import React, { memo, useState, useEffect } from "react";
import ChatChannel from "../tunder/chatChannel";
import TunderRoom from "./tunderRoom";
import { io } from "socket.io-client";

import { env } from "@/app/env";

export const RightPanel = memo(
  ({
    className,
    screenWidth,
    setActivePanel,
    chatStatus,
    onBackClick,
    showRightBorder,
    rooms,
    OpenChat,
    selectedRoom,
    input,
    setInput,
    currentUser,
    setRooms,
  }) => {
    const [otherUserName, setOtherUserName] = useState("");

    // Socket.IO kezelés
    useEffect(() => {
      // Socket inicializálása
      const socketProtocol = env.SOCKET_USE_SSL === "true" ? "https" : "http";
      const socket = io(
        `${socketProtocol}://${env.SOCKET_HOST}` || "http://localhost:3002"
      );

      socket.on("connect", () => console.log("✅ Csatlakozva a szerverhez"));
      socket.on("new-match", (data) => {
        if (data._id !== null) {
          setRooms((prev) => [...prev, data]);
        }
      });
      socket.on("disconnect", () => console.log("❌ Leválasztva a szerverről"));
      return () => {
        socket.off("new-match");
        socket.off("connect");
        socket.off("disconnect");
      };
    }, [rooms]);

    return (
      <div
        className={`${className} p-4 bgdef2 ${
          showRightBorder ? "border-r border-gray-300" : ""
        } relative`}
      >
        {!chatStatus ? (
          <>
            {screenWidth < 1255 && (
              <button
                onClick={() => setActivePanel("middle")}
                className="absolute top-2 left-2 text-black"
              >
                ⬅️
              </button>
            )}
            <h1 className="text-white">Chat Szobák</h1>
            {currentUser._id == null ? (
              <p className="text-gray-500">Betöltés...</p>
            ) : (
              <div className="border-t-2 border-gray-500 pt-4">
                {rooms.length ? (
                  rooms.map((room, index) => {
                    return (
                      <TunderRoom
                        key={room._id || index}
                        room={room}
                        setRooms={setRooms}
                        OpenChat={OpenChat}
                        currentUser={currentUser}
                        setOtherUserName={setOtherUserName}
                      />
                    );
                  })
                ) : (
                  <p className="text-gray-500">Egy szoba sem elérhető...</p>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col h-full">
            <div className="flex items-center mb-4">
              <button
                onClick={onBackClick}
                className="text-black font-semibold"
              >
                <img src="./logout2.svg" />
              </button>
              <h2 className="text-lg font-semibold ml-2 text-white">{`${
                otherUserName || "Ismeretlen"
              } szobája`}</h2>
            </div>
            <ChatChannel
              selectedRoom={selectedRoom}
              input={input}
              setInput={setInput}
            />
          </div>
        )}
      </div>
    );
  }
);
