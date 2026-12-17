"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getUserInfoByName } from "@/utils/fetchFunctions";
import RouteCurtain from "@/app/components/RouteCurtain";

const themes = [
  { name: "dark", icon: "/themes/dark.svg" },
  { name: "light", icon: "/themes/light.svg" },
  { name: "fern", icon: "/themes/tree.gif" },
  { name: "fern2", icon: "/themes/tree2.gif" },
  { name: "shapes", icon: "/themes/shapes.gif" },
];

const decorativeThemes = new Set(["fern", "fern2", "shapes"]);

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

export default function BioPage() {
  const { username } = useParams();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        if (!username) {
          setError("Nincs felhasználónév megadva...");
          setLoading(false);
          return;
        }
        const data = await getUserInfoByName(username);
        if (!data?.name) {
          setError("Ilyen felhasználó nem létezik...");
        } else {
          setUserData(data);
        }
      } catch (err) {
        console.error("Error fetching user data:", err);
        setError("A felhasználó nem található...");
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, [username]);

  if (loading) {
    return <RouteCurtain label="Betöltés" />;
  }

  if (error || !userData) {
    return (
      <div className="tf-profile">
        <div className="tf-profile-card">
          <p className="tf-profile-empty">
            {error || "Ilyen felhasználó nem létezik..."}
          </p>
          <Link href="/townhall" className="tf-profile-home">
            Vissza a fórumra
          </Link>
        </div>
      </div>
    );
  }

  const themeName = userData.bio?.theme || "dark";
  const selectedTheme = themes.find((theme) => theme.name === themeName);
  const cover = decorativeThemes.has(themeName) ? selectedTheme?.icon : null;
  const initial = userData.name?.[0]?.toUpperCase() || "?";

  return (
    <div className="tf-profile">
      {cover && (
        <div
          className="tf-profile-cover"
          style={{ backgroundImage: `url(${cover})` }}
          aria-hidden="true"
        />
      )}
      <div className="tf-profile-card">
        <div className="tf-profile-avatar">
          {userData.image ? (
            <img src={userData.image} alt={`${userData.name} profilképe`} />
          ) : (
            <span>{initial}</span>
          )}
        </div>
        <h1>{userData.name}</h1>
        {userData.bio?.description && (
          <p className="tf-bio">{userData.bio.description}</p>
        )}
        <div className="tf-profile-links">
          {userData.bio?.links?.length > 0 ? (
            userData.bio.links.map((link, index) => {
              const platform = socialPlatforms.find(
                (item) => item.name === link.platform
              );
              return (
                <a
                  key={`${link.platform}-${index}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tf-profile-link"
                >
                  <span>
                    {platform?.icon && (
                      <img src={platform.icon} alt="" className="h-5 w-5" />
                    )}
                    {link.platform}
                  </span>
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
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
            <p className="tf-profile-empty">Nincsenek linkek megadva.</p>
          )}
        </div>
        <Link href="/townhall" className="tf-profile-home">
          Vissza a fórumra
        </Link>
      </div>
    </div>
  );
}
