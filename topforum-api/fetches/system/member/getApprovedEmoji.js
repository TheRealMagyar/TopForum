const fetchEmojis = async () => {
  try {
    const response = await fetch("/api/system/emoji?status=approved", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
    const data = await response.json();
    if (response.ok) {
      setCustomEmojis(data.emojis || []);
    } else {
      console.error("Hiba az emojik lekérdezésekor:", data.error);
    }
  } catch (error) {
    console.error("Hiba az emojik betöltésekor:", error);
  }
};
