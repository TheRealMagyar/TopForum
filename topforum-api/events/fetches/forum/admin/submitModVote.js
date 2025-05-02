export const submitModVote = async (voteId, userId, voteType) => {
  try {
    const response = await fetch(`/api/system/submitVote/${voteId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId, voteType }), // voteType lehet "yes" vagy "no"
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Hiba történt a szavazás során.");
    }

    return data; // Visszatér a frissített szavazás adataival
  } catch (error) {
    console.error("Hiba a szavazás beküldésekor:", error);
    return { error: error.message };
  }
};
