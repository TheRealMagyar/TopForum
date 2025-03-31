"use client";
import { useState, useEffect } from "react";
import { getPointLeaderboard, getUserPoints } from "@/utils/fetchFunctions"; // Mindkét fetch függvény importálása
import useProtectedRoute from "@/app/components/hooks/useProtectedRoute";
import Loading from "@/app/components/loading";

// Kategóriák definiálása
const categories = [{ id: "points", label: "Legjobb pontszámú felhasználók" }];

function Leaderboard() {
  const { session, status, isLoading } = useProtectedRoute("/");
  const [selectedCategory, setSelectedCategory] = useState("points");
  const [leaderboard, setLeaderboard] = useState([]);
  const [userPoints, setUserPoints] = useState(null); // Aktuális felhasználó pontjai
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Adatok lekérése az API-ból
  useEffect(() => {
    async function loadData() {
      setLoading(true);

      // Leaderboard lekérése
      const leaderboardResult = await getPointLeaderboard();
      if (leaderboardResult.success) {
        setLeaderboard(leaderboardResult.users);
      } else {
        setError(leaderboardResult.error);
      }

      // Felhasználó pontjainak lekérése, ha van session
      if (session?.user?.id) {
        const userPointsResult = await getUserPoints(session.user.id);
        if (userPointsResult.success) {
          setUserPoints(userPointsResult.user.points);
        } else {
          setError(userPointsResult.error);
        }
      }

      setLoading(false);
    }

    if (status !== "loading") {
      // Csak akkor fut, ha a session betöltött
      loadData();
    }
  }, [session, status]);

  if (isLoading) {
    return <Loading />;
  }

  if (loading || status === "loading") {
    return (
      <div className="container mx-auto p-6">
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <p>Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      {/* Navbar */}
      <nav className="flex space-x-4 mb-6 bg-gray-800 p-3 rounded-lg text-white">
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`px-4 py-2 rounded-lg transition ${
              selectedCategory === cat.id
                ? "bg-blue-500"
                : "bg-gray-700 hover:bg-gray-600"
            }`}
            onClick={() => setSelectedCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </nav>

      {/* Felhasználó pontszámának külön megjelenítése */}
      {session && userPoints !== null && (
        <div className="mb-6 bg-gray-100 p-4 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-700">
            A te pontszámod:
          </h3>
          <p className="text-xl text-blue-600">{userPoints} pont</p>
        </div>
      )}

      {/* Leaderboard */}
      <div className="bg-white p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-semibold mb-4 text-gray-700 capitalize">
          {categories.find((c) => c.id === selectedCategory)?.label}
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300 rounded-lg shadow-sm">
            <thead>
              <tr className="bg-gray-200 text-gray-700">
                <th className="px-4 py-3 border-b">Rank</th>
                <th className="px-4 py-3 border-b">Név</th>
                <th className="px-4 py-3 border-b">Pontszám</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard
                .sort((a, b) => b.points - a.points)
                .slice(0, 50)
                .map((user, index) => (
                  <tr
                    key={user.name}
                    className={`text-center ${
                      index === 0
                        ? "bg-yellow-200 font-bold"
                        : "bg-white hover:bg-gray-100"
                    }`}
                  >
                    <td className="px-4 py-3 border-b">{index + 1}</td>
                    <td className="px-4 py-3 border-b">{user.name}</td>
                    <td className="px-4 py-3 border-b">{user.points}</td>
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
