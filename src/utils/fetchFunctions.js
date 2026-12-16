/*===============================================
 * FORUMHOZ TARTOZÓ ESEMÉNYEK
 ===============================================*/
export const deleteForumRoomById = async (roomId) => {
  try {
    const response = await fetch(`/api/forum/rooms/delete/${roomId}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Ismeretlen hiba történt");
    }

    console.log("Siker:", data.message);
  } catch (error) {
    console.error("Hiba a szoba törlésekor:", error.message);
  }
};
export const renameForumRoomById = async (roomId, newRoomName) => {
  try {
    const response = await fetch(`/api/forum/rooms/change/${roomId}/name`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newRoomName }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Ismeretlen hiba történt");
    }

    console.log("Siker:", data.message);
  } catch (error) {
    console.error("Hiba a szoba módosításakor:", error.message);
  }
};
export const createForumRoom = async (categoryId, roomName, roomTypes) => {
  try {
    const response = await fetch("/api/forum/rooms/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ categoryId, roomName, roomTypes }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Ismeretlen hiba történt");
    }

    console.log("Siker:", data.message);
    return data.message; // Visszaadja a sikeres üzenetet
  } catch (error) {
    console.error("Hiba a szoba létrehozásakor:", error.message);
    return error.message; // Hibaüzenet visszaadása
  }
};
export const getCategoriesAndRooms = async () => {
  try {
    const response = await fetch("/api/forum/categories/get", {
      method: "GET",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Ismeretlen hiba történt");
    }

    console.log("Kategóriák:", data);
    return data; // Visszaadja a kategóriák listáját szobákkal
  } catch (error) {
    console.error("Hiba a szobák lekérésekor:", error.message);
    return null;
  }
};
export const sendForumMessage = async (
  categoryId,
  roomId,
  text,
  attachment
) => {
  const response = await fetch("/api/forum/messages/create", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      categoryId,
      roomId,
      text,
      attachment,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || "Az üzenet küldése nem sikerült");
  }
  return response.text();
};
// A funkció, ami lekéri az üzeneteket
export const getForumMessages = async (categoryId, roomId) => {
  try {
    const response = await fetch(
      `/api/forum/messages/get?categoryId=${categoryId}&roomId=${roomId}`,
      { method: "GET" }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Error fetching messages: ${error}`);
    }

    return await response.json();
  } catch (error) {
    console.error(error.message);
    return [];
  }
};
// src/utils/fetchFunctions.js
export const fetchSearchMessages = async (categoryId, roomId, query) => {
  console.log("fetchSearchMessages params:", { categoryId, roomId, query });

  if (!categoryId || !roomId || !query) {
    throw new Error("Missing categoryId, roomId, or query");
  }

  const params = new URLSearchParams({
    categoryId,
    roomId,
    query,
  });

  try {
    const response = await fetch(`/api/forum/messages/search?${params}`);
    if (!response.ok) {
      const errorText = await response.text();
      console.error("fetchSearchMessages error response:", errorText);
      throw new Error(
        `Failed to search messages: ${response.status} - ${errorText}`
      );
    }

    const messages = await response.json();
    console.log("fetchSearchMessages response:", messages);
    return messages;
  } catch (error) {
    console.error("fetchSearchMessages error:", error);
    throw error;
  }
};

export const fetchOldMessages = async (categoryId, roomId, lastMessageDate) => {
  console.log("fetchOldMessages params:", {
    categoryId,
    roomId,
    lastMessageDate,
  });

  if (!categoryId || !roomId) {
    throw new Error("Missing categoryId or roomId");
  }

  const params = new URLSearchParams();
  params.append("categoryId", categoryId);
  params.append("roomId", roomId);
  if (lastMessageDate) {
    params.append("lastMessageDate", lastMessageDate);
  }

  try {
    const response = await fetch(`/api/forum/messages/getscroll?${params}`);
    if (!response.ok) {
      const errorText = await response.text();
      console.error("fetchOldMessages error response:", errorText);
      throw new Error(
        `Failed to fetch messages: ${response.status} - ${errorText}`
      );
    }

    const messages = await response.json();
    console.log("fetchOldMessages response:", messages);
    return messages;
  } catch (error) {
    console.error("fetchOldMessages error:", error);
    throw error;
  }
};
// Moderátor vote létrehozása
//structure example:
/*
const voteData = {
      creatorId: "user123",
      type: "election",
      yes: ["user456"],
      no: ["user789"],
      startingDate: new Date().toISOString(),
      endingDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 nappal később
      param1: "user999",
      param2: "valami ok"
    };
 */
