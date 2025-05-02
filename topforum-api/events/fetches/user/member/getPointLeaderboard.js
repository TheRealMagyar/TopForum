const settings = require("../../../../settings.js");

async function getPointLeaderboard(clientID, apiKey, limit = 50) {
  const url = `${settings.apiUrl}/leaderboard/topUsersByPoints`; // Marad az eredeti URL
  const body = clientID && apiKey ? { clientID, apiKey, limit } : { limit };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      credentials: clientID && apiKey ? "omit" : "include", // Bot autentikációhoz nincs süti
    });

    if (response.status === 429) {
      const retryAfter =
        parseInt(response.headers.get("Retry-After") || 1) * 1000; // Másodperc -> milliszekundum
      console.warn(
        `Rate limit exceeded. Retrying after ${retryAfter / 1000} seconds.`
      );
      await new Promise((resolve) => setTimeout(resolve, retryAfter));
      return getPointLeaderboard(clientID, apiKey, limit); // Rekurzív retry
    }

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`HTTP Error: ${response.status} - ${error}`);
    }

    const result = await response.json();
    console.log("Success:", result.message);
    return result; // { message: "Top users retrieved successfully", users: [...] }
  } catch (error) {
    console.error("Failed to fetch leaderboard:", error.message);
    throw error; // Hiba továbbdobása
  }
}

module.exports = { getPointLeaderboard };
