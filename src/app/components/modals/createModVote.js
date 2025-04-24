"use client";
import { useState, useEffect } from "react";
import { useModal } from "@/utils/ModalProvider";
import {
  createModVote,
  getNonImmutableRooms,
  getCategoriesAndRooms,
  getEmojis,
} from "@/utils/fetchFunctions";

export default function CreateModVote() {
  const { closeModal, data } = useModal();
  const befejezesIdo = new Date(
    Date.now() + 1 * 24 * 60 * 60 * 1000
  ).toISOString();
  const [newVote, setVote] = useState({
    creatorId: data.sender,
    type: "",
    yes: [data.sender],
    no: [],
    startingDate: new Date().toISOString(),
    endingDate: befejezesIdo,
    param1: "", // Emoji esetén: fájl neve
    param2: "", // Indoklás minden típushoz
    param3: "", // newChannel: szoba típusa, deleteChannel: szoba ID, deleteEmoji: emoji ID
    param4: "", // newChannel: írhatósági szint
    param5: "", // newChannel: kategória ID
  });
  const [nonImmutableRooms, setNonImmutableRooms] = useState([]);
  const [categories, setCategories] = useState([]);
  const [emojis, setEmojis] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState("");

  // Formázó függvény dátummal és idővel
  const formatDateTime = (isoString) => {
    const date = new Date(isoString);
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");
    const hours = String(date.getUTCHours()).padStart(2, "0");
    const minutes = String(date.getUTCMinutes()).padStart(2, "0");
    return `${year}.${month}.${day} ${hours}:${minutes}`;
  };

  const voteTypes = [
    "deleteForum",
    "banUser",
    "newChannel",
    "deleteChannel",
    "createNewInviteCode",
    "addEmoji",
    "deleteEmoji",
  ];

  const typeLabels = {
    deleteForum: "Fórum törlése",
    banUser: "Felhasználó kitiltása (végleges)",
    newChannel: "Új csatorna létrehozása",
    deleteChannel: "Csatorna törlése",
    createNewInviteCode: "Meghívókód megváltoztatása",
    addEmoji: "Új emoji hozzáadása",
    deleteEmoji: "Emoji törlése",
  };

  const roomTypes = ["chat", "poszt", "music"];

  // Adatok lekérdezése
  useEffect(() => {
    const fetchData = async () => {
      try {
        const rooms = await getNonImmutableRooms();
        setNonImmutableRooms(rooms || []);
        const categoryData = await getCategoriesAndRooms();
        setCategories(categoryData || []);
        const emojiData = await getEmojis();
        setEmojis(emojiData || []);
      } catch (error) {
        console.error("Hiba az adatok lekérésekor:", error);
        setError("Nem sikerült az adatok betöltése.");
      }
    };
    fetchData();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("A fájl mérete nem lehet nagyobb, mint 5 MB.");
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
      setError("");
    }
  };

  const handleCreateVote = async () => {
    if (!isFormValid()) {
      setError("Kérlek, töltsd ki az összes kötelező mezőt!");
      return;
    }

    if (newVote.type === "addEmoji" && selectedFile) {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("name", newVote.param1);

      try {
        const response = await fetch("/api/system/emoji", {
          method: "POST",
          body: formData,
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error || "Hiba az emoji feltöltésekor");
        }
        setVote((prev) => ({ ...prev, param3: result.emoji.url }));
      } catch (error) {
        console.error("Hiba az emoji feltöltésekor:", error);
        setError("Nem sikerült az emoji feltöltése!");
        return;
      }
    }

    try {
      await createModVote(newVote);
      data.loadInitialVotes();
      closeModal();
    } catch (error) {
      console.error("Hiba a szavazás létrehozásakor:", error);
      setError("Hiba történt a szavazás létrehozása közben!");
    }
  };

  const isFormValid = () => {
    if (!newVote.type || !newVote.param2) return false;
    if (newVote.type === "banUser" && !newVote.param3) return false;
    if (
      newVote.type === "newChannel" &&
      (!newVote.param3 || !newVote.param4 || !newVote.param5)
    )
      return false;
    if (newVote.type === "deleteChannel" && !newVote.param3) return false;
    if (newVote.type === "createNewInviteCode" && !newVote.param3) return false;
    if (newVote.type === "addEmoji" && (!newVote.param1 || !selectedFile))
      return false;
    if (newVote.type === "deleteEmoji" && !newVote.param3) return false;
    return true;
  };

  const handleTypeChange = (e) => {
    setVote({
      ...newVote,
      type: e.target.value,
      param1: "",
      param2: "",
      param3: "",
      param4: "",
      param5: "",
    });
    setSelectedFile(null);
    setError("");
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex items-center justify-center z-50 px-4">
      <div className="bg-white p-4 rounded-lg shadow-lg w-full max-w-md sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold mb-3 sm:text-xl">Új szavazás</h3>

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        <div className="space-y-3">
          {/* Típus kiválasztása */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Szavazás típusa
            </label>
            <select
              value={newVote.type}
              onChange={handleTypeChange}
              className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="" disabled>
                Válassz típust
              </option>
              {voteTypes.map((type) => (
                <option key={type} value={type}>
                  {typeLabels[type]}
                </option>
              ))}
            </select>
          </div>

          {/* Indoklás */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Indoklás (max 150 karakter)
            </label>
            <textarea
              value={newVote.param2}
              onChange={(e) => {
                if (e.target.value.length <= 150) {
                  setVote({ ...newVote, param2: e.target.value });
                  setError("");
                }
              }}
              className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Indoklás"
              rows="3"
            />
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              {newVote.param2.length}/150 karakter
            </p>
          </div>

          {/* Feltételes mezők */}
          {newVote.type === "banUser" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Felhasználó ID-ja
              </label>
              <input
                type="text"
                value={newVote.param3}
                onChange={(e) => {
                  setVote({ ...newVote, param3: e.target.value });
                  setError("");
                }}
                className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Felhasználó ID"
              />
            </div>
          )}

          {newVote.type === "newChannel" && (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Szoba típusa
                </label>
                <select
                  value={newVote.param3}
                  onChange={(e) => {
                    setVote({ ...newVote, param3: e.target.value });
                    setError("");
                  }}
                  className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="" disabled>
                    Válassz szoba típust
                  </option>
                  {roomTypes.map((roomType) => (
                    <option key={roomType} value={roomType}>
                      {roomType}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Írhatósági szint
                </label>
                <select
                  value={newVote.param4}
                  onChange={(e) => {
                    setVote({ ...newVote, param4: e.target.value });
                    setError("");
                  }}
                  className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="" disabled>
                    Válaszd ki, hogy ki írhat a szobába
                  </option>
                  <option value="everyone">Mindenki</option>
                  <option value="only-moderator-write">Csak moderátorok</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kategória kiválasztása
                </label>
                <select
                  value={newVote.param5}
                  onChange={(e) => {
                    setVote({ ...newVote, param5: e.target.value });
                    setError("");
                  }}
                  className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="" disabled>
                    Válassz kategóriát
                  </option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {newVote.type === "deleteChannel" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Csatorna kiválasztása
              </label>
              <select
                value={newVote.param3}
                onChange={(e) => {
                  setVote({ ...newVote, param3: e.target.value });
                  setError("");
                }}
                className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="" disabled>
                  Válassz csatornát
                </option>
                {nonImmutableRooms.map((room) => (
                  <option key={room._id} value={room._id}>
                    {room.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {newVote.type === "createNewInviteCode" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Új meghívókód (max 5 karakter, csak betűk és számok)
              </label>
              <input
                type="text"
                value={newVote.param3}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value.length <= 5 && /^[a-zA-Z0-9]*$/.test(value)) {
                    setVote({ ...newVote, param3: value });
                    setError("");
                  }
                }}
                className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Új meghívókód"
              />
            </div>
          )}

          {newVote.type === "addEmoji" && (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Emoji neve
                </label>
                <input
                  type="text"
                  value={newVote.param1}
                  onChange={(e) => {
                    setVote({ ...newVote, param1: e.target.value });
                    setError("");
                  }}
                  className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Emoji neve"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kép feltöltése (JPG, PNG, GIF, max 5MB)
                </label>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/gif"
                  onChange={handleFileChange}
                  className="w-full p-2 border rounded-lg text-sm sm:text-base"
                />
                {selectedFile && (
                  <div className="mt-2">
                    <img
                      src={URL.createObjectURL(selectedFile)}
                      alt="Preview"
                      className="w-full h-24 sm:h-32 object-contain rounded-lg"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {newVote.type === "deleteEmoji" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Emoji kiválasztása
              </label>
              <select
                value={newVote.param3}
                onChange={(e) => {
                  setVote({ ...newVote, param3: e.target.value });
                  setError("");
                }}
                className="w-full p-2 border rounded-lg text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="" disabled>
                  Válassz emojit
                </option>
                {emojis.map((emoji) => (
                  <option key={emoji._id} value={emoji._id}>
                    {emoji.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Befejezési dátum */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Befejezési dátum
            </label>
            <p className="w-full p-2 border rounded-lg text-sm sm:text-base">
              {formatDateTime(befejezesIdo)}
            </p>
          </div>

          {/* Gombok */}
          <div className="flex justify-end gap-2">
            <button
              onClick={handleCreateVote}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm sm:text-base hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
              disabled={!isFormValid()}
            >
              Létrehozás
            </button>
            <button
              onClick={closeModal}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg text-sm sm:text-base hover:bg-gray-600"
            >
              Mégse
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
