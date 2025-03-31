"use client";
import React, { useState } from "react";

export default function BlogPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [following, setFollowing] = useState(["user1", "user2", "user3"]);
  const [posts, setPosts] = useState([
    { id: 1, content: "Első bejegyzés itt!", timestamp: "2025-03-06 10:00" },
    { id: 2, content: "Második bejegyzés.", timestamp: "2025-03-06 12:00" },
  ]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleCreatePost = () => {
    const newPost = {
      id: posts.length + 1,
      content: "Új bejegyzés " + Date.now(),
      timestamp: new Date().toISOString().slice(0, 16).replace("T", " "),
    };
    setPosts([...posts, newPost]);
  };

  return (
    <div className="h-full overflow-y-hidden bgdef2 text-gray-900">
      <div className="container mx-auto p-4 grid grid-cols-1 md:grid-cols-4 gap-4 h-full">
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
          <div className="bg-white p-4 rounded-lg shadow-md flex-1 overflow-y-auto">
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

        {/* 2. és 3. Oszlop: Bejegyzések (X-like middle panel, scrollable) */}
        <div className="col-span-1 md:col-span-2 flex flex-col gap-4 h-full">
          <div className="bg-white h-[calc(100vh-75px)] overflow-y-auto">
            <ul className="divide-y divide-gray-200">
              {posts.map((post) => (
                <li key={post.id} className="p-4">
                  <div className="flex items-start gap-3">
                    {/* Avatar placeholder */}
                    <div className="w-12 h-12 bg-gray-300 rounded-full flex-shrink-0" />
                    <div className="flex-1">
                      <div className="flex items-center gap-1">
                        <span className="font-bold text-gray-900">
                          User Name
                        </span>
                        <span className="text-gray-500 text-sm">
                          @username · {post.timestamp}
                        </span>
                      </div>
                      <p className="text-gray-900 mt-1">{post.content}</p>
                      {/* Interaction icons */}
                      <div className="flex gap-6 mt-3 text-gray-500 text-sm">
                        <button className="hover:text-blue-500 flex items-center gap-1">
                          <span>💬</span>
                        </button>
                        <button className="hover:text-red-500 flex items-center gap-1">
                          <span>❤️</span>
                        </button>
                        <button className="hover:text-blue-500 flex items-center gap-1">
                          <span>↗️</span>
                        </button>
                        <button className="hover:text-gray-700 flex items-center gap-1">
                          <span>🔖</span>
                        </button>
                      </div>
                    </div>
                  </div>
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
