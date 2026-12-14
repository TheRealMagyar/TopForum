const express = require("express");
const mongoose = require("mongoose");
const connect = require("./exectuter-helper/db.js");
const Votes = require("./exectuter-helper/votes.js");
const tunderRoom = require("./exectuter-helper/tunderRoom.js");
const user = require("./exectuter-helper/user.js");
const deleteForum = require("./exectuter-helper/scripts/deleteForum.js");
const startForum = require("./exectuter-helper/scripts/startForum.js");
const banUser = require("./exectuter-helper/scripts/banUser.js");
const createChannel = require("./exectuter-helper/scripts/createChannel.js");
const deleteChannel = require("./exectuter-helper/scripts/deleteRoom.js");
const updateInviteCode = require("./exectuter-helper/scripts/updateInviteCode.js");
const System = require("./exectuter-helper/system.js");
const { putEmoji } = require("./exectuter-helper/scripts/putEmoji.js");
const { deleteEmoji } = require("./exectuter-helper/scripts/deleteEmoji.js");
const axios = require("axios");

const app = express();
const PORT = process.env.EXECUTER_PORT || 3003;

const solutions = ["NEM", "IGEN", "ERŐLTETETT IGEN", "ERŐLTETETT NEM"];

async function checkVotes() {
  try {
    const now = new Date();
    const activeVotes = await Votes.find({ isActive: true });
    const votes_needed = 5; // Szükséges "igen" szavazatok száma

    for (const vote of activeVotes) {
      let solution =
        vote.yes.length > vote.no.length
          ? "IGEN"
          : vote.yes.length < vote.no.length
          ? "NEM"
          : "ERŐLTETETT NEM";

      let shouldResolve = false;

      // Ha elérte a szükséges "igen" szavazatokat, azonnal megoldjuk
      if (vote.yes.length >= votes_needed) {
        solution = "IGEN";
        shouldResolve = true;
      }
      // Ha lejárt az idő, és nem érte el az "igen" küszöböt, akkor is megoldjuk
      else if (vote.endingDate < now) {
        shouldResolve = true;
      }

      if (shouldResolve) {
        switch (vote.type) {
          case "addEmoji":
            const emojiName = vote.param1;
            if (solution === "IGEN") {
              await putEmoji({ name: emojiName, newStatus: "approved" });
              console.log(`Emoji jóváhagyva: name=${emojiName}`);
            } else {
              await putEmoji({ name: emojiName, newStatus: "rejected" });
              console.log(`Emoji elutasítva: name=${emojiName}`);
            }
            break;

          case "deleteForum":
            if (solution === "IGEN") {
              console.log(`Fórum törlése: ${vote.param1}`);
              await deleteForum();
              await startForum();
            }
            break;

          case "banUser":
            if (solution === "IGEN") {
              console.log(`Felhasználó kitiltása: ${vote.param3}`);
              await banUser(vote.param3, "permanent");
            }
            break;

          case "newChannel":
            if (solution === "IGEN") {
              const categoryId = vote.param5;
              const roomType = vote.param3;
              const writeLevel = vote.param4;
              await createChannel(categoryId, roomType, writeLevel);
              console.log(
                `Új csatorna létrehozása: kategória=${categoryId}, típus=${roomType}, írási szint=${writeLevel}`
              );
            }
            break;

          case "deleteChannel":
            if (solution === "IGEN") {
              const channelId = vote.param3;
              console.log(`Csatorna törlése: ${channelId}`);
              await deleteChannel(channelId);
            }
            break;

          case "createNewInviteCode":
            if (solution === "IGEN") {
              const newInviteCode = vote.param3;
              console.log(`Meghívókód megváltoztatása: ${newInviteCode}`);
              await updateInviteCode(newInviteCode);
            }
            break;

          case "deleteEmoji":
            if (solution === "IGEN") {
              const emojiId = vote.param3;
              await deleteEmoji(emojiId);
              console.log(`Emoji törölve: ID=${emojiId}`);
            }
            break;

          default:
            console.log(`Ismeretlen szavazás típus: ${vote.type}`);
            break;
        }

        // Szavazás lezárása
        await Votes.findByIdAndUpdate(vote._id, {
          $set: { solution, isActive: false },
        });
        console.log(`Szavazás frissítve: ${vote._id}, eredmény: ${solution}`);
      }
    }
  } catch (error) {
    console.error("Hiba a szavazások ellenőrzésekor:", error);
  }
}

async function checkTunderRoom() {
  try {
    const expiredRooms = await tunderRoom.find({
      expires: { $lt: Date.now() },
    });
    if (expiredRooms.length === 0) return;

    for (const room of expiredRooms) {
      const [userId1, userId2] = room.users;

      const user1 = await user.findById(userId1);
      const user2 = await user.findById(userId2);

      const dropId = (list, id) =>
        (list || []).filter((item) => item.toString() !== id.toString());
      if (user1?.tunder && user2) {
        user1.tunder.passes = dropId(user1.tunder.passes, userId2);
        user1.tunder.passedBy = dropId(user1.tunder.passedBy, userId2);
      }
      if (user2?.tunder && user1) {
        user2.tunder.passes = dropId(user2.tunder.passes, userId1);
        user2.tunder.passedBy = dropId(user2.tunder.passedBy, userId1);
      }
      if (user1 || user2) {
        await Promise.all(
          [user1, user2].filter(Boolean).map((entry) => entry.save())
        );
      }
    }

    const result = await tunderRoom.deleteMany({
      expires: { $lt: Date.now() },
    });
    console.log(`${result.deletedCount} lejárt szoba törölve.`);
  } catch (error) {
    console.error("Hiba a szoba ellenőrzésekor:", error);
  }
}

async function checkMaintenance() {
  try {
    const now = Date.now();
    const system = await System.findOne();

    const endsAt = system?.maintenanceEnds
      ? new Date(system.maintenanceEnds).getTime()
      : null;
    if (endsAt && endsAt < now) {
      await System.findOneAndUpdate(
        {},
        { $set: { maintenanceEnds: null } },
        { new: true }
      );
      console.log("Maintenance ended, set to null.");
    }
  } catch (error) {
    console.error("Hiba a maintenance ellenőrzésekor:", error);
  }
}

async function startServer() {
  try {
    await connect();
    console.log("Csatlakozva az adatbázishoz");

    setInterval(checkVotes, 1000); // Gyorsabb ellenőrzés: 1s (teszteléshez), élesben lehet 10000
    setInterval(checkTunderRoom, 10000); // 10s
    setInterval(checkMaintenance, 10000); // 10s

    app.listen(PORT, () => {
      console.log(`Checker szerver fut a ${PORT} porton`);
    });
  } catch (error) {
    console.error("Hiba a szerver indításakor:", error);
    process.exit(1);
  }
}

startServer();
