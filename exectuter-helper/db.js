const mongoose = require("mongoose");

const connect = async () => {
  if (mongoose.connections[0].readyState) return;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not set");
  }

  try {
    await mongoose.connect(uri);
    console.log("Mongo Connection successfully established.");
  } catch (error) {
    throw new Error("Error connecting to Mongoose");
  }
};

module.exports = connect;
