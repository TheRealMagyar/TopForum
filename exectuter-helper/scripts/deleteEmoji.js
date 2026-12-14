// scripts/emojiManager.js
const mongoose = require("../mongoose");
const connect = require("../db");
const Emoji = require("../emoji");
const { minioClient } = require("../minioClient");

async function deleteEmoji(emojiId) {
  try {
    // Database connection
    await connect();

    // Find emoji
    const emoji = await Emoji.findById(emojiId);
    if (!emoji) {
      return {
        success: false,
        message: "Emoji nem található",
      };
    }

    // Remove from MinIO
    const bucketName = "emojis";
    const objectName = emoji.url.split(`${bucketName}/`)[1];
    await minioClient.removeObject(bucketName, objectName);

    // Delete from database
    await Emoji.findByIdAndDelete(emojiId);

    return {
      success: true,
      message: "Emoji sikeresen törölve",
    };
  } catch (error) {
    console.error("Hiba történt az emoji törlése során:", error);
    return {
      success: false,
      message: "Hiba történt az emoji törlésekor: " + error.message,
    };
  }
}

module.exports = { deleteEmoji };
