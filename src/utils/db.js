import { password } from "./config";
import mongoose from "mongoose";

const connect = async () => {
  if (mongoose.connections[0].readyState) return;

  try {
    await mongoose.connect(
      `mongodb+srv://TopForum:${password}@topforum.3fw0p.mongodb.net/?retryWrites=true&w=majority&appName=TopForum`
    );
    console.log("Mongo Connection successfully established.");
  } catch (error) {
    throw new Error("Error connecting to Mongoose");
  }
};

export default connect;
