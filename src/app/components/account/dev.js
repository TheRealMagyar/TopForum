"use client";
import React, { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";

// Placeholder backend functions (implement these based on your backend)
const fetchBots = async (username) => {
  // Simulate fetching bots from backend
  return []; // Return array of bots: [{ id, name, profilePic, banner, apiKey }, ...]
};

const saveBot = async (username, bot) => {
  // Simulate saving bot to backend
  console.log("Saving bot:", bot);
  return { ...bot, id: Math.random().toString(36).substring(2) }; // Mock response
};

const deleteBot = async (username, botId) => {
  // Simulate deleting bot
  console.log("Deleting bot:", botId);
};

const regenerateApiKey = async (username, botId) => {
  // Simulate regenerating API key
  return Math.random().toString(36).substring(2, 15); // Mock API key
};

// Generate a random API key (for demo purposes; use secure backend generation in production)
const generateApiKey = () => {
  return (
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15)
  );
};

const Dev = () => {
  // URLS
  const domain = "topartiforum.eu"; // localhost:3000
  const useSSL = true; // alapból false

  const { data: session } = useSession();
  const [bots, setBots] = useState([]);
  const [newBot, setNewBot] = useState({
    name: "",
    profilePic: "",
    banner: "",
    apiKey: "",
  });
  const [isProfilePicModalOpen, setIsProfilePicModalOpen] = useState(false);
  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [selectedBotId, setSelectedBotId] = useState(null);
  const profilePicInputRef = useRef(null);
  const bannerInputRef = useRef(null);
  const profileModalRef = useRef(null);
  const bannerModalRef = useRef(null);

  // Load bots on mount
  useEffect(() => {
    const loadBots = async () => {
      if (session?.user?.name) {
        try {
          const botData = await fetchBots(session.user.name);
          setBots(botData);
        } catch (error) {
          console.error("Error loading bots:", error);
        }
      }
    };
    loadBots();
  }, [session]);

  // Close modals when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileModalRef.current &&
        !profileModalRef.current.contains(event.target)
      ) {
        setIsProfilePicModalOpen(false);
      }
      if (
        bannerModalRef.current &&
        !bannerModalRef.current.contains(event.target)
      ) {
        setIsBannerModalOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAddBot = async (e) => {
    e.preventDefault();
    if (bots.length >= 3) {
      alert("Maximum 3 bots allowed!");
      return;
    }
    if (newBot.name && session?.user?.name) {
      try {
        const botToSave = {
          ...newBot,
          apiKey: newBot.apiKey || generateApiKey(),
        };
        const savedBot = await saveBot(session.user.name, botToSave);
        setBots([...bots, savedBot]);
        setNewBot({ name: "", profilePic: "", banner: "", apiKey: "" });
      } catch (error) {
        console.error("Error saving bot:", error);
      }
    }
  };

  const handleDeleteBot = async (botId) => {
    if (session?.user?.name) {
      try {
        await deleteBot(session.user.name, botId);
        setBots(bots.filter((bot) => bot.id !== botId));
      } catch (error) {
        console.error("Error deleting bot:", error);
      }
    }
  };

  const handleRegenerateApiKey = async (botId) => {
    if (session?.user?.name) {
      try {
        const newApiKey = await regenerateApiKey(session.user.name, botId);
        setBots(
          bots.map((bot) =>
            bot.id === botId ? { ...bot, apiKey: newApiKey } : bot
          )
        );
      } catch (error) {
        console.error("Error regenerating API key:", error);
      }
    }
  };

  const handleImageUpload = async (e, type) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const formData = new FormData();
        formData.append("image", file);
        // Replace with your actual image upload endpoint
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await response.json();
        if (data.url) {
          if (type === "profilePic") {
            setNewBot({ ...newBot, profilePic: data.url });
            setIsProfilePicModalOpen(false);
          } else {
            setNewBot({ ...newBot, banner: data.url });
            setIsBannerModalOpen(false);
          }
        }
      } catch (error) {
        console.error("Error uploading image:", error);
      }
    }
  };

  const copyApiKey = async (apiKey) => {
    try {
      await navigator.clipboard.writeText(apiKey);
      console.log("API key copied to clipboard");
    } catch (err) {
      console.error("Failed to copy API key:", err);
    }
  };

  return (
    <div className="mx-auto mt-2 w-full max-w-3xl p-5">
      <h2 className="text-2xl font-semibold text-white mb-5">
        Fejlesztői oldal
      </h2>

      {/* Add New Bot Form */}
      <form onSubmit={handleAddBot} className="mb-5 flex gap-2">
        <input
          type="text"
          value={newBot.name}
          onChange={(e) => setNewBot({ ...newBot, name: e.target.value })}
          placeholder="Bot name"
          className="flex-1 rounded border border-gray-500 px-3 py-2 h-10 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-700"
        />
        <button
          type="button"
          onClick={() => setIsProfilePicModalOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded border border-gray-500 bgdef2 text-white hover:bg-gray-600"
        >
          <img
            src={newBot.profilePic || "/default-profile.svg"}
            alt="Profile pic"
            className="h-6 w-6 rounded-full"
          />
        </button>
        <button
          type="button"
          onClick={() => setIsBannerModalOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded border border-gray-500 bgdef2 text-white hover:bg-gray-600"
        >
          <img
            src={newBot.banner || "/default-banner.svg"}
            alt="Banner"
            className="h-6 w-6"
          />
        </button>
        <button
          type="submit"
          className="flex h-10 w-10 items-center justify-center rounded bg-blue-600 text-white hover:bg-blue-700"
        >
          <img src="/add2.svg" alt="Add bot" className="h-6 w-6" />
        </button>
      </form>

      {/* Profile Picture Modal */}
      {isProfilePicModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div
            ref={profileModalRef}
            className="bgdef2 rounded-lg p-6 max-w-md w-full shadow-xl dark:bg-gray-800"
          >
            <h3 className="text-lg font-semibold mb-4 text-white">
              Upload Profile Picture
            </h3>
            <input
              ref={profilePicInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e, "profilePic")}
              className="mb-4"
            />
            <button
              onClick={() => setIsProfilePicModalOpen(false)}
              className="w-full rounded bg-gray-600 px-4 py-2 text-white hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Banner Modal */}
      {isBannerModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div
            ref={bannerModalRef}
            className="bgdef2 rounded-lg p-6 max-w-md w-full shadow-xl dark:bg-gray-800"
          >
            <h3 className="text-lg font-semibold mb-4 text-white">
              Upload Banner
            </h3>
            <input
              ref={bannerInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e, "banner")}
              className="mb-4"
            />
            <button
              onClick={() => setIsBannerModalOpen(false)}
              className="w-full rounded bg-gray-600 px-4 py-2 text-white hover:bg-gray-600"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Bots Display */}
      <div className="flex flex-col gap-2">
        {bots.length === 0 ? (
          <p className="text-white">No bots created yet...</p>
        ) : (
          bots.map((bot) => (
            <div key={bot.id} className="flex flex-col rounded bgdef2 p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img
                    src={bot.profilePic || "/default-profile.svg"}
                    alt="Profile pic"
                    className="h-8 w-8 rounded-full"
                  />
                  <span className="text-white font-semibold">{bot.name}</span>
                </div>
                <button
                  onClick={() => handleDeleteBot(bot.id)}
                  className="rounded bg-red-600 px-2 py-1 text-white hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
              {bot.banner && (
                <img
                  src={bot.banner}
                  alt="Banner"
                  className="mt-2 w-full h-24 object-cover rounded"
                />
              )}
              <div className="flex items-center justify-between mt-2">
                <span className="text-gray-400 truncate max-w-[200px]">
                  {bot.apiKey}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => copyApiKey(bot.apiKey)}
                    className="rounded bg-blue-600 px-2 py-1 text-white hover:bg-blue-700"
                  >
                    Copy
                  </button>
                  <button
                    onClick={() => handleRegenerateApiKey(bot.id)}
                    className="rounded bg-yellow-600 px-2 py-1 text-white hover:bg-yellow-700"
                  >
                    Regenerate
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Dev;
