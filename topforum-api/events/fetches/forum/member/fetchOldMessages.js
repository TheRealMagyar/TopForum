export const fetchOldMessages = async (categoryId, roomId, lastMessageDate) => {
  try {
    const url = new URL(
      "/api/forum/messages/getscroll",
      window.location.origin
    );
    url.searchParams.append("categoryId", categoryId);
    url.searchParams.append("roomId", roomId);
    if (lastMessageDate) {
      url.searchParams.append("lastMessageDate", lastMessageDate);
    }

    const res = await fetch(url.toString(), {
      method: "GET",
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch old messages: ${res.statusText}`);
    }

    return await res.json();
  } catch (error) {
    console.error("Error fetching old messages:", error);
    return [];
  }
};
