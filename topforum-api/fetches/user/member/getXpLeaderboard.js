export const getXpLeaderboard = async () => {
  try {
    const response = await fetch("/api/leaderboard/topUsersByXP", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok)
      throw new Error(`Failed to fetch: ${response.statusText}`);
    const data = await response.json();
    return { success: true, users: data.users };
  } catch (error) {
    console.error("Error fetching top users by XP:", error);
    return { success: false, error: error.message };
  }
};
