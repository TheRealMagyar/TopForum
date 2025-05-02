const settings = require("../../../../settings.js");

const getForumMessages = async (clientID, apiKey, categoryId, roomId) => {
  try {
    // Build query parameters
    const queryParams = new URLSearchParams({
      categoryId,
      roomId,
    });

    // Add clientID and apiKey to query parameters if provided
    if (clientID && apiKey) {
      queryParams.append("clientID", clientID);
      queryParams.append("apiKey", apiKey);
    }

    const response = await fetch(
      `${settings.apiUrl}/forum/messages/get?${queryParams.toString()}`,
      { method: "GET" }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Error fetching messages: ${error}`);
    }

    return await response.json();
  } catch (error) {
    console.error(error.message);
    return [];
  }
};

module.exports = { getForumMessages };
