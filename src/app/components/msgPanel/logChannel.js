"use client";

import { useState, useEffect } from "react";
import { FiClock } from "react-icons/fi";

export default function LogChannel({ selectedRoom, CARPanel, setCARPanel }) {
  const [view, setView] = useState("banned"); // "banned" vagy "muted"
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchUsers();
  }, [view]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const endpoint =
        view === "banned"
          ? "/api/forum/actions/getAllBanned"
          : "/api/forum/actions/getAllMuted";
      const response = await fetch(endpoint);
      if (!response.ok) throw new Error("Hiba a felhasználók lekérdezésekor");
      const data = await response.json();
      setUsers(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const unbanUser = async (userId) => {
    try {
      const response = await fetch("/api/forum/actions/unban", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (!response.ok) throw new Error("Hiba a ban feloldásakor");
      setMessage("Ban sikeresen feloldva");
      fetchUsers(); // Frissítjük a listát
    } catch (error) {
      setMessage(error.message);
    }
  };

  const unmuteUser = async (userId) => {
    try {
      const response = await fetch("/api/forum/actions/unmute", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (!response.ok) throw new Error("Hiba a némítás feloldásakor");
      setMessage("Némítás sikeresen feloldva");
      fetchUsers(); // Frissítjük a listát
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="bgdef2 flex-1 flex flex-col items-center">
      {/* Felső navigációs sáv */}
      <div className="w-full p-4 border-b border-gray-300">
        <div className="flex items-center justify-between">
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
          <div className="flex space-x-2">
            <button
              onClick={() => setView("banned")}
              className={`px-4 py-2 rounded-lg ${
                view === "banned"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700"
              }`}
            >
              <img className="h-5 w-5" src="./shield.svg" />
            </button>
            <button
              onClick={() => setView("muted")}
              className={`px-4 py-2 rounded-lg ${
                view === "muted"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700"
              }`}
            >
              <FiClock className="h-5 w-5 text-yellow-500" />
            </button>
          </div>
        </div>
      </div>

      {/* Felhasználók listája */}
      <div className="w-full bgdef2 rounded-lg p-4">
        {loading ? (
          <p className="text-white">Betöltés...</p>
        ) : users.length === 0 ? (
          <p className="text-white">
            Nincsenek aktívan {view === "banned" ? "bannolt" : "némított"}{" "}
            felhasználók.
          </p>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2">Név</th>
                <th className="p-2">Lejárat</th>
                <th className="p-2">Művelet</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border-b">
                  <td className="p-2 text-white">{user.name}</td>
                  <td className="p-2 text-white">
                    {user[view === "banned" ? "banEnds" : "muteEnds"]
                      ? new Date(
                          user[view === "banned" ? "banEnds" : "muteEnds"]
                        ).toLocaleString()
                      : "Végleges"}
                  </td>
                  <td className="p-2">
                    <button
                      onClick={() =>
                        view === "banned"
                          ? unbanUser(user._id)
                          : unmuteUser(user._id)
                      }
                      className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700"
                    >
                      Feloldás
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {message && <p className="mt-4 text-red-500">{message}</p>}
      </div>
    </div>
  );
}
