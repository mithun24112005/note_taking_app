import mongoose from "mongoose";

const globalForMongoose = globalThis;

export const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not configured");
    }

    if (!globalForMongoose.__mongooseConnectionPromise) {
      globalForMongoose.__mongooseConnectionPromise = mongoose.connect(
        process.env.MONGO_URI,
      );
    }

    await globalForMongoose.__mongooseConnectionPromise;
    console.log("MONGODB CONNECTED SUCCESSFULLY!");
  } catch (error) {
    globalForMongoose.__mongooseConnectionPromise = null;
    console.error("Error connecting to MONGODB", error);
    throw error;
  }
};
