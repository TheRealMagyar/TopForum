export const getUserBanStatus = async (userId) => {
  try {
    if (!userId) {
      throw new Error("Missing userId parameter");
    }

    const response = await fetch(
      `/api/user/getUserBanStatus?userId=${userId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Hiba a felhasználó lekérésekor");
    }

    return data; // { userName, banEnds, _id }
  } catch (error) {
    console.error("Fetch error:", error);
    return { error: error.message };
  }
};
