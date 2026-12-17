"use client";
import React, { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { getUserInfo } from "@/utils/fetchFunctions";

// Skeleton komponens a profilképhez és bannerhez
const Skeleton = ({ type }) => {
  const baseClasses = "animate-pulse bg-gray-600";
  const classes =
    type === "profile"
      ? `${baseClasses} w-24 h-24 rounded-full`
      : `${baseClasses} w-full h-24 rounded-lg`;
  return <div className={classes}></div>;
};

const Profile = () => {
  const { data: session, status, update } = useSession();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [bannerImage, setBannerImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(true); // Csak a képek betöltésére
  const [error, setError] = useState(null);

  const bannerInputRef = useRef(null);
  const profileInputRef = useRef(null);

  const HoverOverlay = ({ roundedClass }) => (
    <div
      className={`absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity ${roundedClass}`}
    >
      <img src="/upload.svg" alt="Feltöltés ikon" />
    </div>
  );

  // Session adatok betöltése (username, email)
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      setUsername(session.user.name || "current_username");
      setEmail(session.user.email || "user@example.com");
    } else if (status === "unauthenticated") {
      setError("Kérlek, jelentkezz be a profil megtekintéséhez.");
    }
  }, [session, status]);

  // Képek betöltése (getUserInfo)
  useEffect(() => {
    const loadImageData = async () => {
      if (status === "authenticated" && session?.user?.id) {
        try {
          setIsImageLoading(true);
          const userInfo = await getUserInfo(session.user.id);
          if (!userInfo) {
            throw new Error("Nem sikerült betölteni a felhasználói képeket.");
          }
          setProfileImage(userInfo.image || null);
          setBannerImage(userInfo.banner || null);
          console.log("Profilkép:", userInfo.image);
          console.log("Banner kép:", userInfo.banner);
        } catch (error) {
          console.error("Hiba a képek lekérésekor:", error);
          setError(
            error.message || "Nem sikerült betölteni a felhasználói képeket."
          );
          setProfileImage(null);
          setBannerImage(null);
        } finally {
          setIsImageLoading(false);
        }
      } else if (status === "unauthenticated") {
        setIsImageLoading(false);
      }
    };

    if (status !== "loading") {
      loadImageData();
    }
  }, [session, status]);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      setError("Mind a régi, mind az új jelszó megadása kötelező.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/user/change/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword, newPassword }),
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (jsonError) {
          throw new Error(`Szerver hiba: ${response.status}`);
        }
        throw new Error(
          errorData.error || "Nem sikerült megváltoztatni a jelszót."
        );
      }

      setOldPassword("");
      setNewPassword("");
      await update();
      setError("Jelszó sikeresen megváltoztatva!");
    } catch (error) {
      console.error("Jelszó változtatási hiba:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUsernameChange = async (e) => {
    e.preventDefault();
    if (!username) {
      setError("A felhasználónév megadása kötelező.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/user/change/username", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newUsername: username }),
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (jsonError) {
          throw new Error(`Szerver hiba: ${response.status}`);
        }
        throw new Error(
          errorData.error || "Nem sikerült megváltoztatni a felhasználónevet."
        );
      }

      await update({ name: username });
      setError("Felhasználónév sikeresen megváltoztatva!");
    } catch (error) {
      console.error("Felhasználónév változtatási hiba:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/gif"];
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (!validTypes.includes(file.type)) {
      setError("Csak JPG, PNG vagy GIF fájlok engedélyezettek.");
      return;
    }
    if (file.size > maxSize) {
      setError("A fájl mérete nem haladhatja meg az 5MB-ot.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/user/upload-image", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (jsonError) {
          throw new Error(`Szerver hiba: ${response.status}`);
        }
        throw new Error(
          errorData.error || "Nem sikerült feltölteni a profilképet."
        );
      }

      const data = await response.json();
      if (!data.imageUrl) {
        throw new Error("Hiányzó imageUrl a szerver válaszában.");
      }

      setProfileImage(data.imageUrl);
      await update({ image: data.imageUrl });

      const userInfo = await getUserInfo(session.user.id);
      if (!userInfo.image) {
        console.warn("A szerver nem adta vissza a frissített profilkép URL-t.");
      }
      setProfileImage(userInfo.image || null);
      console.log("Feltöltött profilkép:", userInfo.image);
      setError("Profilkép sikeresen feltöltve!");
    } catch (error) {
      console.error("Image upload error:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBannerUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/gif"];
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (!validTypes.includes(file.type)) {
      setError("Csak JPG, PNG vagy GIF fájlok engedélyezettek.");
      return;
    }
    if (file.size > maxSize) {
      setError("A fájl mérete nem haladhatja meg az 5MB-ot.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/user/upload-banner", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch (jsonError) {
          throw new Error(`Szerver hiba: ${response.status}`);
        }
        throw new Error(
          errorData.error || "Nem sikerült feltölteni a bannert."
        );
      }

      const data = await response.json();
      if (!data.bannerUrl) {
        throw new Error("Hiányzó bannerUrl a szerver válaszában.");
      }

      setBannerImage(data.bannerUrl);

      const userInfo = await getUserInfo(session.user.id);
      if (!userInfo.banner) {
        console.warn("A szerver nem adta vissza a frissített banner URL-t.");
      }
      setBannerImage(userInfo.banner || null);
      console.log("Feltöltött banner:", userInfo.banner);
      setError("Banner sikeresen feltöltve!");
    } catch (error) {
      console.error("Banner upload error:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const isValidUrl = (url) => {
    if (typeof url === "string" && url.startsWith("/")) return true;
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  // Ha nem autentikált, csak bejelentkezési üzenetet mutatunk
  if (status === "unauthenticated") {
    return (
      <div className="max-w-4xl mx-auto p-6 rounded-lg text-white">
        <div className="p-3 mb-4 rounded-lg bg-red-500 text-white text-center">
          Kérlek, jelentkezz be a profil megtekintéséhez.
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 rounded-lg text-white">
      {error && (
        <div
          className={`p-3 mb-4 rounded-lg ${
            error.includes("sikeresen") ? "bg-green-500" : "bg-red-500"
          } text-white text-center`}
        >
          {error}
        </div>
      )}

      <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:gap-10">
        {/* Profilkép megjelenítése */}
        <div className="mb-6 flex items-center">
          <div
            className="relative w-24 h-24 flex items-center justify-center overflow-hidden shadow cursor-pointer group rounded-full"
            onClick={() => profileInputRef.current.click()}
          >
            {isImageLoading ? (
              <Skeleton type="profile" />
            ) : profileImage && isValidUrl(profileImage) ? (
              <img
                src={profileImage}
                alt="Profilkép"
                className="w-full h-full object-cover"
                onError={() => setProfileImage(null)}
              />
            ) : (
              <span className="text-gray-400 text-md bg-gray-700 w-24 h-24 flex items-center justify-center rounded-full">
                {username ? username[0].toUpperCase() : "S"}
              </span>
            )}
            {!isImageLoading && <HoverOverlay roundedClass="rounded-full" />}
          </div>
          <input
            type="file"
            accept="image/jpeg,image/png,image/gif"
            onChange={handleImageUpload}
            ref={profileInputRef}
            className="hidden"
            disabled={loading}
          />
        </div>
        {/* Banner megjelenítése */}
        <div className="mb-6 w-full relative">
          <div
            className="w-full h-24 rounded-lg overflow-hidden shadow cursor-pointer group"
            onClick={() => bannerInputRef.current.click()}
          >
            {isImageLoading ? (
              <Skeleton type="banner" />
            ) : bannerImage && isValidUrl(bannerImage) ? (
              <img
                src={bannerImage}
                alt="Banner kép"
                className="w-full h-full object-cover"
                onError={() => setBannerImage(null)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-700">
                Nincs fejléc
              </div>
            )}
            {!isImageLoading && (
              <div className="absolute inset-0 rounded-lg bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <img src="/upload.svg" alt="Feltöltés ikon" />
              </div>
            )}
          </div>
          <input
            type="file"
            accept="image/jpeg,image/png,image/gif"
            onChange={handleBannerUpload}
            ref={bannerInputRef}
            className="hidden"
            disabled={loading}
          />
        </div>
      </div>

      {/* Jelszó változtatás */}
      <div className="mb-6 p-4 bg-gray-800 rounded-lg shadow">
        <h2 className="text-xl mb-4 font-semibold">Jelszó változtatás</h2>
        <form onSubmit={handlePasswordChange}>
          <input
            type="password"
            placeholder="Régi jelszó"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            className="border p-3 mb-4 w-full rounded-lg bg-gray-700 text-white focus:ring focus:ring-blue-500"
            required
          />
          <input
            type="password"
            placeholder="Új jelszó"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="border p-3 mb-4 w-full rounded-lg bg-gray-700 text-white focus:ring focus:ring-blue-500"
            required
          />
          <button
            type="submit"
            className="bg-blue-500 text-white p-3 rounded-lg w-full hover:bg-blue-600 transition"
            disabled={loading}
          >
            {loading ? "Frissítés..." : "Mentés"}
          </button>
        </form>
      </div>

      {/* Felhasználónév változtatás */}
      <div className="mb-6 p-4 bg-gray-800 rounded-lg shadow">
        <h2 className="text-xl mb-4 font-semibold">
          Felhasználónév változtatás
        </h2>
        <form onSubmit={handleUsernameChange}>
          <input
            type="text"
            placeholder="Új felhasználónév"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="border p-3 mb-4 w-full rounded-lg bg-gray-700 text-white focus:ring focus:ring-blue-500"
            required
          />
          <button
            type="submit"
            className="bg-blue-500 text-white p-3 rounded-lg w-full hover:bg-blue-600 transition"
            disabled={loading}
          >
            {loading ? "Frissítés..." : "Mentés"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
