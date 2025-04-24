export const getActiveVotesCount = async () => {
  try {
    const response = await fetch("/api/system/getActiveVotes");

    if (!response.ok) {
      throw new Error("Hiba a válasz lekérése közben");
    }

    const data = await response.json();
    console.log("Aktív szavazások száma:", data.count);
    return data.count;
  } catch (error) {
    console.error("Hiba:", error);
    return null;
  }
};
