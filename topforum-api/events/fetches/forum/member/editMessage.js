// fetches/forum/member/editMessage.js
const settings = require("../../../../settings.js");

async function editMessage(
  clientID,
  apiKey,
  categoryId,
  roomId,
  messageId,
  text,
  attachment
) {
  const url = `${settings.apiUrl}/forum/messages/change`;

  const body = {
    clientID,
    apiKey,
    categoryId,
    roomId,
    messageId,
    text,
    attachment, // Optional, include only if provided
  };

  try {
    const response = await fetch(url, {
      method: "PUT",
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
        editMessage(
          clientID,
          apiKey,
          categoryId,
          roomId,
          messageId,
          text,
          attachment
        );
      }, retryAfter * 1000);
      return { success: false, error: "Rate limit exceeded, retrying..." };
    }

    let data;
    const contentType = response.headers.get("content-type");

    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      data = { message: await response.text() };
    }

    if (!response.ok) {
      console.error(
        "API error:",
        data.error || data.message || response.statusText
      );
      return {
        success: false,
        error: data.error || data.message || `Hiba: ${response.status}`,
      };
    }

    console.log("Success:", data.message || "Üzenet módosítva");
    return { success: true, message: data.message || "Üzenet módosítva" };
  } catch (error) {
    console.error("Failed to edit message:", error.message);
    return { success: false, error: error.message || "Hálózati hiba" };
  }
}

module.exports = { editMessage };
