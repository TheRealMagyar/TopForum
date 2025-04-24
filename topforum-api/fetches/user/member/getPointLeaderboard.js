export const getPointLeaderboard = async () => {
  try {
    const response = await fetch("/api/leaderboard/topUsersByPoints", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`
      );
    }

    const data = await response.json();
    return {
      success: true,
      users: data.users,
      message: data.message,
    };
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    return {
      success: false,
      error: error.message || "Failed to fetch leaderboard",
    };
  }
};
