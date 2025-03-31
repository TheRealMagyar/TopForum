"use client";
import { useState, useEffect } from "react";

export default function System() {
  const [systemData, setSystemData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [maintenanceInput, setMaintenanceInput] = useState("");
  const [updateMessage, setUpdateMessage] = useState(null);

  useEffect(() => {
    const fetchSystemData = async () => {
      try {
        const response = await fetch("/api/admin/getSystemData", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch system data");
        }

        setSystemData(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchSystemData();
  }, []);

  const handleMaintenanceSubmit = async (e) => {
    e.preventDefault();
    setUpdateMessage(null);

    try {
      const response = await fetch("/api/admin/updateSystem", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ maintenanceDuration: maintenanceInput }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to update maintenance");
      }

      setSystemData(data);
      setUpdateMessage("Maintenance updated successfully!");
      setMaintenanceInput("");
    } catch (err) {
      setUpdateMessage(`Error: ${err.message}`);
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">Error: {error}</p>;

  return (
    <div className="p-4 text-white">
      <h1 className="text-2xl font-bold mb-4">System Information</h1>
      <div className="space-y-4">
        <div>
          <label className="font-semibold">Moderator Starting Time:</label>
          <p>
            {systemData.ModsStartingDate
              ? new Date(systemData.ModsStartingDate).toLocaleString()
              : "Not set"}
          </p>
        </div>
        <div>
          <label className="font-semibold">Moderator Ending Time:</label>
          <p>
            {systemData.ModsEndingDate
              ? new Date(systemData.ModsEndingDate).toLocaleString()
              : "Not set"}
          </p>
        </div>
        <div>
          <label className="font-semibold">Invite Code:</label>
          <p>{systemData.inviteCode || "Not set"}</p>
        </div>
        <div>
          <label className="font-semibold">Maintenance Ends:</label>
          <p>
            {systemData.maintenanceEnds
              ? new Date(systemData.maintenanceEnds).toLocaleString()
              : "Not scheduled"}
          </p>
        </div>
        <div>
          <form onSubmit={handleMaintenanceSubmit} className="space-y-2">
            <label className="font-semibold">Set Maintenance Duration:</label>
            <input
              type="text"
              value={maintenanceInput}
              onChange={(e) => setMaintenanceInput(e.target.value)}
              placeholder="e.g., 4d 3h 20m 10s"
              className="w-full text-black p-1 border rounded"
            />
            <button
              type="submit"
              className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
            >
              Update Maintenance
            </button>
          </form>
          {updateMessage && (
            <p
              className={
                updateMessage.startsWith("Error")
                  ? "text-red-500"
                  : "text-green-500"
              }
            >
              {updateMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
