export async function getUserInfo(userId) {
  try {
    const response = await fetch(`/api/user/getUserInfo?userId=${userId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Failed to fetch user info");
    }

    const data = await response.json();
    return {
      userName: data.userName,
      image: data.image,
      banner: data.banner,
      role: data.role,
    };
  } catch (error) {
    console.error("Error fetching user info:", error);
    throw error; // Hívó kód kezelheti a hibát
  }
}
