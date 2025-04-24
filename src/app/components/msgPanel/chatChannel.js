"use client";
import { useState, useEffect, useRef } from "react";
import { FiShield, FiTrash2, FiClock, FiEdit } from "react-icons/fi";
import {
  sendForumMessage,
  fetchOldMessages,
  editMessage,
} from "@/utils/fetchFunctions";
import { useSession } from "next-auth/react";
import { useModal } from "@/utils/ModalProvider";
import EmojiBar from "../emojiBar";
import { replaceEmojisWithImages } from "@/scripts/emojiReplacer";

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
}) {
  const { data: session } = useSession();
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const messagesRef = useRef(null);
  const [firstTime, setFirstTime] = useState(true);
  const { openModal } = useModal();
  const [muteRemaining, setMuteRemaining] = useState(null);
  const [timeoutRemaining, setTimeoutRemaining] = useState(null);
  const [profilePopup, setProfilePopup] = useState(null);
  const profileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [showEmojiBar, setShowEmojiBar] = useState(false);
  const inputRef = useRef(null);
  const [editingMessage, setEditingMessage] = useState(null);
  const [editText, setEditText] = useState("");
  const [editAttachment, setEditAttachment] = useState(null);

  // Emoji kiválasztás kezelése
  const handleEmojiSelect = (item) => {
    const inputElement = inputRef.current;
    const cursorPosition = inputElement.selectionStart;
    const textBeforeCursor = input.substring(0, cursorPosition);
    const textAfterCursor = input.substring(cursorPosition);

    let newText;
    if (typeof item === "string") {
      newText = textBeforeCursor + item + textAfterCursor;
    } else {
      newText = textBeforeCursor + ` [Sticker: ${item.src}]` + textAfterCursor;
    }

    setInput(newText);
    setShowEmojiBar(false);

    setTimeout(() => {
      inputElement.selectionStart =
        cursorPosition +
        (typeof item === "string"
          ? item.length
          : ` [Sticker: ${item.src}]`.length);
      inputElement.selectionEnd = inputElement.selectionStart;
      inputElement.focus();
    }, 0);
  };

  // Fájlfeltöltés
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      alert("A fájl mérete nem lehet nagyobb, mint 3 MB");
      return;
    }

    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/forum/messages/upload-file", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      setUploadedFile({
        name: file.name,
        size: file.size,
        url: data.fileUrl,
      });
    } catch (error) {
      console.error("Fájlfeltöltési hiba:", error);
      alert("Nem sikerült a fájl feltöltése!");
    } finally {
      setUploading(false);
    }
  };

  // Feltöltött fájl törlése
  const handleDeleteFile = async () => {
    if (!uploadedFile) return;

    try {
      const response = await fetch(
        `/api/forum/messages/delete-file?fileurl=${uploadedFile.url}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        setUploadedFile(null);
        alert("Fájl sikeresen törölve!");
      } else {
        const errorData = await response.json();
        alert(`Hiba: ${errorData.error}`);
      }
    } catch (error) {
      console.error("Törlési hiba:", error);
      alert("Nem sikerült törölni a fájlt!");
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

  // Némítás logika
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

  // Üzenetküldés
  const handleSendMessage = async () => {
    const isMuted = punishments?.activeMute;
    if (
      (input.trim() === "" && uploadedFile == null) ||
      timeoutRemaining !== null ||
      isMuted
    )
      return;

    try {
      await sendForumMessage(
        selectedCategoryId,
        selectedRoomId,
        session.user.name,
        session.user.id,
        input,
        uploadedFile?.url
      );

      inputToDefault();
      setUploadedFile(null);
      const messageContainer = messagesRef.current;
      messageContainer.scrollTop = messageContainer.scrollHeight;
      const timeout = await getTimeoutByRoomName(roomCategories, selectedRoom);
      setTimeoutRemaining(timeout);
    } catch (error) {
      console.error("Üzenetküldési hiba:", error.message);
    }
  };

  // Input változás kezelése
  const handleInputChange = (e) => {
    const text = e.target.value;
    setInput(text);
  };

  // Input tartalom frissítése (emoji csere)
  // Megjegyzés: Az eredeti updateInputContent függvény hibás, mert az <input> nem támogatja a HTML tartalmat.
  // Ha valós idejű emoji képeket szeretnél, használj <div contentEditable> elemet.
  const updateInputContent = () => {
    // Jelenleg üres, mert az input mezőben az emoji szövegek (pl. :smile:) maradnak, és csak megjelenítéskor konvertálódnak
  };

  // Kurzor visszahelyezése (csak contentEditable esetén releváns)
  const placeCaretAtEnd = (el) => {
    const range = document.createRange();
    const sel = window.getSelection();
    range.selectNodeContents(el);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);
    el.focus();
  };

  function inputToDefault() {
    setInput("");
  }

  // Szoba és kategória ID-k
  function getRoomIdByName(obj, roomName) {
    for (const category of obj) {
      const room = category.rooms.find((r) => r.name === roomName);
      if (room) return room._id;
    }
    return null;
  }

  function getTimeoutByRoomName(obj, roomName) {
    for (const category of obj) {
      const room = category.rooms.find((r) => r.name === roomName);
      if (room) return room.timeout;
    }
    return null;
  }

  function getRoomTypesRoomName(obj, roomName) {
    for (const category of obj) {
      const room = category.rooms.find((r) => r.name === roomName);
      if (room) return room.types.includes("only-moderator-write");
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

  // Eseményfigyelő a kattintásokhoz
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
          <h2 className="text-lg font-semibold text-center text-white">
            {selectedRoom}
          </h2>
        </div>

        <div
          ref={messagesRef}
          className="flex-1 p-4 overflow-y-auto space-y-3 custom-scrollbar"
        >
          {loadingMore && (
            <p className="text-center text-gray-400">Töltés...</p>
          )}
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
                        session?.user.id === msg.userId ||
                        session?.user.role >= 1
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
                        session?.user.id === msg.userId ||
                        session?.user.role >= 1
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

        {/* Profilkonténer */}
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
              <div className="h-20 bg-gray-600 rounded-t-lg">
                {profilePopup.banner && (
                  <img
                    src={profilePopup.banner}
                    alt="Banner"
                    className="w-full h-full object-cover rounded-t-lg"
                  />
                )}
              </div>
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
              <p className="text-sm text-gray-400">ID: {profilePopup.userId}</p>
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
                    const link = `${useSSL ? "https" : "http"}://${domain}/u/${
                      profilePopup.sender
                    }`;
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

        {/* Üzenetküldő sáv */}
        <div className="relative">
          {timeoutRemaining !== null && (
            <div className="absolute -top-8 left-0 right-0 text-center text-blue-500 font-semibold">
              ⏲️ Új üzenet küldésig: {timeoutRemaining.toFixed(1)}mp
            </div>
          )}
          <div className="border-t border-gray-300 p-3 flex items-center gap-2">
            {isMuted ? (
              <div className="text-red-500 flex items-center justify-center w-full">
                Némítva lettél. Hátralévő idő: {muteRemaining}
              </div>
            ) : !getRoomTypesRoomName(roomCategories, selectedRoom) ||
              session?.user.role >= 1 ? (
              <>
                <div className="w-full relative">
                  {uploading || uploadedFile ? (
                    <div className="mb-2">
                      <div className="flex items-center gap-2 p-2 bg-gray-800 rounded-lg">
                        {uploading ? (
                          <div className="flex items-center gap-2">
                            <span>Feltöltés: {uploadProgress}%</span>
                            <button
                              onClick={() => {
                                setUploading(false);
                                setUploadProgress(0);
                              }}
                              className="text-red-500"
                            >
                              Megszakítás
                            </button>
                          </div>
                        ) : uploadedFile ? (
                          <div className="flex items-center gap-2">
                            <span>{uploadedFile.name}</span>
                            <span>
                              ({Math.round(uploadedFile.size / 1024)} KB)
                            </span>
                            <button
                              onClick={handleDeleteFile}
                              className="text-red-500"
                            >
                              X
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ) : null}
                  <div className="flex items-center gap-2">
                    <button
                      className="bg-gray-700 p-2 rounded-lg"
                      onClick={() =>
                        document.getElementById("fileInput").click()
                      }
                    >
                      <img src="./docs.svg" alt="Fájl csatolása" />
                    </button>
                    <input
                      id="fileInput"
                      type="file"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                    <div className="relative">
                      <button
                        className="bg-gray-700 p-2 rounded-lg"
                        onClick={() => setShowEmojiBar(!showEmojiBar)}
                      >
                        <img src="./smile.svg" alt="Emoji" />
                      </button>
                      {showEmojiBar && (
                        <EmojiBar
                          customEmojis={customEmojis}
                          setCustomEmojis={setCustomEmojis}
                          onEmojiSelect={handleEmojiSelect}
                          onClose={() => setShowEmojiBar(false)}
                        />
                      )}
                    </div>
                    <input
                      ref={inputRef}
                      type="text"
                      value={input}
                      onChange={handleInputChange}
                      placeholder="Írj egy üzenetet..."
                      className="flex-1 p-2 bg-white text-black border border-gray-400 rounded-lg"
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleSendMessage()
                      }
                      disabled={timeoutRemaining !== null}
                    />
                    <button
                      onClick={handleSendMessage}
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
              </>
            ) : (
              <div className="text-red-500 flex items-center justify-center w-full">
                Ide csak Moderátorok írhatnak!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
