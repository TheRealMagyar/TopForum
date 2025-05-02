export const banUser = async (userId, banDuration) => {
  try {
    const response = await fetch("/api/forum/actions/ban", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId, banDuration }),
    });

    const data = await response.text();

    if (!response.ok) {
      throw new Error(data || `Hiba történt: ${response.status}`);
    }

    return { success: true, message: data || "Felhasználó sikeresen bannolva" };
  } catch (error) {
    console.error("Hiba a bannolás során:", error);
    return {
      success: false,
      message:
        error.message || "Hiba történt a szerverrel való kommunikáció során",
    };
  }
};
