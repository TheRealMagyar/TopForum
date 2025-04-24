export async function getEmojis() {
  const response = await fetch("/api/system/emoji", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.error || "Hiba az emojik lekérdezésekor");
  return data.emojis;
}
