import { useEffect } from "react";

export default function PopUp({ profileRef, profilePopup, setProfilePopup }) {
  // Eseményfigyelő a kattintásokhoz
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfilePopup(null);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [profilePopup]);

  // Profil konténer bezárása
  const closeProfilePopup = () => {
    setProfilePopup(null);
  };

  return (
    <div
      ref={profileRef}
      className="fixed z-50 bg-gray-800 rounded-lg shadow-lg p-4 w-80 border border-gray-700"
      style={{
        top: `${profilePopup.position.top}px`,
        left: `${profilePopup.position.left}px`,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="relative">
        <div className="h-20 bg-gray-600 rounded-t-lg">
          {profilePopup.banner && (
            <img
              src={profilePopup.banner}
              alt="Banner"
              className="w-full h-full object-cover rounded-t-lg"
            />
          )}
        </div>
        <div className="absolute top-12 left-4 w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center border-4 border-gray-800">
          {profilePopup.image ? (
            <img
              src={profilePopup.image}
              className="w-full h-full object-cover rounded-full"
              alt={profilePopup.sender}
            />
          ) : (
            <span className="text-gray-600 text-sm">
              {profilePopup.sender[0].toUpperCase()}
            </span>
          )}
        </div>
        <button
          className="absolute top-2 right-2 text-white"
          onClick={closeProfilePopup}
        >
          ✕
        </button>
      </div>
      <div className="mt-12">
        <h3 className="text-lg font-semibold text-white">
          {profilePopup.sender}
        </h3>
        <p className="text-sm text-gray-400">ID: {profilePopup.userId}</p>
        <p className="text-sm text-gray-300 mt-2">
          Rang:{" "}
          {profilePopup.role === 0
            ? "Tag"
            : profilePopup.role === 1
            ? "Moderátor"
            : "Adminisztrátor"}
        </p>
        <div className="mt-4">
          <a
            href="#"
            onClick={() => {
              const domain = "topartiforum.eu";
              const useSSL = true;
              const link = `${useSSL ? "https" : "http"}://${domain}/u/${
                profilePopup.sender
              }`;
              window.open(link, "_blank", "noopener,noreferrer");
            }}
            className="text-blue-400 hover:underline text-sm"
          >
            Profil megtekintése
          </a>
        </div>
      </div>
    </div>
  );
}