export const createModVote = async (voteData) => {
  try {
    const response = await fetch("/api/system/createVote", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(voteData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to create vote");
    }

    return data;
  } catch (error) {
    console.error("Error:", error.message);
    return { error: error.message };
  }
};
// Moderátor votes lekérése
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
// Submit moderátor vote
export const submitModVote = async (voteId, userId, voteType) => {
  try {
    const response = await fetch(`/api/system/submitVote/${voteId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId, voteType }), // voteType lehet "yes" vagy "no"
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Hiba történt a szavazás során.");
    }

    return data; // Visszatér a frissített szavazás adataival
  } catch (error) {
    console.error("Hiba a szavazás beküldésekor:", error);
    return { error: error.message };
  }
};
// delete message (mod)
export const deleteForumMessage = async (categoryId, roomId, messageId) => {
  try {
    const res = await fetch(`/api/forum/actions/delete-message`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        categoryId,
        roomId,
        messageId,
      }),
    });

    // Check if response is OK first
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    // Try to parse as JSON, fall back to text if it fails
    const contentType = res.headers.get("content-type");
    let data;
    if (contentType && contentType.includes("application/json")) {
      data = await res.json();
    } else {
      data = await res.text(); // Handle plain text response
    }

    return {
      ok: res.ok,
      status: res.status,
      data: data,
    };
  } catch (error) {
    console.error("Error deleting message:", error);
    throw error;
  }
};
// mute user (mod only)
export const muteForumUser = async (userId, muteDuration) => {
  try {
    const res = await fetch(`/api/forum/actions/mute`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId,
        muteDuration,
      }),
    });

    // Get the response text first
    const text = await res.text();

    // Try to parse as JSON, fall back to text if it fails
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = text; // Use plain text if JSON parsing fails
    }

    if (!res.ok) {
      throw new Error(
        data.message || data || `HTTP error! status: ${res.status}`
      );
    }

    return {
      ok: res.ok,
      status: res.status,
      data: data, // Will contain "Felhasználó sikeresen némítva" or parsed JSON
    };
  } catch (error) {
    console.error("Error muting user:", error);
    throw error;
  }
};
// Get user punishments
export const getUserPunishments = async (userId) => {
  try {
    const response = await fetch(
      `/api/forum/actions/getPunishments?userId=${userId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // Include cookies for authentication
      }
    );

    if (!response.ok) {
      switch (response.status) {
        case 401:
          throw new Error("Bejelentkezés szükséges");
        case 403:
          throw new Error("Nincs jogosultságod a művelethez");
        case 404:
          throw new Error("Felhasználó nem található");
        case 400:
          throw new Error("Hibás kérés");
        default:
          throw new Error("Szerver hiba történt");
      }
    }

    const punishments = await response.json();
    return punishments;
  } catch (error) {
    console.error("Hiba a büntetések lekérésekor:", error);
    throw error; // Re-throw to handle in the calling code if needed
  }
};
export const banUser = async (userId, banDuration) => {
  try {
    const response = await fetch("/api/forum/actions/ban", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId, banDuration }),
    });

    const data = await response.text();

    if (!response.ok) {
      throw new Error(data || `Hiba történt: ${response.status}`);
    }

    return { success: true, message: data || "Felhasználó sikeresen bannolva" };
  } catch (error) {
    console.error("Hiba a bannolás során:", error);
    return {
      success: false,
      message:
        error.message || "Hiba történt a szerverrel való kommunikáció során",
    };
  }
};
export const getNonImmutableRooms = async () => {
  const response = await fetch("/api/forum/categories/getNonImmutableRooms"); // Az API útvonala
  return await response.json();
};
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
}; //count szamot ad vissza
export const changeForumRoomTimeoutbyId = async (roomId, newTimeout) => {
  try {
    const response = await fetch(`/api/forum/rooms/change/${roomId}/timeout`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newTimeout }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Ismeretlen hiba történt");
    }

    console.log("Siker:", data.message);
  } catch (error) {
    console.error("Hiba a szoba módosításakor:", error.message);
  }
};
// utils/editMessage.js vagy hasonló fájlban
export const editMessage = async ({
  categoryId,
  roomId,
  messageId,
  text,
  attachment,
}) => {
  try {
    const response = await fetch("/api/forum/messages/change", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId, roomId, messageId, text, attachment }),
    });

    let data;
    const contentType = response.headers.get("content-type");

    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      data = { message: await response.text() };
    }

    if (!response.ok) {
      console.error(
        "API error:",
        data.error || data.message || response.statusText
      );
      return {
        success: false,
        error: data.error || data.message || `Hiba: ${response.status}`,
      };
    }

    return { success: true, message: data.message || "Üzenet módosítva" };
  } catch (error) {
    console.error("Error editing message:", error);
    return { success: false, error: error.message || "Hálózati hiba" };
  }
};
/*===============================================
 * POLLHOZ TARTOZÓ ESEMÉNYEK
 ===============================================*/

