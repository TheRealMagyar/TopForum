"use client";
import React, { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { getUserInfoByName, saveBioToBackend } from "@/utils/fetchFunctions";

const Bio = () => {
  // URLS
  const domain = "topartiforum.eu"; //localhost:3000
  const useSSL = true; //alapból false
  //
  const { data: session } = useSession();
  const [links, setLinks] = useState([]);
  const [newLink, setNewLink] = useState({ platform: "", url: "" });
  const [theme, setTheme] = useState("dark");
  const [isPlatformModalOpen, setIsPlatformModalOpen] = useState(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);
  const [imgSrc, setImgSrc] = useState("/link.svg");
  const inputRef = useRef(null);
  const platformModalRef = useRef(null);
  const themeModalRef = useRef(null);

  const handleClick = async () => {
    // Toggle image source
    setImgSrc((prevSrc) =>
      prevSrc === "/link.svg" ? "/link2.svg" : "/link.svg"
    );

    // Copy link to clipboard
    if (session?.user?.name) {
      const link = `${useSSL ? "https" : "http"}://${domain}/u/${
        session.user.name
      }`;
      try {
        await navigator.clipboard.writeText(link);
        console.log("Link copied to clipboard:", link);
      } catch (err) {
        console.error("Failed to copy link:", err);
      }
    } else {
      console.warn("No session or username available to copy link");
    }
  };

  // Load user data and saved links
  useEffect(() => {
    const loadUserData = async () => {
      if (session?.user?.name) {
        try {
          const userData = await getUserInfoByName(session.user.name);
          if (userData?.bio?.links) {
            setLinks(userData.bio.links);
          }
          if (userData?.bio?.theme) {
            setTheme(userData.bio.theme);
          }
        } catch (error) {
          console.error("Error loading user data:", error);
        }
      }
    };
    loadUserData();
  }, [session]);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Close modals when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        platformModalRef.current &&
        !platformModalRef.current.contains(event.target)
      ) {
        setIsPlatformModalOpen(false);
      }
      if (
        themeModalRef.current &&
        !themeModalRef.current.contains(event.target)
      ) {
        setIsThemeModalOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const socialPlatforms = [
    { name: "Discord", icon: "/social/discord.svg" },
    { name: "Instagram", icon: "/social/instagram.svg" },
    { name: "YouTube", icon: "/social/youtube.svg" },
    { name: "Spotify", icon: "/social/spotify.svg" },
    { name: "X", icon: "/social/x.svg" },
    { name: "GitHub", icon: "/social/github.svg" },
    { name: "Twitch", icon: "/social/twitch.svg" },
    { name: "Facebook", icon: "/social/facebook.svg" },
    { name: "iTunes", icon: "/social/itunes.svg" },
    { name: "PayPal", icon: "/social/paypal.svg" },
    { name: "Pinterest", icon: "/social/pinterest.svg" },
    { name: "Reddit", icon: "/social/reddit.svg" },
    { name: "Snapchat", icon: "/social/snapchat.svg" },
    { name: "SoundCloud", icon: "/social/soundcloud.svg" },
    { name: "Telegram", icon: "/social/telegram.svg" },
    { name: "Threads", icon: "/social/threads.svg" },
    { name: "Tiktok", icon: "/social/tiktok.svg" },
    { name: "WhatsApp", icon: "/social/whatsapp.svg" },
    { name: "Web", icon: "/social/web.svg" },
  ];

  const themes = [
    { name: "Dark", icon: "/themes/dark.svg" },
    { name: "Light", icon: "/themes/light.svg" },
    { name: "Fern", icon: "/themes/tree.gif" },
    { name: "Fern2", icon: "/themes/tree2.gif" },
    { name: "Shapes", icon: "/themes/shapes.gif" },
  ];

  const handleAddLink = async (e) => {
    e.preventDefault();
    if (newLink.platform && newLink.url && session?.user?.name) {
      try {
        const updatedLinks = [...links, newLink];
        setLinks(updatedLinks);
        setNewLink({ platform: "", url: "" });
        inputRef.current?.focus();
        await saveBioToBackend(session.user.name, updatedLinks, null);
      } catch (error) {
        console.error("Error saving links:", error);
        setLinks(links); // Revert on error
      }
    }
  };

  const handleRemoveLink = async (index) => {
    if (session?.user?.name) {
      try {
        const updatedLinks = links.filter((_, i) => i !== index);
        setLinks(updatedLinks);
        await saveBioToBackend(session.user.name, updatedLinks, null);
      } catch (error) {
        console.error("Error removing link:", error);
        setLinks(links); // Revert on error
      }
    }
  };

  const selectPlatform = (platform) => {
    setNewLink({ ...newLink, platform });
    setIsPlatformModalOpen(false);
  };

  const selectTheme = async (themeName) => {
    if (session?.user?.name) {
      try {
        const newTheme = themeName.toLowerCase();
        setTheme(newTheme);
        setIsThemeModalOpen(false);
        await saveBioToBackend(session.user.name, null, newTheme);
      } catch (error) {
        console.error("Error saving theme:", error);
        setTheme(theme); // Revert on error
      }
    }
  };

  return (
    <div className="mx-auto mt-2 w-full max-w-3xl p-5">
      <div className="flex align-center justify-between items-center w-full py-2">
        {/* Theme Toggle */}
        <div className="mb-5">
          <button
            onClick={() => setIsThemeModalOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded border border-gray-500 bgdef2 text-white hover:bg-gray-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <img
              src={themes.find((t) => t.name.toLowerCase() === theme)?.icon}
              alt={`${theme} theme icon`}
              className="h-6 w-6 rounded"
            />
          </button>
        </div>
        <div className="flex gap-2">
          <div className="flex items-center h-10 mb-5 gap-2 rounded border border-gray-500 bgdef2 text-white">
            <span className="pl-2 text-gray-500 truncate max-w-[120px] sm:max-w-[400px]">
              {useSSL ? "https" : "http"}://{domain}/u/{session.user.name}
            </span>
            <button className="pr-2" onClick={handleClick}>
              <img src={imgSrc} alt="Link icon" />
            </button>
          </div>
          <button
            onClick={() => {
              const link = `${useSSL ? "https" : "http"}://${domain}/u/${
                session.user.name
              }`;
              window.open(link, "_blank", "noopener,noreferrer");
            }}
            className="flex h-10 w-10 items-center justify-center rounded border border-gray-500 bgdef2 text-white hover:bg-gray-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <img src="./link-external.svg" className="h-[24px] w-[24px]" />
          </button>
        </div>
      </div>
      {/* Add New Link Form */}
      <form onSubmit={handleAddLink} className="mb-5 flex gap-2">
        {/* Platform Select Button */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsPlatformModalOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded border border-gray-500 bgdef2 text-white hover:bg-gray-600 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {newLink.platform ? (
              <img
                src={
                  socialPlatforms.find((p) => p.name === newLink.platform)?.icon
                }
                alt={`${newLink.platform} icon`}
                className="h-6 w-6"
              />
            ) : (
              <img src="/social/web.svg" alt="Web icon" className="h-6 w-6" />
            )}
          </button>
        </div>
        <input
          ref={inputRef}
          type="url"
          value={newLink.url}
          onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
          placeholder="Írj be egy URL-t (https://...)"
          className="flex-1 rounded border border-gray-500 px-3 py-2 h-10 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:bg-gray-700"
        />
        <button
          type="submit"
          className="flex h-10 w-10 items-center justify-center rounded bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <img src="/add2.svg" alt="Add link" className="h-6 w-6" />
        </button>
      </form>

      {/* Platform Selection Modal */}
      {isPlatformModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div
            ref={platformModalRef}
            className="bgdef2 rounded-lg p-6 max-w-md w-full shadow-xl dark:bg-gray-800"
          >
            <h3 className="text-lg font-semibold mb-4 text-white">
              Platform kiválasztása
            </h3>
            <div className="grid grid-cols-4 gap-4">
              {socialPlatforms.map((platform) => (
                <button
                  key={platform.name}
                  onClick={() => selectPlatform(platform.name)}
                  className="flex flex-col items-center p-2 rounded hover:bg-gray-600"
                >
                  <img
                    src={platform.icon}
                    alt={`${platform.name} icon`}
                    className="h-8 w-8 mb-2"
                  />
                  <span className="text-sm text-white">{platform.name}</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setIsPlatformModalOpen(false)}
              className="mt-4 w-full rounded bg-gray-600 px-4 py-2 text-white hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Bezárás
            </button>
          </div>
        </div>
      )}

      {/* Theme Selection Modal */}
      {isThemeModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div
            ref={themeModalRef}
            className="bgdef2 rounded-lg p-6 max-w-md w-full shadow-xl dark:bg-gray-800"
          >
            <h3 className="text-lg font-semibold mb-4 text-white">
              Téma kiválasztása
            </h3>
            <div className="grid grid-cols-3 gap-4">
              {themes.map((themeOption) => (
                <button
                  key={themeOption.name}
                  onClick={() => selectTheme(themeOption.name)}
                  className="flex flex-col items-center p-2 rounded hover:bg-gray-600"
                >
                  <img
                    src={themeOption.icon}
                    alt={`${themeOption.name} theme icon`}
                    className="h-12 w-12 mb-2 rounded"
                  />
                  <span className="text-sm text-white">{themeOption.name}</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setIsThemeModalOpen(false)}
              className="mt-4 w-full rounded bg-gray-600 px-4 py-2 text-white hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Bezárás
            </button>
          </div>
        </div>
      )}

      {/* Links Display */}
      <div className="flex flex-col gap-2">
        {links.length === 0 ? (
          <p className="text-white">Még nem adtál hozzá semmit...</p>
        ) : (
          links.map((link, index) => (
            <div
              key={index}
              className="flex items-center justify-between rounded bgdef2 p-3"
            >
              <div className="flex items-center">
                <img
                  src={
                    socialPlatforms.find((p) => p.name === link.platform)?.icon
                  }
                  alt={`${link.platform} icon`}
                  className="mr-2 h-5 w-5"
                />
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline dark:text-blue-400"
                >
                  {link.platform}
                </a>
              </div>
              <button
                onClick={() => handleRemoveLink(index)}
                className="rounded bg-red-600 px-2 py-1 text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                Törlés
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Bio;
