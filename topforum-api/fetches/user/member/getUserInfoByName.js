export async function getUserInfoByName(username) {
  try {
    if (!username) {
      throw new Error("Missing username parameter");
    }

    const response = await fetch(`/api/user/bio/get?username=${username}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      console.log("Failed to fetch user info");
    }

    const data = await response.json();
    return data; // { name, image, bio: { links, theme, description } }
  } catch (error) {
    console.log("Error fetching user info by name:", error);
  }
}
