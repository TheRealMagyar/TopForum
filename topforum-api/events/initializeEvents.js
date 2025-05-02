// events/initializeEvents.js
const settings = require("../settings");
const SocketIOListener = require("./listener/listeningForum");

//Forum imports
const { sendForumMessage } = require("./fetches/forum/member/sendForumMessage");
const { getForumMessages } = require("./fetches/forum/member/getForumMessages");
const {
  deleteForumMessage,
} = require("./fetches/forum/member/deleteForumMessage");
const { editMessage } = require("./fetches/forum/member/editMessage");
//User imports
const { getUserInfo } = require("./fetches/user/member/getUserInfo");

//Leaderboard imports
const { getXpLeaderboard } = require("./fetches/user/member/getXpLeaderboard");
const {
  getPointLeaderboard,
} = require("./fetches/user/member/getPointLeaderboard");

const client = {
  event: null,
  clientId: null,
  apiKey: null,
  login: function (clientId, apiKey) {
    this.clientId = clientId;
    this.apiKey = apiKey;
    this.event = new SocketIOListener(settings.socketUrl, this); // Pass client
    this.event.connect(clientId, apiKey);
  },
  guild: {
    // emoji: {
    //   getAll: async function () {},
    // },
    // getMaintenance: function () {},
    // user: {
    //   ban: function (userId) {},
    //   unban: function (userId) {},
    //   mute: function (userId) {},
    //   unmute: function (userId) {},
    // },
    // room: {
    //   getById: function (roomId) {},
    //   getNonImmutable: function () {},
    //   create: function (name, type, categoryId) {},
    //   delete: function (roomId) {},
    //   update: function (roomId, data) {},
    //   rename: function (roomId, newName) {},
    //   setTimeout: function (roomId) {},
    // },
    message: {
      send: function (categoryId, roomId, text, attachments) {
        if (!client.clientId || !client.apiKey) {
          throw new Error(
            "Client not logged in. Call client.login(clientId, apiKey) first."
          );
        }
        return sendForumMessage(
          client.clientId,
          client.apiKey,
          categoryId,
          roomId,
          text,
          attachments
        );
      }, // No .bind needed
      delete: function (categoryId, roomId, messageId) {
        if (!client.clientId || !client.apiKey) {
          throw new Error(
            "Client not logged in. Call client.login(clientId, apiKey) first."
          );
        }
        return deleteForumMessage(
          client.clientId,
          client.apiKey,
          categoryId,
          roomId,
          messageId
        );
      },
      edit: function (
        categoryId,
        roomId,
        messageId,
        newMessage,
        newAttachments
      ) {
        if (!client.clientId || !client.apiKey) {
          throw new Error(
            "Client not logged in. Call client.login(clientId, apiKey) first."
          );
        }
        return editMessage(
          client.clientId,
          client.apiKey,
          categoryId,
          roomId,
          messageId,
          newMessage,
          newAttachments
        );
      },
      fetch: function (categoryId, roomId) {
        if (!client.clientId || !client.apiKey) {
          throw new Error(
            "Client not logged in. Call client.login(clientId, apiKey) first."
          );
        }
        return getForumMessages(
          client.clientId,
          client.apiKey,
          categoryId,
          roomId
        );
      },
    },
    // category: {
    //   getCategoriesAndRooms: async function () {},
    //   create: function (name, type) {},
    //   delete: function (categoryId) {},
    //   update: function (categoryId, data) {},
    //   rename: function (categoryId, newName) {},
    // },
    // vote: {
    //   getVotes: function (roomId) {},
    //   create: function (title, options) {},
    //   submit: function (voteId, optionId) {},
    //   getActive: function () {},
    // },
  },
  user: {
    getById: function (userId) {
      if (!client.clientId || !client.apiKey) {
        throw new Error(
          "Client not logged in. Call client.login(clientId, apiKey) first."
        );
      }
      return getUserInfo(client.clientId, client.apiKey, userId);
    },
    // getByName: function (name) {},
    // getStatus: function (userId) {},
    // getPunishments: function (userId) {},
    // getAllUser: async function () {},
    // updateUser: async function (userId, data) {},
  },
  leaderboard: {
    getXp: function (limit = 10) {
      if (!client.clientId || !client.apiKey) {
        throw new Error(
          "Client not logged in. Call client.login(clientId, apiKey) first."
        );
      }
      return getXpLeaderboard(client.clientId, client.apiKey, limit);
    },
    getPoints: function (limit = 10) {
      if (!client.clientId || !client.apiKey) {
        throw new Error(
          "Client not logged in. Call client.login(clientId, apiKey) first."
        );
      }
      return getPointLeaderboard(client.clientId, client.apiKey, limit);
    },
  },
};

module.exports = client;
