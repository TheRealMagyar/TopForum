export const getAllUser = async () => {
  try {
    const response = await fetch("/api/user/getAll");
    if (!response.ok) throw new Error("Hiba a felhasználók lekérésekor");
    return await response.json();
  } catch (error) {
    console.error("Fetch hiba:", error.message);
    return { error: error.message };
  }
};
