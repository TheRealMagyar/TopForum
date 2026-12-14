import { useState, useRef, useEffect } from "react";
import EmojiBar from "../../emojiBar";
import { sendForumMessage } from "@/utils/fetchFunctions";
import { useSession } from "next-auth/react";

export default function Input({
  punishments,
  setPunishments,
  roomCategories,
  selectedRoom,
  input,
  setInput,
  customEmojis,
  setCustomEmojis,
  selectedCategoryId,
  selectedRoomId,
  messagesRef,
}) {
  const [showEmojiBar, setShowEmojiBar] = useState(false);
  const [timeoutRemaining, setTimeoutRemaining] = useState(null);
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [muteRemaining, setMuteRemaining] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const { data: session } = useSession();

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

  function getRoomTypesRoomName(obj, roomName) {
    for (const category of obj) {
      const room = category.rooms.find((r) => r.name === roomName);
      if (room) return room.types.includes("only-moderator-write");
    }
    return null;
  }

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
        input,
        uploadedFile?.url
      );

      window.dispatchEvent(new Event("forum-refresh"));
      inputToDefault();
      setUploadedFile(null);
      const messageContainer = messagesRef.current;
      messageContainer.scrollTop = messageContainer.scrollHeight;
      const timeout = await getTimeoutByRoomName(roomCategories, selectedRoom);
      setTimeoutRemaining(timeout);
    } catch (error) {
      alert(error.message || "Az üzenet küldése nem sikerült.");
    }
  };

  // Input változás kezelése
  const handleInputChange = (e) => {
    const text = e.target.value;
    setInput(text);
  };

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

  function getTimeoutByRoomName(obj, roomName) {
    for (const category of obj) {
      const room = category.rooms.find((r) => r.name === roomName);
      if (room) return room.timeout;
    }
    return null;
  }

  function inputToDefault() {
    setInput("");
  }

  const isMuted = punishments?.activeMute;

  return (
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
                        <span>({Math.round(uploadedFile.size / 1024)} KB)</span>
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
                  onClick={() => document.getElementById("fileInput").click()}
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
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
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
  );
}
