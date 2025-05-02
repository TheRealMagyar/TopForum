const settings = require("../../../../settings.js");

async function sendForumMessage(
  clientID, //csak botnak
  apiKey, // csak botnak
  categoryId,
  roomId,
  text,
  attachment
) {
  const url = `${settings.apiUrl}/forum/messages/create`; // Replace with your API URL
  const body = {
    clientID,
    apiKey,
    categoryId,
    roomId,
    text,
    attachment, // Optional, include only if needed
  };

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
      // Optionally, retry after the specified time
      setTimeout(() => {
        console.log("Retrying...");
        sendForumMessage(
          clientID,
          apiKey,
          categoryId,
          roomId,
          text,
          attachment
        );
      }, retryAfter * 1000);
      return;
    } //rate limit

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Error: ${response.status} - ${error}`);
    }

    const result = await response.text();
    console.log("Success:", result); // "Message created successfully"
  } catch (error) {
    console.error("Failed to send message:", error.message);
  }
}

module.exports = { sendForumMessage };
