"use client";
import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { getUserInfoByName } from "@/utils/fetchFunctions";

export default function BioPage() {
  const { username } = useParams();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Themes array with lowercase names to match database
  const themes = [
    { name: "dark", icon: "/themes/dark.svg" },
    { name: "light", icon: "/themes/light.svg" },
    { name: "fern", icon: "/themes/tree.gif" },
    { name: "fern2", icon: "/themes/tree2.gif" },
    { name: "shapes", icon: "/themes/shapes.gif" },
  ];

  // Fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        console.log("Fetching data for username:", username);
        if (username) {
          const data = await getUserInfoByName(username);
          console.log("Fetched userData:", data);
          setUserData(data);
          document.documentElement.setAttribute(
            "data-theme",
            data?.bio?.theme || "dark"
          );
          console.log("Set data-theme:", data?.bio?.theme || "dark");
          setLoading(false);
        } else {
          console.log("No username provided");
          setError("Nincs felhasználónév megadva...");
          setLoading(false);
        }
      } catch (err) {
        console.error("Error fetching user data:", err);
        setError("A felhasználó nem található...");
        setLoading(false);
      }
    };
    fetchUserData();
  }, [username]);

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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <p className="text-gray-600 dark:text-gray-400">Betöltés...</p>
      </div>
    );
  }

  if (error || !userData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <p className="text-red-600 dark:text-red-400">
          {error || "Ilyen felhasználó nem létezik..."}
        </p>
      </div>
    );
  }

  // Find the background image for the selected theme
  const selectedTheme = themes.find(
    (theme) => theme.name === userData.bio?.theme
  );
  const backgroundImage = selectedTheme?.icon || "/themes/dark.svg";
  console.log("Selected theme:", userData.bio?.theme);
  console.log("Selected theme object:", selectedTheme);
  console.log("Background image:", backgroundImage);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center py-8"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="w-full max-w-md mx-auto bg-white/80 dark:bg-gray-800/80 rounded-lg p-6 backdrop-blur-sm">
        {/* User Info */}
        <div className="text-center mb-8">
          {userData.image && (
            <div className="mx-auto h-24 w-24 mb-4">
              <img
                src={userData.image}
                alt={`${userData.name}'s profile picture`}
                className="rounded-full object-cover border-4 border-white dark:border-gray-700 h-full w-full"
              />
            </div>
          )}
          <h1 className="text-3xl font-bold text-white mb-2">
            {userData.name}
          </h1>
          {userData.bio?.description && (
            <p className="text-gray-600 dark:text-gray-400 max-w-xs mx-auto">
              {userData.bio.description}
            </p>
          )}
        </div>

        {/* Social Links */}
        <div className="flex flex-col gap-4">
          {userData.bio?.links?.length > 0 ? (
            userData.bio.links.map((link, index) => {
              const platform = socialPlatforms.find(
                (p) => p.name === link.platform
              );
              return (
                <a
                  key={index}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-6 py-4 bg-white dark:bg-gray-800 rounded-lg shadow hover:shadow-md transition-shadow border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex items-center gap-3">
                    {platform?.icon && (
                      <img
                        src={platform.icon}
                        alt={`${link.platform} icon`}
                        className="h-6 w-6"
                      />
                    )}
                    <span className="text-gray-800 dark:text-gray-200 font-medium">
                      {link.platform}
                    </span>
                  </div>
                  <svg
                    className="h-5 w-5 text-gray-500 dark:text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M14 5l7 7m0 0l-7 7m7-7H3"
                    />
                  </svg>
                </a>
              );
            })
          ) : (
            <p className="text-center text-gray-600 dark:text-gray-400">
              Nincsenek linkek megadva.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
