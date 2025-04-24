export const renameForumRoomById = async (roomId, newRoomName) => {
  try {
    const response = await fetch(`/api/forum/rooms/change/${roomId}/name`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newRoomName }),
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
