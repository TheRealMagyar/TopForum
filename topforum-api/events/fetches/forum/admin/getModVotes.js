export const getModVotes = async (limit = 10, lastDate = null) => {
  try {
    let url = `/api/system/getVotes?limit=${limit}`;
    if (lastDate) {
      url += `&lastDate=${lastDate}`;
    }
    const response = await fetch(url);
    if (!response.ok) throw new Error("Hiba a szavazatok lekérése közben");

    return await response.json();
  } catch (error) {
    console.error("Fetch hiba:", error.message);
    return { error: error.message };
  }
};
