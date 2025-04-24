"use client";
import { useState, useEffect } from "react";
import {
  getPointLeaderboard,
  getUserPoints,
  getXpLeaderboard,
  getUserXp,
} from "@/utils/fetchFunctions";
import useProtectedRoute from "@/app/components/hooks/useProtectedRoute";
import Loading from "@/app/components/loading";

// Kategóriák definiálása
const categories = [
  { id: "points", label: "Legjobb pontszámú felhasználók" },
  { id: "xps", label: "Legjobb XP felhasználók" },
];

function Leaderboard() {
  const { session, status, isLoading } = useProtectedRoute("/");
  const [selectedCategory, setSelectedCategory] = useState("points");
  const [leaderboard, setLeaderboard] = useState([]);
  const [userScore, setUserScore] = useState(null); // Pontszám vagy XP
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Adatok lekérése az API-ból
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError(null);

      console.log("Loading data for category:", selectedCategory);

      // Ranglista lekérése
      const leaderboardResult =
        selectedCategory === "points"
          ? await getPointLeaderboard()
          : await getXpLeaderboard();

      console.log("Leaderboard result:", leaderboardResult);

      if (leaderboardResult.success) {
        setLeaderboard(leaderboardResult.users);
      } else {
        setError(leaderboardResult.error);
      }

      // Felhasználó pontszám/XP lekérése
      if (session?.user?.id) {
        console.log("Fetching user data for ID:", session.user.id);
        const userResult =
          selectedCategory === "points"
            ? await getUserPoints(session.user.id)
            : await getUserXp(session.user.id);

        console.log("User result:", userResult);

        if (userResult.success) {
          const score =
            selectedCategory === "points"
              ? userResult.user.points
              : userResult.user.xp;
          console.log("User score:", score);
          setUserScore(score);
        } else {
          setError(userResult.error);
        }
      } else {
        console.log("No user ID available for fetching user score");
      }

      setLoading(false);
    }

    if (status !== "loading") {
      loadData();
    }
  }, [session, status, selectedCategory]);

  if (isLoading) {
    return <Loading />;
  }

  if (loading || status === "loading") {
    return (
      <div className="container mx-auto px-4 py-6">
        <p className="text-sm sm:text-base text-white">Betöltés...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-6">
        <p className="text-sm sm:text-base text-red-500">Hiba: {error}</p>
      </div>
    );
  }

  console.log("Rendering leaderboard with data:", leaderboard);

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Navbar */}
      <nav className="flex flex-wrap gap-2 mb-4 bg-gray-800 p-3 rounded-lg">
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`px-3 py-2 rounded-lg text-white text-sm sm:text-base transition ${
              selectedCategory === cat.id
                ? "bg-blue-500"
                : "bg-gray-700 hover:bg-gray-600"
            }`}
            onClick={() => setSelectedCategory(cat.id)}
            aria-label={`Kategória váltása: ${cat.label}`}
          >
            {cat.label}
          </button>
        ))}
      </nav>

      {/* Felhasználó pontszámának vagy XP-jének külön megjelenítése */}
      {session && userScore !== null && (
        <div className="mb-4 bg-gray-800 p-4 rounded-lg">
          <h3 className="text-base sm:text-lg font-semibold text-white">
            A te {selectedCategory === "points" ? "pontszámod" : "XP-d"}:
          </h3>
          <p className="text-lg sm:text-xl text-red-600">
            {userScore} {selectedCategory === "points" ? "pont" : "XP"}
          </p>
        </div>
      )}

      {/* Leaderboard */}
      <div className="bg-gray-800 p-4 rounded-lg shadow-lg">
        <h2 className="text-lg sm:text-2xl font-semibold mb-3 text-white capitalize">
          {categories.find((c) => c.id === selectedCategory)?.label}
        </h2>

        <div className="overflow-x-auto">
          <table
            className="w-full border-collapse rounded-lg shadow-sm text-sm sm:text-base"
            aria-label="Ranglista"
          >
            <thead>
              <tr className="bg-gray-600 text-white">
                <th className="px-2 py-2 sm:px-4 sm:py-3 border-b text-left">
                  Helyezés
                </th>
                <th className="px-2 py-2 sm:px-4 sm:py-3 border-b text-left">
                  Név
                </th>
                <th className="px-2 py-2 sm:px-4 sm:py-3 border-b text-right">
                  {selectedCategory === "points" ? "Pontszám" : "XP"}
                </th>
              </tr>
            </thead>
            <tbody>
              {leaderboard
                .filter((user) =>
                  selectedCategory === "points"
                    ? user.points != null
                    : user.xp != null
                )
                .sort((a, b) =>
                  selectedCategory === "points"
                    ? b.points - a.points
                    : b.xp - a.xp
                )
                .slice(0, 50)
                .map((user, index) => (
                  <tr
                    key={user.name}
                    className={`text-center ${
                      index === 0
                        ? "bg-red-200 font-bold"
                        : index === 1
                        ? "bg-red-100 font-bold"
                        : index === 2
                        ? "bg-red-50 font-bold"
                        : "bg-white hover:bg-gray-100"
                    }`}
                  >
                    <td className="px-2 py-2 sm:px-4 sm:py-3 border-b text-left">
                      {index === 0
                        ? "🥇"
                        : index === 1
                        ? "🥈"
                        : index === 2
                        ? "🥉"
                        : index + 1}
                    </td>
                    <td className="px-2 py-2 sm:px-4 sm:py-3 border-b text-left">
                      {user.name}
                    </td>
                    <td className="px-2 py-2 sm:px-4 sm:py-3 border-b text-right">
                      {selectedCategory === "points" ? user.points : user.xp}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Leaderboard;
