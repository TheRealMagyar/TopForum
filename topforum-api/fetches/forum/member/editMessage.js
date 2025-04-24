export const editMessage = async ({
  categoryId,
  roomId,
  messageId,
  text,
  attachment,
}) => {
  try {
    const response = await fetch("/api/forum/messages/change", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId, roomId, messageId, text, attachment }),
    });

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

    return { success: true, message: data.message || "Üzenet módosítva" };
  } catch (error) {
    console.error("Error editing message:", error);
    return { success: false, error: error.message || "Hálózati hiba" };
  }
};
