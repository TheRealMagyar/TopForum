const settings = require("../../../../settings.js");

const getUserXp = async (userId) => {
  try {
    const response = await fetch("/api/leaderboard/xp/get", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: userId,
      }),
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
      user: data.user, // { id: "...", points: ... }
      message: data.message,
    };
  } catch (error) {
    console.error("Error fetching user points:", error);
    return {
      success: false,
      error: error.message || "Failed to fetch user points",
    };
  }
};

module.exports = { getUserXp };
