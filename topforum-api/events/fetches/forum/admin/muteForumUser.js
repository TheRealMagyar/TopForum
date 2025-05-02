export const muteForumUser = async (userId, muteDuration) => {
  try {
    const res = await fetch(`/api/forum/actions/mute`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
        muteDuration,
      }),
    });

    // Get the response text first
    const text = await res.text();

    // Try to parse as JSON, fall back to text if it fails
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = text; // Use plain text if JSON parsing fails
    }

    if (!res.ok) {
      throw new Error(
        data.message || data || `HTTP error! status: ${res.status}`
      );
    }

    return {
      ok: res.ok,
      status: res.status,
      data: data, // Will contain "Felhasználó sikeresen némítva" or parsed JSON
    };
  } catch (error) {
    console.error("Error muting user:", error);
    throw error;
  }
};
