import React, { memo } from "react";

export const MiddlePanel = memo(
  ({
    className,
    screenWidth,
    setActivePanel,
    showRightBorder,
    otherUser,
    fetchRandomUser,
  }) => {
    const Pass = async () => {
      try {
        await fetch("/api/tunder/pass", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ passedUserId: otherUser?._id }),
        });
        fetchRandomUser();
      } catch (error) {
        console.error("Error passing user:", error);
      }
    };

    // Function to generate a consistent color based on user name
    const getConsistentColor = (name) => {
      if (!name) return "rgb(100, 150, 120)"; // Fallback color if no name

      // Simple hash function based on name
      let hash = 0;
      for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
      }

      // Generate RGB values in 50-205 range
      const r = ((hash >> 16) & 155) + 50;
      const g = ((hash >> 8) & 155) + 50;
      const b = (hash & 155) + 50;
      return `rgb(${r}, ${g}, ${b})`;
    };

    const bannerColor = getConsistentColor(otherUser.name);

    return (
      <div
        className={`${className} bgdef2 ${
          showRightBorder ? "border-r border-gray-300" : ""
        } flex flex-col relative overflow-hidden`}
      >
        {/* Banner image or random color */}
        {/* Banner image or consistent color */}
        <div
          className="absolute top-0 left-0 w-full h-1/2"
          style={{
            backgroundColor: !otherUser.banner ? bannerColor : undefined,
            maskImage:
              "linear-gradient(to bottom, black 0%, black 50%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, black 0%, black 50%, transparent 100%)",
          }}
        >
          {otherUser.banner && (
            <img
              src={otherUser.banner}
              alt="User banner"
              className="w-full h-full object-cover"
              style={{
                maskImage:
                  "linear-gradient(to bottom, black 0%, black 50%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, black 0%, black 50%, transparent 100%)",
              }}
            />
          )}
        </div>

        {/* Content wrapper */}
        <div className="relative z-10 flex flex-col h-full">
          {screenWidth < 724 && (
            <button
              onClick={() => setActivePanel("profile")}
              className="absolute top-2 left-2 text-black"
            >
              ✏️
            </button>
          )}
          {screenWidth < 1255 && (
            <button
              onClick={() => setActivePanel("chats")}
              className="absolute top-2 right-2 text-black"
            >
              💬
            </button>
          )}
          <div className="flex p-4 space-x-2 items-center mb-8">
            <div className="w-24 h-24 bg-gray-300 border-4 border-gray-500 rounded-full flex items-center justify-center">
              {otherUser.image ? (
                <img
                  src={otherUser.image}
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                <span className="text-gray-600 text-sm">
                  {otherUser.name[0].toUpperCase()}
                </span>
              )}
            </div>
            <h4 className="text-2xl font-semibold text-white">
              {otherUser.name}
            </h4>
          </div>
          <div className="p-4 w-full h-full">
            <ul className="flex flex-wrap gap-2">
              {(otherUser.interests || []).map((interest, index) => (
                <div key={index} className="flex items-center">
                  <span className="px-4 py-2 bg-gray-200 rounded-full text-black flex items-center">
                    {interest}
                  </span>
                </div>
              ))}
            </ul>
          </div>
          <div className="absolute flex w-full bottom-0 left-0 justify-between">
            <button
              onClick={fetchRandomUser}
              className="flex justify-center items-center gap-2 px-6 py-8 bg-red-500 w-1/2 text-white hover:bg-red-600"
            >
              <img className="w-10 h-10" src="/pepecry.png" />
              Pass
            </button>
            {/* a rendszerben a smash és pass fel van cserélve */}
            <button
              onClick={() => {
                Pass();
              }}
              className="flex justify-center items-center gap-2 px-6 py-8 bg-green-500 w-1/2 text-white hover:bg-green-600"
            >
              <img className="w-10 h-10" src="/pepepog.png" />
              Smash
            </button>
            {/* a rendszerben a smash és pass fel van cserélve */}
          </div>
        </div>
      </div>
    );
  }
);
