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
const System = require("./exectuter-helper/system.js"); // Added System model import

const app = express();
const PORT = process.env.EXECUTER_PORT || 3003;

const solutions = ["NEM", "IGEN", "ERŐLTETETT IGEN", "ERŐLTETETT NEM"];

async function checkVotes() {
  try {
    const now = new Date();
    const activeVotes = await Votes.find({ isActive: true });

    for (const vote of activeVotes) {
      if (vote.endingDate < now) {
        const solution =
          vote.yes.length > vote.no.length
            ? "IGEN"
            : vote.yes.length < vote.no.length
            ? "NEM"
            : "ERŐLTETETT NEM";

        const votes_needed = 5;
        if (solution === "IGEN" && vote.yes.length >= 5) {
          switch (vote.type) {
            case "deleteForum":
              console.log(`Fórum törlése: ${vote.param1}`);
              await deleteForum();
              await startForum();
              break;
            case "banUser":
              console.log(`Felhasználó kitiltása: ${vote.param3}`);
              await banUser(vote.param3, "permanent");
              break;
            case "newChannel":
              const categoryId = vote.param5;
              const roomType = vote.param3;
              const writeLevel = vote.param4;
              createChannel(categoryId, roomType, writeLevel);
              console.log(
                `Új csatorna létrehozása: kategória=${categoryId}, típus=${roomType}, írási szint=${writeLevel}`
              );
              break;
            case "deleteChannel":
              const channelId = vote.param3;
              console.log(`Csatorna törlése: ${channelId}`);
              await deleteChannel(channelId);
              break;
            case "createNewInviteCode":
              const newInviteCode = vote.param3;
              console.log(`Meghívókód megváltoztatása: ${newInviteCode}`);
              await updateInviteCode(newInviteCode);
              break;
            default:
              console.log(`Ismeretlen szavazás típus: ${vote.type}`);
              break;
          }
        }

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

      if (user1 && user2) {
        user1.tunder.passes = user1.tunder.passes.filter(
          (id) => id.toString() !== userId2.toString()
        );
        user1.tunder.passedBy = user1.tunder.passedBy.filter(
          (id) => id.toString() !== userId2.toString()
        );

        user2.tunder.passes = user2.tunder.passes.filter(
          (id) => id.toString() !== userId1.toString()
        );
        user2.tunder.passedBy = user2.tunder.passedBy.filter(
          (id) => id.toString() !== userId1.toString()
        );

        await Promise.all([user1.save(), user2.save()]);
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

    if (system && system.maintenanceEnds && system.maintenanceEnds < now) {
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
    console.log("Csatlakozva a MongoDB-hez");

    setInterval(checkVotes, 10000); // 10s
    setInterval(checkTunderRoom, 10000); // 10s
    setInterval(checkMaintenance, 10000); // 10s - Added maintenance check

    app.listen(PORT, () => {
      console.log(`Checker szerver fut a ${PORT} porton`);
    });
  } catch (error) {
    console.error("Hiba a szerver indításakor:", error);
    process.exit(1);
  }
}

startServer();