/*===============================================
 * AUTHHOZ TARTOZÓ ESEMÉNYEK
 ===============================================*/
//refresh session
export const refreshSession = async (update, session) => {
  try {
    const res = await fetch("/api/auth/refresh");
    const data = await res.json();

    if (data.user) {
      // Frissített session beállítása NextAuth számára
      update({
        user: {
          ...session?.user,
          ...data.user, // Új adatok átvétele
        },
      });
    }
  } catch (error) {
    console.error("Session refresh error:", error);
  }
};

/*===============================================
 * USERHEZ TARTOZÓ ESEMÉNYEK
 ===============================================*/
export const getUserBanStatus = async (userId) => {
  try {
    if (!userId) {
      throw new Error("Missing userId parameter");
    }

    const response = await fetch(
      `/api/user/getUserBanStatus?userId=${userId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Hiba a felhasználó lekérésekor");
    }

    return data; // { userName, banEnds, _id }
  } catch (error) {
    console.error("Fetch error:", error);
    return { error: error.message };
  }
};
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
export const getUserPoints = async (userId) => {
  try {
    const response = await fetch("/api/leaderboard/points/get", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: userId,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`
      );
    }

    const data = await response.json();
    return {
      success: true,
      user: data.user, // { id: "...", points: ... }
      message: data.message,
    };
  } catch (error) {
    console.error("Error fetching user points:", error);
    return {
      success: false,
      error: error.message || "Failed to fetch user points",
    };
  }
};
export const getPointLeaderboard = async () => {
  try {
    const response = await fetch("/api/leaderboard/topUsersByPoints", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`
      );
    }

    const data = await response.json();
    return {
      success: true,
      users: data.users,
      message: data.message,
    };
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    return {
      success: false,
      error: error.message || "Failed to fetch leaderboard",
    };
  }
};
// utils/fetchFunctions.js
export async function getUserInfo(userId) {
  try {
    if (!userId || !/^[0-9a-fA-F]{24}$/.test(userId)) {
      throw new Error("Érvénytelen vagy hiányzó userId");
    }

    const response = await fetch(`/api/user/getUserInfo`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId }), // Csak userId-t küldünk, a session kezeli az autentikációt
    });

    // Ellenőrizzük, hogy a válasz sikeres-e
    if (!response.ok) {
      // Tartalom típus és válasz ellenőrzése
      const contentType = response.headers.get("content-type");
      let errorData = null;

      if (contentType && contentType.includes("application/json")) {
        try {
          errorData = await response.json();
        } catch (jsonError) {
          console.error(
            "Nem sikerült az error válasz JSON-ként parsolása:",
            jsonError
          );
        }
      }

      // Részletes naplózás hibakereséshez
      console.error("getUserInfo sikertelen:", {
        status: response.status,
        statusText: response.statusText,
        contentType,
        errorData,
      });

      throw new Error(
        errorData?.error ||
          `Felhasználói adatok lekérése sikertelen: ${response.status} ${response.statusText}`
      );
    }

    // Sikeres válasz parsolása
    const data = await response.json();
    if (!data) {
      throw new Error("A szerver nem küldött adatokat");
    }

    return {
      userName: data.userName,
      image: data.image,
      banner: data.banner,
      role: data.role,
    };
  } catch (error) {
    console.error("Hiba a felhasználói adatok lekérésekor:", error);
    throw error; // A hívó kód kezeli a hibát
  }
}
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
    let message = "A bio mentése nem sikerült.";
    try {
      const body = await res.json();
      if (body?.error) message = body.error;
    } catch {
      /* a válasz nem JSON */
    }
    throw new Error(message);
  }
  const data = await res.json();
  return data; // { links, theme }
}
export const getXpLeaderboard = async () => {
  try {
    const response = await fetch("/api/leaderboard/topUsersByXP", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    if (!response.ok)
      throw new Error(`Failed to fetch: ${response.statusText}`);
    const data = await response.json();
    return { success: true, users: data.users };
  } catch (error) {
    console.error("Error fetching top users by XP:", error);
    return { success: false, error: error.message };
  }
};
export const getUserXp = async (userId) => {
  try {
    const response = await fetch("/api/leaderboard/xp/get", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: userId,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(
        errorData.message || `HTTP error! status: ${response.status}`
      );
    }

    const data = await response.json();
    return {
      success: true,
      user: data.user, // { id: "...", points: ... }
      message: data.message,
    };
  } catch (error) {
    console.error("Error fetching user points:", error);
    return {
      success: false,
      error: error.message || "Failed to fetch user points",
    };
  }
};

// EMOJIS
// Emoji-k lekérdezése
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
