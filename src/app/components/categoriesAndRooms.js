"use client";
import { useModal } from "@/utils/ModalProvider";
import { useState, useEffect } from "react";
import "@/styles/categoriesandrooms.css";

export default function CategoriesAndRooms({
  roomCategories = [], // Alapértelmezett érték üres tömb
  selectedRoom,
  setSelectedRoom,
  CARPanel,
  setCARPanel,
  sessionRole, // Új prop: sessionRole
  isWideScreen,
  socket,
}) {
  const { openModal } = useModal();
  const [onlineUsers, setOnlineUsers] = useState();
  const [first, setFirst] = useState(0);

  useEffect(() => {
    if (first == 1) return;
    setFirst(1);

    socket.on("connect", () => console.log("✅ Csatlakozva a szerverhez"));
    // Eseménykezelő az online userek számának frissítésére
    socket.on("onlineUsers", (count) => {
      console.log("Online users updated:", count);
      setOnlineUsers(count); // Állapot frissítése
    });

    socket.on("disconnect", () => console.log("❌ Leválasztva a szerverről"));
    return () => {
      socket.off("connect");
      socket.off("disconnect");
    };
  }, []); // Üres dependency array, hogy csak egyszer fusson le a mountoláskor

  console.log("roomCategories:", roomCategories); // Debug

  if (!Array.isArray(roomCategories)) {
    console.error("roomCategories is not an array:", roomCategories);
    return <div>Hiba történt az adatok betöltésekor.</div>;
  }
  const getRoomIcon = (type) => {
    switch (type) {
      case "chat":
        return <img className="mr-2 flex space-x-2" src="/msg.svg" />;
      case "rules":
        return <img className="mr-2 flex space-x-2" src="/rules.svg" />;
      case "music":
        return <img className="mr-2 flex space-x-2" src="/music.svg" />;
      case "poszt":
        return <img className="mr-2 flex space-x-2" src="/post.svg" />;
      case "image":
        return <img className="mr-2 flex space-x-2" src="/img.svg" />;
      case "vote":
        return <img className="mr-2 flex space-x-2" src="/votes.svg" />;
      case "log":
        return <img className="mr-2 flex space-x-2" src="/log.svg" />;
      case "whistle":
        return <img className="mr-2 flex space-x-2" src="/whistle.svg" />;
      case "parliament":
        return <img className="mr-2 flex space-x-2" src="/parliament.svg" />;
      default:
        return null;
    }
  };

  return (
    <div
      className={`${
        isWideScreen ? `w-1/4 custom-scrollbar2` : ""
      } p-4 max-h-screen bgdef`}
    >
      {/* Online users container */}
      <div className="mb-4 flex justify-between items-center">
        <div className="flex items-center mb-2">
          <img src="/users.svg" alt="Users icon" className="w-6 h-6 mr-2" />
          <span className="text-white text-lg font-semibold">
            {onlineUsers}
          </span>
        </div>
        <button
          onClick={() => {
            setCARPanel(false);
          }}
          className="p-2"
        >
          <img src="/layout-left.svg" />
        </button>
      </div>

      {/* Room categories */}
      {roomCategories.map((category) => (
        <div key={category._id} className="mb-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold mb-2 text-white">
              {category.name}
            </h2>
            {sessionRole > 1 && (
              <button
                onClick={() =>
                  openModal("createForumRoom", { categoryId: category._id })
                }
                className="p-2 rounded-lg"
              >
                <img src="/add.svg" />
              </button>
            )}
          </div>
          <ul className="space-y-2">
            {category.rooms?.map((room) => {
              // Ellenőrizzük, hogy a room.types tartalmazza-e az "immutable" értéket
              const isImmutable = room.types.includes("immutable");

              return (
                <li
                  key={room._id}
                  className={`p-2 bg-white rounded-lg cursor-pointer hover:bgt1 relative group flex bgt1 ${
                    selectedRoom === room.name ? "bg-blue-300" : ""
                  }`}
                  onClick={() => {
                    setSelectedRoom(room.name);
                    if (!isWideScreen) {
                      setCARPanel(false); // Csak telefonon zárja be a panelt
                    }
                  }}
                  style={{ userSelect: "none" }}
                >
                  {/* Szoba ikonok */}
                  <div>
                    {room.types.map((type, index) => (
                      <span key={`${type}-${index}`}>{getRoomIcon(type)}</span>
                    ))}
                  </div>

                  {/* Szoba neve - ha immutable, akkor piros */}
                  <span
                    className={
                      isImmutable ? "text-red-500 font-bold" : "text-white"
                    }
                  >
                    {room.name}
                  </span>

                  {/* Szerkesztő ikon */}
                  {sessionRole >= 1 && (!isImmutable || sessionRole > 1) && (
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation(); // Megakadályozza a szoba kiválasztását a kattintáskor
                          openModal("editForumRoom", room);
                        }}
                        className="text-gray-600 p-2 rounded-full"
                      >
                        <img src="/gear.svg" />
                      </button>
                    </div>
                  )}
                </li>
              );
            }) || <p>Nincs elérhető szoba</p>}
          </ul>
        </div>
      ))}
    </div>
  );
}
