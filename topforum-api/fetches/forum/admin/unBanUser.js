const unbanUser = async (userId) => {
  try {
    const response = await fetch("/api/forum/actions/unban", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    if (!response.ok) throw new Error("Hiba a ban feloldásakor");
    setMessage("Ban sikeresen feloldva");
    fetchUsers(); // Frissítjük a listát
  } catch (error) {
    setMessage(error.message);
  }
};
