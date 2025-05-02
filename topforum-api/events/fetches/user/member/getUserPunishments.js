export const getUserPunishments = async (userId) => {
  try {
    const response = await fetch(
      `/api/forum/actions/getPunishments?userId=${userId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // Include cookies for authentication
      }
    );

    if (!response.ok) {
      switch (response.status) {
        case 401:
          throw new Error("Bejelentkezés szükséges");
        case 403:
          throw new Error("Nincs jogosultságod a művelethez");
        case 404:
          throw new Error("Felhasználó nem található");
        case 400:
          throw new Error("Hibás kérés");
        default:
          throw new Error("Szerver hiba történt");
      }
    }

    const punishments = await response.json();
    return punishments;
  } catch (error) {
    console.error("Hiba a büntetések lekérésekor:", error);
    throw error; // Re-throw to handle in the calling code if needed
  }
};
