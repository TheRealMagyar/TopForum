"use client";
import React, { useState, useEffect, useRef } from "react";
import useProtectedRoute from "@/app/components/hooks/useProtectedRoute";
import Loading from "@/app/components/loading";
import { useSession } from "next-auth/react";
import { getUserInfo } from "@/utils/fetchFunctions";

const Profile = () => {
  const { data: session, status, update } = useSession();
  const { isLoading } = useProtectedRoute("/");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [bannerImage, setBannerImage] = useState(null);
  const [loading, setLoading] = useState(false);

  // Referenciák a rejtett inputokhoz
  const bannerInputRef = useRef(null);
  const profileInputRef = useRef(null);

  useEffect(() => {
    const loadUserData = async () => {
      if (status === "authenticated" && session?.user?.id) {
        try {
          setUsername(session.user.name || "current_username");
          setEmail(session.user.email || "user@example.com");
          setProfileImage(session.user.image || null);

          const userInfo = await getUserInfo(session.user.id);
          setProfileImage(userInfo.image || null);
          setBannerImage(userInfo.banner || null);
          console.log("Profilkép:", userInfo.image);
          console.log("Banner kép:", userInfo.banner);
        } catch (error) {
          console.error("Hiba a felhasználói adatok lekérésekor:", error);
          setProfileImage(null);
          setBannerImage(null);
        }
      }
    };

    loadUserData();
  }, [session, status]);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) {
      alert("Both old and new passwords are required.");
      return;
    }

    setLoading(true);
    const response = await fetch("/api/user/change/password", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oldPassword, newPassword }),
    });

    setLoading(false);
    if (response.ok) {
      alert("Password changed successfully!");
      setOldPassword("");
      setNewPassword("");
      await update();
    } else {
      const data = await response.json();
      alert(data.error || "Failed to change password.");
    }
  };

  const handleUsernameChange = async (e) => {
    e.preventDefault();

    setLoading(true);
    const response = await fetch("/api/user/change/username", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newUsername: username }),
    });

    setLoading(false);
    if (response.ok) {
      await update({ name: username });
      alert("Username changed successfully!");
    } else {
      const data = await response.json();
      alert(data.error || "Failed to change username.");
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    try {
      const response = await fetch("/api/user/upload-image", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to upload image");
      }

      const data = await response.json();
      setProfileImage(data.imageUrl);
      alert("Image uploaded successfully!");
      await update({ image: data.imageUrl });

      const userInfo = await getUserInfo(session.user.id);
      setProfileImage(userInfo.image);
      console.log("Feltöltött profilkép:", userInfo.image);
    } catch (error) {
      console.error("Image upload error:", error);
      alert(error.message || "Failed to upload image");
    } finally {
      setLoading(false);
    }
  };

  const handleBannerUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    try {
      const response = await fetch("/api/user/upload-banner", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to upload banner");
      }

      const data = await response.json();
      setBannerImage(data.bannerUrl);
      alert("Banner uploaded successfully!");

      const userInfo = await getUserInfo(session.user.id);
      setBannerImage(userInfo.banner);
      console.log("Feltöltött banner:", userInfo.banner);
    } catch (error) {
      console.error("Banner upload error:", error);
      alert(error.message || "Failed to upload banner");
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 rounded-lg text-white">
      <h1 className="text-3xl font-consolas mb-4 text-left flex">
        <img src="/atom.svg" className="m-2" alt="My SVG" />
        Profile
      </h1>

      <div className="flex w-full space-x-10">
        {/* Profilkép megjelenítése */}
        <div className="mb-6 flex items-center">
          <div
            className="relative w-24 h-24 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden shadow cursor-pointer group"
            onClick={() => profileInputRef.current.click()}
          >
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="w-full h-full object-cover"
                onError={() => setProfileImage(null)}
              />
            ) : (
              <span className="text-gray-800 text-md">{"S"}</span>
            )}
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-white text-sm">Change</span>
            </div>
          </div>
          {/* Rejtett input a profilképhez */}
          <input
            type="file"
            accept="image/jpeg, image/png, image/gif" // Csak JPG, PNG, GIF
            onChange={handleImageUpload}
            ref={profileInputRef}
            className="hidden"
            disabled={loading}
          />
        </div>
        {/* Banner megjelenítése */}
        <div className="mb-6 w-full relative">
          <div
            className="w-full h-24 bg-gray-700 rounded-lg overflow-hidden shadow cursor-pointer group"
            onClick={() => bannerInputRef.current.click()}
          >
            {bannerImage ? (
              <img
                src={bannerImage}
                alt="Banner"
                className="w-full h-full object-cover"
                onError={() => setBannerImage(null)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                No Banner
              </div>
            )}
            {/* Hover overlay */}
            <div className="absolute inset-0 rounded-lg bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-white text-lg">Change Banner</span>
            </div>
          </div>
          {/* Rejtett input a bannerhez */}
          <input
            type="file"
            accept="image/png, image/jpeg, image/gif"
            onChange={handleBannerUpload}
            ref={bannerInputRef}
            className="hidden"
            disabled={loading}
          />
        </div>
      </div>

      {/* Jelszó változtatás */}
      <div className="mb-6 p-4 bg-gray-800 rounded-lg shadow">
        <h2 className="text-2xl mb-4 font-semibold">Change Password</h2>
        <form onSubmit={handlePasswordChange}>
          <input
            type="password"
            placeholder="Old Password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            className="border p-3 mb-4 w-full rounded-lg bg-gray-700 text-white focus:ring focus:ring-blue-500"
            required
          />
          <input
            type="password"
            placeholder="New Password"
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
            {loading ? "Updating..." : "Change Password"}
          </button>
        </form>
      </div>

      {/* Felhasználónév változtatás */}
      <div className="mb-6 p-4 bg-gray-800 rounded-lg shadow">
        <h2 className="text-2xl mb-4 font-semibold">Change Username</h2>
        <form onSubmit={handleUsernameChange}>
          <input
            type="text"
            placeholder="New Username"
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
            {loading ? "Updating..." : "Change Username"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
