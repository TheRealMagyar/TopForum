// fetches/user/getUserInfo.js
const settings = require("../../../../settings.js");

async function getUserInfo(clientID, apiKey, userId) {
  const url = `${settings.apiUrl}/user/getUserInfo`;

  const body = {
    clientID,
    apiKey,
    userId,
  };

  try {
    const response = await fetch(url, {
      method: "POST", // Váltás POST-ra a body miatt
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
        getUserInfo(clientID, apiKey, userId);
      }, retryAfter * 1000);
      throw new Error("Rate limit exceeded, retrying...");
    }

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to fetch user info");
    }

    const data = await response.json();
    return {
      userId: data._id,
      userName: data.userName,
      image: data.image,
      banner: data.banner,
      role: data.role,
      isBot: data.isBot,
      bots: data.bots,
      bio: data.bio,
      interests: data.interests,
      banEnds: data.banEnds,
      muteEnds: data.muteEnds,
      warns: data.warns,
    };
  } catch (error) {
    console.error("Failed to fetch user info:", error.message);
    throw error; // Hívó kód kezelheti a hibát
  }
}

module.exports = { getUserInfo };
