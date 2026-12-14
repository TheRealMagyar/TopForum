import mongoose from "@/utils/mongoose-shim";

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
    type: String, //reason || új invite kód
  },
  param3: {
    type: String, //categoryID
  },
  param4: {
    type: String, //roomID
  },
  param5: {
    type: String, //roomID
  },
  solution: { type: String, default: "" },
  isActive: {
    type: Boolean,
    default: true,
  },
});

delete mongoose.models.Votes;

const Votes = mongoose.models.Votes || mongoose.model("Votes", votesSchema);

export default Votes;
