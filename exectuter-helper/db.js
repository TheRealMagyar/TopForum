const mongoose = require("./mongoose");
const shim = require("../src/utils/mongoose-shim.js");

const connect = async () => {
  if (mongoose.connection?.readyState) return;
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }
  await shim.getPool();
  console.log("Postgres document store ready.");
};

module.exports = connect;
