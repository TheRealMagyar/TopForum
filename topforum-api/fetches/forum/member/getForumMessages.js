export const getForumMessages = async (categoryId, roomId) => {
  try {
    const response = await fetch(
      `/api/forum/messages/get?categoryId=${categoryId}&roomId=${roomId}`,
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
