"use client";
import React, { useState } from "react";

export default function BlogPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [following, setFollowing] = useState(["user1", "user2", "user3"]); // Példa követett emberek
  const [posts, setPosts] = useState([
    { id: 1, content: "Első bejegyzés itt!" },
    { id: 2, content: "Második bejegyzés." },
  ]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    // Itt lehetne egy API hívás a kereséshez, most csak szűrjük a követetteket
  };

  const handleCreatePost = () => {
    const newPost = {
      id: posts.length + 1,
      content: "Új bejegyzés " + Date.now(),
    };
    setPosts([...posts, newPost]);
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">
      <div className="container mx-auto p-4 grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* 1. Oszlop: Kereső + Követett emberek */}
        <div className="col-span-1 flex flex-col gap-4">
          <div className="bg-white p-4 rounded-lg shadow-md">
            <input
              type="text"
              placeholder="Felhasználónév keresése..."
              value={searchTerm}
              onChange={handleSearch}
              className="w-full p-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="bg-white p-4 rounded-lg shadow-md flex-1">
            <h3 className="text-lg font-semibold mb-2">Követett emberek</h3>
            <ul className="space-y-2">
              {following
                .filter((user) => user.includes(searchTerm))
                .map((user, index) => (
                  <li key={index} className="text-sm text-gray-700">
                    @{user}
                  </li>
                ))}
            </ul>
          </div>
        </div>

        {/* 2. és 3. Oszlop: Banner + Profil + Bejegyzések */}
        <div className="col-span-1 md:col-span-2 flex flex-col gap-4">
          {/* Banner */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-32 rounded-lg shadow-md flex items-center justify-center text-white text-2xl font-bold">
            {searchTerm ? `${searchTerm} bannerje` : "Saját bannerem"}
          </div>

          {/* Profil */}
          <div className="bg-white p-4 rounded-lg shadow-md flex items-center gap-4">
            <img
              src="https://via.placeholder.com/64" // Placeholder profilkép
              alt="Profilkép"
              className="w-16 h-16 rounded-full"
            />
            <h2 className="text-xl font-semibold">
              {searchTerm || "Saját nevem"}
            </h2>
          </div>

          {/* Bejegyzések */}
          <div className="bg-white p-4 rounded-lg shadow-md flex-1">
            <h3 className="text-lg font-semibold mb-2">Bejegyzések</h3>
            <ul className="space-y-4">
              {posts.map((post) => (
                <li key={post.id} className="p-2 bg-gray-50 rounded-lg">
                  {post.content}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 4. Oszlop: Bejegyzés létrehozása */}
        <div className="col-span-1 flex flex-col gap-4">
          <div className="bg-white p-4 rounded-lg shadow-md">
            <button
              onClick={handleCreatePost}
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Bejegyzés létrehozása
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
