"use client";
import { useState, useEffect } from "react";
import { useModal } from "@/utils/ModalProvider";
import {
  createModVote,
  getNonImmutableRooms,
  getCategoriesAndRooms,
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
    param1: "",
    param2: "", // Indoklás minden típushoz
    param3: "", // newChannel: szoba típusa, deleteChannel: szoba ID, stb.
    param4: "", // newChannel: írhatósági szint
    param5: "", // newChannel: kategória ID
  });
  const [nonImmutableRooms, setNonImmutableRooms] = useState([]);
  const [categories, setCategories] = useState([]); // Kategóriák tárolása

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
  ];

  const typeLabels = {
    deleteForum: "Fórum törlése",
    banUser: "Felhasználó kitiltása (végleges)",
    newChannel: "Új csatorna létrehozása",
    deleteChannel: "Csatorna törlése",
    createNewInviteCode: "Meghívókód megváltoztatása",
  };

  const roomTypes = ["chat", "poszt", "music"];

  // Nem immutable szobák és kategóriák lekérése
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Nem immutable szobák lekérése
        const rooms = await getNonImmutableRooms();
        setNonImmutableRooms(rooms || []);

        // Kategóriák lekérése
        const categoryData = await getCategoriesAndRooms();
        setCategories(categoryData || []);
      } catch (error) {
        console.error("Hiba az adatok lekérésekor:", error);
      }
    };
    fetchData();
  }, []);

  const handleCreateVote = async () => {
    await createModVote(newVote);
    data.loadInitialVotes();
    closeModal();
  };

  // Ellenőrzi, hogy minden szükséges mező ki van-e töltve
  const isFormValid = () => {
    if (!newVote.type || !newVote.param2) return false; // Indoklás mindenhol kötelező
    if (newVote.type === "banUser" && !newVote.param3) return false;
    if (
      newVote.type === "newChannel" &&
      (!newVote.param3 || !newVote.param4 || !newVote.param5)
    )
      return false; // newChannel esetén param5 (kategória) is kötelező
    if (newVote.type === "deleteChannel" && !newVote.param3) return false;
    if (newVote.type === "createNewInviteCode" && !newVote.param3) return false;
    return true;
  };

  // Szavazás típus változtatásakor paraméterek törlése (kivéve param1)
  const handleTypeChange = (e) => {
    setVote({
      ...newVote,
      type: e.target.value,
      param2: "", // Indoklás törlése
      param3: "", // További paraméterek törlése
      param4: "", // További paraméterek törlése
      param5: "", // Kategória törlése
    });
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg w-1/3">
        <h3 className="text-xl font-semibold mb-4">Új szavazás</h3>

        {/* Típus kiválasztása */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Szavazás típusa
          </label>
          <select
            value={newVote.type}
            onChange={handleTypeChange}
            className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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

        {/* Indoklás (param2) minden típushoz, max 150 karakter */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Indoklás (max 150 karakter)
          </label>
          <textarea
            value={newVote.param2}
            onChange={(e) => {
              if (e.target.value.length <= 150) {
                setVote({ ...newVote, param2: e.target.value });
              }
            }}
            className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Indoklás"
            rows="3"
          />
          <p className="text-sm text-gray-500">
            {newVote.param2.length}/150 karakter
          </p>
        </div>

        {/* Feltételes mezők a típus alapján */}
        {newVote.type === "banUser" && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Felhasználó ID-ja
            </label>
            <input
              type="text"
              value={newVote.param3}
              onChange={(e) => setVote({ ...newVote, param3: e.target.value })}
              className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Felhasználó ID"
            />
          </div>
        )}

        {newVote.type === "newChannel" && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Szoba típusa
            </label>
            <select
              value={newVote.param3}
              onChange={(e) => setVote({ ...newVote, param3: e.target.value })}
              className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
            <label className="block text-sm font-medium text-gray-700 mt-4">
              Írhatósági szint
            </label>
            <select
              value={newVote.param4}
              onChange={(e) => setVote({ ...newVote, param4: e.target.value })}
              className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="" disabled>
                Válaszd ki, hogy ki írhat a szobába
              </option>
              <option value="everyone">Mindenki</option>
              <option value="only-moderator-write">Csak moderátorok</option>
            </select>
            <label className="block text-sm font-medium text-gray-700 mt-4">
              Kategória kiválasztása
            </label>
            <select
              value={newVote.param5}
              onChange={(e) => setVote({ ...newVote, param5: e.target.value })}
              className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
        )}

        {newVote.type === "deleteChannel" && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Csatorna kiválasztása
            </label>
            <select
              value={newVote.param3}
              onChange={(e) => setVote({ ...newVote, param3: e.target.value })}
              className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Új meghívókód (max 5 karakter, csak betűk és számok)
            </label>
            <input
              type="text"
              value={newVote.param3}
              onChange={(e) => {
                const value = e.target.value;
                if (value.length <= 5 && /^[a-zA-Z0-9]*$/.test(value)) {
                  setVote({ ...newVote, param3: value });
                }
              }}
              className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Új meghívókód"
            />
          </div>
        )}

        {/* Befejezési dátum */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Befejezési dátum
          </label>
          <p className="w-full p-2 border rounded-lg">
            {formatDateTime(befejezesIdo)}
          </p>
        </div>

        {/* Gombok */}
        <div className="flex justify-between">
          <button
            onClick={handleCreateVote}
            className="bg-blue-500 text-white p-2 rounded-lg disabled:bg-gray-300"
            disabled={!isFormValid()}
          >
            Létrehozás
          </button>
          <button
            onClick={closeModal}
            className="bg-gray-500 text-white p-2 rounded-lg"
          >
            Mégse
          </button>
        </div>
      </div>
    </div>
  );
}
