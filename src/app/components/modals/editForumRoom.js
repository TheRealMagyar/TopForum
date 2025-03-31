import {
  renameForumRoomById,
  deleteForumRoomById,
  changeForumRoomTimeoutbyId,
} from "@/utils/fetchFunctions";
import { useModal } from "@/utils/ModalProvider";
import { useState } from "react";
import { useSession } from "next-auth/react";

export default function EditForumRoom() {
  const { data: session } = useSession();
  const { data, closeModal } = useModal();
  const [roomToEdit, setRoomToEdit] = useState(data);

  const isFormValid = () => {
    if (roomToEdit.name == "") return false;
    return true;
  };
  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-1/3">
        <h3 className="text-xl font-semibold mb-4">Szoba Beállítások</h3>
        <label className="block text-sm font-medium text-gray-700">Név</label>
        <input
          type="text"
          required
          placeholder="Szoba neve"
          value={roomToEdit.name}
          onChange={(e) => {
            if (e.target.value.length > 18) return;
            setRoomToEdit({ ...roomToEdit, name: e.target.value });
          }}
          className="w-full p-2 border rounded-lg mb-4"
        />
        <label className="block text-sm font-medium text-gray-700">
          Timeout
        </label>
        <input
          type="number"
          placeholder="TimeOut"
          value={roomToEdit.timeout}
          onChange={(e) => {
            if (e.target.value < 1) return;
            setRoomToEdit({ ...roomToEdit, timeout: e.target.value });
          }}
          className="w-full p-2 border rounded-lg mb-4"
        />
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Ki írhat ebbe a szobába?
          </label>
          <select
            // value={newVote.type}
            // onChange={handleTypeChange}
            className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option key="everyone" value="everyone">
              Mindenki
            </option>
            <option key="only-moderator-write" value="only-moderator-write">
              Csak moderátor
            </option>
          </select>
        </div>
        <div className="flex justify-between">
          <button
            onClick={async () => {
              await deleteForumRoomById(roomToEdit._id);
              closeModal();
            }}
            className="bg-red-500 text-white p-2 rounded-lg"
            style={{ display: `${session.user.role > 1 ? "flex" : "none"}` }}
          >
            Törlés
          </button>

          <div className="flex">
            <button
              onClick={async () => {
                await renameForumRoomById(roomToEdit._id, roomToEdit.name);
                await changeForumRoomTimeoutbyId(
                  roomToEdit._id,
                  roomToEdit.timeout
                );
                closeModal();
              }}
              className="bg-blue-500 text-white p-2 rounded-lg mr-2"
              disabled={!isFormValid()}
            >
              Mentés
            </button>
            <button
              onClick={() => closeModal()}
              className="bg-gray-500 text-white p-2 rounded-lg"
            >
              Mégse
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
