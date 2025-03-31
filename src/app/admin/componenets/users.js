"use client";
import { useState, useEffect } from "react";
import { getAllUser } from "@/utils/fetchFunctions";

export default function Users({ loading, error, setLoading, isAdminUnlocked }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (isAdminUnlocked) {
      const loadUsers = async () => {
        const data = await getAllUser();
        if (data.error) {
          setError(data.error);
        } else {
          const transformedUsers = data.map((user) => ({
            ...user,
            isBanned: user.banEnds && new Date(user.banEnds) > new Date(),
            isMuted: user.muteEnds && new Date(user.muteEnds) > new Date(),
          }));
          setUsers(transformedUsers);
        }
        setLoading(false);
      };
      loadUsers();
    }
  }, [isAdminUnlocked]);

  const handleAction = async (userId, action) => {
    const user = users.find((u) => u._id === userId);
    const isCurrentlyActive = action === "ban" ? user.isBanned : user.isMuted;
    const field = action === "ban" ? "banEnds" : "muteEnds";
    const tenYearsInMs = 10 * 365 * 24 * 60 * 60 * 1000;
    const newValue = isCurrentlyActive
      ? null
      : new Date(Date.now() + tenYearsInMs);

    try {
      const response = await fetch(`/api/admin/editUser/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ [field]: newValue }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to update user status");
      }

      setUsers(
        users.map((u) =>
          u._id === userId
            ? {
                ...u,
                [field]: data[field],
                [action === "ban" ? "isBanned" : "isMuted"]: !isCurrentlyActive,
              }
            : u
        )
      );
    } catch (err) {
      console.error(`Error ${action}ing user:`, err.message);
    }
  };

  const handleInputChange = async (userId, field, value) => {
    setUsers(
      users.map((user) =>
        user._id === userId ? { ...user, [field]: value } : user
      )
    );

    try {
      const response = await fetch(`/api/admin/editUser/${userId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ [field]: value }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          `Failed to update user: ${data.error || "Unknown error"} - Status: ${
            response.status
          }`
        );
      }
    } catch (err) {
      console.error("Error updating user:", err.message);
      setUsers(
        users.map((user) =>
          user._id === userId ? { ...user, [field]: user[field] } : user
        )
      );
    }
  };

  return (
    <>
      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p className="text-red-500">Error: {error}</p>
      ) : (
        <div className="overflow-x-auto rounded-lg">
          <table className="min-w-full bg-white border rounded">
            <thead>
              <tr className="bg-gray-200">
                <th className="py-2 px-4 border">User ID</th>
                <th className="py-2 px-4 border">Name</th>
                <th className="py-2 px-4 border">Email</th>
                <th className="py-2 px-4 border">Banned</th>
                <th className="py-2 px-4 border">Muted</th>
                <th className="py-2 px-4 border">Points</th>
                <th className="py-2 px-4 border">Roles</th>
                <th className="py-2 px-4 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border">
                  <td className="py-2 px-4 border">{user._id}</td>
                  <td className="py-2 px-4 border">
                    <input
                      type="text"
                      value={user.name || ""}
                      onChange={(e) =>
                        handleInputChange(user._id, "name", e.target.value)
                      }
                      className="w-full p-1 border rounded"
                    />
                  </td>
                  <td className="py-2 px-4 border">
                    <input
                      type="email"
                      value={user.email || ""}
                      onChange={(e) =>
                        handleInputChange(user._id, "email", e.target.value)
                      }
                      className="w-full p-1 border rounded"
                    />
                  </td>
                  <td className="py-2 px-4 border">
                    {user.isBanned ? "Yes" : "No"}
                  </td>
                  <td className="py-2 px-4 border">
                    {user.isMuted ? "Yes" : "No"}
                  </td>
                  <td className="py-2 px-4 border">
                    <input
                      type="number"
                      value={user.points || 0}
                      onChange={(e) =>
                        handleInputChange(user._id, "points", e.target.value)
                      }
                      className="w-full p-1 border rounded"
                    />
                  </td>
                  <td className="py-2 px-4 border">
                    <input
                      type="number"
                      value={user.role || 0}
                      onChange={(e) =>
                        handleInputChange(user._id, "role", e.target.value)
                      }
                      className="w-full p-1 border rounded"
                    />
                  </td>
                  <td className="py-2 px-4 border flex gap-2">
                    <button
                      onClick={() => handleAction(user._id, "ban")}
                      className={`p-2 text-white rounded-lg ${
                        user.isBanned ? "bg-green-500" : "bg-red-500"
                      }`}
                    >
                      {user.isBanned ? "Unban" : "Ban"}
                    </button>
                    <button
                      onClick={() => handleAction(user._id, "mute")}
                      className={`p-2 text-white rounded-lg ${
                        user.isMuted ? "bg-green-500" : "bg-yellow-500"
                      }`}
                    >
                      {user.isMuted ? "Unmute" : "Mute"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
