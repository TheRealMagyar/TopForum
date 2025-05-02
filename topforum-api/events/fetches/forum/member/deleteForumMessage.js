// fetches/forum/member/deleteForumMessage.js
const settings = require("../../../../settings.js");

async function deleteForumMessage(
  clientID,
  apiKey,
  categoryId,
  roomId,
  messageId
) {
  const url = `${settings.apiUrl}/forum/actions/delete-message`;

  const body = {
    clientID,
    apiKey,
    categoryId,
    roomId,
    messageId,
  };

  try {
    const response = await fetch(url, {
      method: "DELETE",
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
        deleteForumMessage(clientID, apiKey, categoryId, roomId, messageId);
      }, retryAfter * 1000);
      return;
    }

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Error: ${response.status} - ${error}`);
    }

    const result = await response.text();
    console.log("Success:", result); // e.g., "Message deleted successfully"
  } catch (error) {
    console.error("Failed to delete message:", error.message);
  }
}

module.exports = { deleteForumMessage };
