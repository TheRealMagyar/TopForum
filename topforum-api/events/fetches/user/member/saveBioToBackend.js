export async function saveBioToBackend(username, links, theme) {
  const updateData = {};
  if (links) updateData.links = links;
  if (theme) updateData.theme = theme;

  const res = await fetch(`/api/user/bio`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(updateData),
  });
  if (!res.ok) {
    throw new Error("Failed to save bio");
  }
  const data = await res.json();
  return data; // { links, theme }
}
