export const updateUser = async (userId, action) => {
  try {
    const response = await fetch(`/api/user/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (!response.ok) throw new Error("Hiba a felhasználó frissítésekor");
    return await response.json();
  } catch (error) {
    console.error("Fetch hiba:", error.message);
    return { error: error.message };
  }
};
