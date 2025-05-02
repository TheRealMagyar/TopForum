export const getCategoriesAndRooms = async () => {
  try {
    const response = await fetch("/api/forum/categories/get", {
      method: "GET",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Ismeretlen hiba történt");
    }

    console.log("Kategóriák:", data);
    return data; // Visszaadja a kategóriák listáját szobákkal
  } catch (error) {
    console.error("Hiba a szobák lekérésekor:", error.message);
    return null;
  }
};
