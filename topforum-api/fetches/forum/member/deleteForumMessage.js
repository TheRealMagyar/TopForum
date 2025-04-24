export const deleteForumMessage = async (categoryId, roomId, messageId) => {
  try {
    const res = await fetch(`/api/forum/actions/delete-message`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        categoryId,
        roomId,
        messageId,
      }),
    });

    // Check if response is OK first
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    // Try to parse as JSON, fall back to text if it fails
    const contentType = res.headers.get("content-type");
    let data;
    if (contentType && contentType.includes("application/json")) {
      data = await res.json();
    } else {
      data = await res.text(); // Handle plain text response
    }

    return {
      ok: res.ok,
      status: res.status,
      data: data,
    };
  } catch (error) {
    console.error("Error deleting message:", error);
    throw error;
  }
};
