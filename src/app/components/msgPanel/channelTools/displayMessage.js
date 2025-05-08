import { FiShield, FiTrash2, FiClock, FiEdit } from "react-icons/fi";
import { replaceEmojisWithImages } from "@/scripts/emojiReplacer";
import { useState, useEffect, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { useModal } from "@/utils/ModalProvider";
import { editMessage, fetchOldMessages } from "@/utils/fetchFunctions";
import debounce from "lodash/debounce";
import { FixedSizeList as List } from "react-window";

// Skeleton Message komponens a placeholder üzenetekhez
const SkeletonMessage = () => (
  <div className="flex gap-3 p-2 animate-pulse">
    <div className="w-10 h-10 bg-gray-500 rounded-full"></div>
    <div className="flex-1">
      <div className="h-4 bg-gray-500 rounded w-1/4 mb-2"></div>
      <div className="h-4 bg-gray-500 rounded w-3/4"></div>
    </div>
  </div>
);

export default function DisplayMessage({
  setSelectedCategoryId,
  roomCategories,
  setSelectedRoomId,
  selectedRoom,
  messagesRef,
  messages,
  setMessages,
  selectedRoomId,
  customEmojis,
  selectedCategoryId,
  oldestMessageDate,
  setOldestMessageDate,
  timeoutRemaining,
  punishments,
  setPunishments,
  setProfilePopup,
}) {
  const { data: session } = useSession();
  const { openModal } = useModal();
  const [editingMessage, setEditingMessage] = useState(null);
  const [editText, setEditText] = useState("");
  const [editAttachment, setEditAttachment] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [firstTime, setFirstTime] = useState(true);

  // Szerepekhez tartozó színek és ikonok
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

  // Üzenet szerkesztésének kezdése
  const startEditingMessage = (msg) => {
    setEditingMessage(msg._id);
    setEditText(msg.text);
    setEditAttachment(msg.attachments?.[0] || null);
  };

  // Üzenet szerkesztésének mentése
  // Üzenet szerkesztésének mentése
  const handleSaveEdit = async (messageId) => {
    if (!editText && !editAttachment) {
      alert("Legalább egy szöveg vagy csatolmány szükséges!");
      return;
    }

    try {
      const result = await editMessage({
        categoryId: selectedCategoryId,
        roomId: selectedRoomId,
        messageId,
        text: editText,
        attachment: editAttachment,
      });

      if (result.success) {
        setEditingMessage(null);
        setEditText("");
        setEditAttachment(null);
      } else {
        console.error("Edit message error:", result.error);
      }
    } catch (error) {
      console.error("Unexpected error saving edit:", error);
    }
  };

  // Szerkesztés megszakítása
  const cancelEditing = () => {
    setEditingMessage(null);
    setEditText("");
    setEditAttachment(null);
  };

  // Timeout logika
  useEffect(() => {
    if (timeoutRemaining !== null && timeoutRemaining > 0) {
      const interval = setInterval(() => {
        setTimeoutRemaining((prev) => {
          if (prev <= 0.1) {
            clearInterval(interval);
            return null;
          }
          return prev - 0.1;
        });
      }, 100);
      return () => clearInterval(interval);
    }
  }, [timeoutRemaining]);

  // Szoba és kategória ID-k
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

  // Profil konténer megjelenítése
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
      banner: msg.banner,
      position,
    });
  };

  // Profil konténer bezárása
  const closeProfilePopup = () => {
    setProfilePopup(null);
  };

  useEffect(() => {
    if (!roomCategories || !selectedRoom) return;
    setSelectedRoomId(getRoomIdByName(roomCategories, selectedRoom));
    setSelectedCategoryId(
      getCategoryIdByRoomName(roomCategories, selectedRoom)
    );
  }, [selectedRoom, roomCategories]);

  useEffect(() => {
    const messageContainer = messagesRef.current;
    if (!messageContainer) return;

    const currentMessages = messages[selectedRoomId] || [];
    if (currentMessages.length === 0 || !firstTime) return;

    setFirstTime(false);
    messageContainer.scrollTop = messageContainer.scrollHeight;
  }, [messages, selectedRoomId]);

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

  return (
    <div
      ref={messagesRef}
      className="flex-1 p-4 overflow-y-auto space-y-3 custom-scrollbar"
    >
      {loadingMore && <p className="text-center text-gray-400">Töltés...</p>}
      {messages[selectedRoomId]?.map((msg, index) => {
        // Rugalmasabb Spotify regex minták
        const spotifyTrackRegex =
          /^https:\/\/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?track\/([a-zA-Z0-9]+)(?:\?.*)?$/;
        const spotifyAlbumRegex =
          /^https:\/\/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?album\/([a-zA-Z0-9]+)(?:\?.*)?$/;
        const spotifyPlaylistRegex =
          /^https:\/\/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?playlist\/([a-zA-Z0-9]+)(?:\?.*)?$/;

        const trackMatch = msg.text.trim().match(spotifyTrackRegex);
        const albumMatch = msg.text.trim().match(spotifyAlbumRegex);
        const playlistMatch = msg.text.trim().match(spotifyPlaylistRegex);

        let iframeSrc = "";
        if (trackMatch) {
          iframeSrc = `https://open.spotify.com/embed/track/${trackMatch[1]}`;
        } else if (albumMatch) {
          iframeSrc = `https://open.spotify.com/embed/album/${albumMatch[1]}`;
        } else if (playlistMatch) {
          iframeSrc = `https://open.spotify.com/embed/playlist/${playlistMatch[1]}`;
        }

        const isSpotifyContent = trackMatch || albumMatch || playlistMatch;

        return (
          <div
            key={index}
            className="message relative flex gap-3 p-2 rounded-md hover:bg-white hover:bg-opacity-10"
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
                  {msg.sender}
                </span>
                {getRoleIcon(msg.role)}
                <p className="text-sm text-gray-500">
                  • {new Date(msg.createdAt).toLocaleString()}
                </p>
              </div>
              {editingMessage === msg._id ? (
                <div className="p-2 bg-gray-800 rounded-md">
                  <input
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full p-2 mb-2 bg-white text-black rounded-md"
                    placeholder="Módosított üzenet"
                  />
                  <input
                    type="text"
                    value={editAttachment || ""}
                    onChange={(e) => setEditAttachment(e.target.value)}
                    className="w-full p-2 mb-2 bg-white text-black rounded-md"
                    placeholder="Csatolmány URL (opcionális)"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSaveEdit(msg._id)}
                      className="bg-blue-500 text-white p-2 rounded-md"
                    >
                      Mentés
                    </button>
                    <button
                      onClick={cancelEditing}
                      className="bg-red-500 text-white p-2 rounded-md"
                    >
                      Mégse
                    </button>
                  </div>
                </div>
              ) : isSpotifyContent ? (
                <div className="p-2 rounded-md">
                  <iframe
                    src={iframeSrc}
                    width="100%"
                    height="80"
                    frameBorder="0"
                    allow="encrypted-media"
                    title="Spotify Tartalom"
                    className="rounded-md"
                  ></iframe>
                </div>
              ) : (
                <p
                  className="p-2 rounded-md md text-gray-100 flex items-center"
                  dangerouslySetInnerHTML={{
                    __html: replaceEmojisWithImages(msg.text, customEmojis),
                  }}
                ></p>
              )}
              {msg.attachments && msg.attachments.length > 0 && (
                <div className="mt-2">
                  {msg.attachments.map((attachment, idx) => {
                    const fileType = attachment.split(".").pop().toLowerCase();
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
                          <source src={attachment} type={`video/${fileType}`} />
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
              className="absolute top-[-25px] right-4 transform translate-y-1/2 opacity-0 transition-opacity actions-icon flex gap-2 bg-gray-700 border border-gray-600 rounded-md p-1"
              style={{
                display: `${
                  session?.user.id === msg.userId || session?.user.role >= 1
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
                  display: `${session?.user.role >= 1 ? "block" : "none"}`,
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
                    session?.user.id === msg.userId || session?.user.role >= 1
                      ? "block"
                      : "none"
                  }`,
                }}
              />
              <FiEdit
                className="text-yellow-500 cursor-pointer"
                onClick={() => startEditingMessage(msg)}
                style={{
                  display: `${
                    session?.user.id === msg.userId || session?.user.role >= 1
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
                  display: `${session?.user.role >= 1 ? "block" : "none"}`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
