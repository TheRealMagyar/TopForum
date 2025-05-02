// fetches/leaderboard/getUserPoints.js
const settings = require("../../../../settings.js");

async function getUserPoints(clientID, apiKey, userId) {
  const url = `${settings.apiUrl}/api/leaderboard/points/get`;

  const body = { userId };

  // Csak akkor adjuk hozzá a clientID és apiKey értékeket, ha meg vannak adva (bot mód)
  if (clientID && apiKey) {
    body.clientID = clientID;
    body.apiKey = apiKey;
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (response.status === 429) {
      const retryAfter = response.headers.get("Retry-After") || 1; // Default to 1 second
      console.warn(`Rate limit exceeded. Retry after ${retryAfter} seconds.`);
      // Retry after the specified time
      setTimeout(() => {
        console.log("Retrying...");
        getUserPoints(clientID, apiKey, userId);
      }, retryAfter * 1000);
      return {
        success: false,
        error: "Rate limit exceeded, retrying...",
      };
    }

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`
      );
    }

    const data = await response.json();
    console.log("Success:", data);
    return {
      success: true,
      user: data.user, // { id: "...", points: ... }
      message: data.message,
    };
  } catch (error) {
    console.error("Error fetching user points:", error.message);
    return {
      success: false,
      error: error.message || "Failed to fetch user points",
    };
  }
}

module.exports = { getUserPoints };
