export const createForumRoom = async (categoryId, roomName, roomTypes) => {
  try {
    const response = await fetch("/api/forum/rooms/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ categoryId, roomName, roomTypes }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Ismeretlen hiba történt");
    }

    console.log("Siker:", data.message);
    return data.message; // Visszaadja a sikeres üzenetet
  } catch (error) {
    console.error("Hiba a szoba létrehozásakor:", error.message);
    return error.message; // Hibaüzenet visszaadása
  }
};
