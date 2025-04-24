export const deleteForumRoomById = async (roomId) => {
  try {
    const response = await fetch(`/api/forum/rooms/delete/${roomId}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Ismeretlen hiba történt");
    }

    console.log("Siker:", data.message);
  } catch (error) {
    console.error("Hiba a szoba törlésekor:", error.message);
  }
};
