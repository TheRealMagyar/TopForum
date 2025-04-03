// scripts/logoutAllUsers.js
const axios = require("axios");

const SOCKET_HOST = process.env.SOCKET_HOST || "http://localhost";
const SOCKET_PORT = process.env.SOCKET_PORT || 3002;

async function logoutAllUsers() {
  try {
    // Axios-szal POST kérés küldése a /logout-all végpontra
    const response = await axios.post(
      `http://${SOCKET_HOST}:${SOCKET_PORT}/logout-all`
    );

    // A szerver válasza alapján visszatérési érték
    return {
      success: true,
      message:
        response.data.message ||
        "Kijelentkeztetési kérelem elküldve minden kliensnek",
      details: response.data.details,
    };
  } catch (error) {
    console.error("Hiba a kijelentkeztetési folyamat közben:", error);
    throw new Error(
      "Hiba történt a kijelentkeztetés közben: " +
        (error.response?.data?.error || error.message)
    );
  }
}

module.exports = logoutAllUsers;
