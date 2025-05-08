"use client";
import React, { useState, useEffect } from "react";
import "@/styles/code.css";
import Users from "./componenets/users";
import System from "./componenets/system";
import Log from "./componenets/log";
import { useSession } from "next-auth/react";

const AdminPixelGrid = () => {
  const { data: session, update } = useSession();
  const colors = {
    0: "#FFFFFF", // white
    1: "#FF0000", // red
    2: "#FF9999", // light red
    3: "#00FF00", // green
    4: "#006600", // dark green
    5: "#0000FF", // blue
    6: "#9999FF", // light blue
    7: "#FFFF00", // yellow
    8: "#996600", // dark yellow
    9: "#FF00FF", // magenta
    a: "#990099", // dark magenta
    b: "#00FFFF", // cyan
    c: "#006666", // dark cyan
    d: "#808080", // gray
    e: "#404040", // dark gray
    f: "#000000", // black
  };

  const [grid, setGrid] = useState(Array(64).fill("0"));
  const [selectedColor, setSelectedColor] = useState("1");
  const [hexInput, setHexInput] = useState("");
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(() => {
    // Oldal betöltésekor ellenőrizzük a localStorage-t
    return localStorage.getItem("isAdminUnlocked") === "true";
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("users");

  // Szinkronizáljuk az isAdminUnlocked állapotot a localStorage-val
  useEffect(() => {
    localStorage.setItem("isAdminUnlocked", isAdminUnlocked.toString());
  }, [isAdminUnlocked]);

  // Szinkronizáljuk az isAdminUnlocked állapotot a session role-val az oldal betöltésekor
  useEffect(() => {
    if (session?.user?.role === 2 && !isAdminUnlocked) {
      setIsAdminUnlocked(true);
    } else if (session?.user?.role !== 2 && isAdminUnlocked) {
      setIsAdminUnlocked(false);
      localStorage.removeItem("isAdminUnlocked");
    }
  }, [session]);

  // Hex input frissítése a grid alapján
  useEffect(() => {
    const hex = grid.join("");
    setHexInput(hex);
  }, [grid]);

  const checkAdminAccess = async (hex) => {
    try {
      setLoading(true);
      setError("");
      console.log("Checking admin access with hex:", hex);
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ hexCode: hex }),
      });

      const data = await response.json();
      console.log("Server response:", data);

      if (response.ok && data.success) {
        console.log("Current session before update:", session);
        // Session frissítése
        const updatedSession = await update({ role: 2 });
        console.log("Updated session:", updatedSession);

        // Ellenőrizzük, hogy a role frissült-e
        if (updatedSession?.user?.role !== 2) {
          console.warn("Session role did not update to 2!");
          // Kézi session újratöltés
          const sessionResponse = await fetch("/api/auth/session", {
            method: "GET",
            credentials: "include",
          });
          const sessionData = await sessionResponse.json();
          console.log("Reloaded session:", sessionData);
          if (sessionData?.user?.role !== 2) {
            setError(
              "Nem sikerült adminisztrátori jogosultságot szerezni. Kérlek, próbáld újra."
            );
            return;
          }
        }

        setIsAdminUnlocked(true);
        console.log("isAdminUnlocked set to true");
      } else {
        setError(data.error || "Helytelen kód");
      }
    } catch (err) {
      console.error("Admin access check failed:", err);
      setError("Hiba történt az ellenőrzés során: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePixelClick = (index) => {
    const newGrid = [...grid];
    newGrid[index] = selectedColor;
    setGrid(newGrid);
  };

  const handleColorChange = (colorKey) => {
    setSelectedColor(colorKey);
  };

  const handleHexInputChange = (e) => {
    const input = e.target.value.toLowerCase();
    setHexInput(input);
    if (input.length === 64 && /^[0-9a-f]{64}$/.test(input)) {
      setGrid(input.split(""));
    }
  };

  const handleRandomGenerate = () => {
    const possibleChars = Object.keys(colors);
    const randomGrid = Array(64)
      .fill()
      .map(
        () => possibleChars[Math.floor(Math.random() * possibleChars.length)]
      );
    setGrid(randomGrid);
  };

  const handleCheckCode = () => {
    if (hexInput.length === 64) {
      checkAdminAccess(hexInput);
    } else {
      setError("A kódnak 64 karakter hosszúnak kell lennie");
    }
  };

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/admin/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to logout");
      }

      await update({ role: 0 });
      setIsAdminUnlocked(false);
      localStorage.removeItem("isAdminUnlocked");
      // window.location.href = "/";
    } catch (err) {
      setError("Hiba történt a kijelentkezés során: " + err.message);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const renderActiveTab = () => {
    switch (activeTab) {
      case "users":
        return (
          <Users
            loading={loading}
            setLoading={setLoading}
            isAdminUnlocked={isAdminUnlocked}
          />
        );
      case "system":
        return <System />;
      case "log":
        return <Log />;
      default:
        return <div>Default Tab</div>;
    }
  };

  // Az admin panel csak akkor jelenik meg, ha isAdminUnlocked true
  return (
    <div className="container mx-auto bgdef p-6">
      {loading ? (
        <p className="text-white">Loading...</p>
      ) : !isAdminUnlocked ? (
        <div className="pixel-editor">
          <h1 className="text-2xl text-white font-semibold mb-4">
            Ha feltöröd, te leszel az új{" "}
            <span className="text-red-600">HouseMaster</span>
          </h1>
          <div className="grid">
            {grid.map((color, index) => (
              <div
                key={index}
                className="pixel"
                style={{ backgroundColor: colors[color] }}
                onClick={() => handlePixelClick(index)}
              />
            ))}
          </div>
          <div className="color-picker">
            {Object.entries(colors).map(([key, value]) => (
              <div
                key={key}
                className={`color-option ${
                  selectedColor === key ? "selected" : ""
                }`}
                style={{ backgroundColor: value }}
                onClick={() => handleColorChange(key)}
              />
            ))}
          </div>
          <div className="hex-section text-white">
            <label>Hex Code (Private Key):</label>
            <input
              type="text"
              value={hexInput}
              onChange={handleHexInputChange}
              maxLength={64}
              placeholder="Enter the 64-character hex code"
              className="border text-black p-2 w-full"
            />
            <button
              onClick={handleRandomGenerate}
              className="random-button bg-blue-500 text-white p-2 mt-2"
            >
              Random Generate
            </button>
            <button
              onClick={handleCheckCode}
              className="check-button bg-green-500 text-white p-2 mt-2 ml-2"
            >
              Check Code
            </button>
            {error && <p className="text-red-500 mt-2">{error}</p>}
          </div>
        </div>
      ) : (
        <div className="admin-panel p-6 min-h-screen">
          <div className="flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl text-white font-semibold">Admin Panel</h2>
            </div>
            <div className="flex gap-4 mb-6">
              <button
                onClick={() => handleTabChange("users")}
                className={`px-4 py-2 rounded-lg ${
                  activeTab === "users"
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
              >
                Users
              </button>
              <button
                onClick={() => handleTabChange("system")}
                className={`px-4 py-2 rounded-lg ${
                  activeTab === "system"
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
              >
                System
              </button>
              <button
                onClick={() => handleTabChange("log")}
                className={`px-4 py-2 rounded-lg ${
                  activeTab === "log"
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 text-gray-700"
                }`}
              >
                Log
              </button>
              <button
                onClick={handleLogout}
                className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 ml-auto"
              >
                Logout as Admin
              </button>
            </div>
          </div>
          {renderActiveTab()}
        </div>
      )}
    </div>
  );
};

export default AdminPixelGrid;
