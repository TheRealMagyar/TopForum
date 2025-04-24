export const createModVote = async (voteData) => {
  try {
    const response = await fetch("/api/system/createVote", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(voteData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to create vote");
    }

    return data;
  } catch (error) {
    console.error("Error:", error.message);
    return { error: error.message };
  }
};
