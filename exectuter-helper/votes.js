const mongoose = require("./mongoose");

const votesSchema = new mongoose.Schema({
  creatorId: {
    type: String, //user ids
    required: true,
  },
  type: {
    type: String, //type
    required: true,
  },
  yes: {
    type: [String], //userIds
    required: true,
  },
  no: {
    type: [String], //userIds
  },
  startingDate: {
    type: Date, //starting date
    required: true,
  },
  endingDate: {
    type: Date, //ending date
    required: true,
  },
  param1: {
    type: String, //userId
  },
  param2: {
    type: String, //Reason
  },
  param3: {
    type: String, //Reason
  },
  param4: {
    type: String, //Reason
  },
  param5: {
    type: String, //Reason
  },
  solution: { type: String, default: "" },
  isActive: {
    type: Boolean,
    default: true,
  },
});

delete mongoose.models.Votes;

const Votes = mongoose.models.Votes || mongoose.model("Votes", votesSchema);

module.exports = Votes;
