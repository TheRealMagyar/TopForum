export const changeForumRoomTimeoutbyId = async (roomId, newTimeout) => {
  try {
    const response = await fetch(`/api/forum/rooms/change/${roomId}/timeout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newTimeout }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Ismeretlen hiba történt");
    }

    console.log("Siker:", data.message);
  } catch (error) {
    console.error("Hiba a szoba módosításakor:", error.message);
  }
};
