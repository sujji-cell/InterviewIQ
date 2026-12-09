import mongoose from "mongoose";

mongoose.set("bufferCommands", false);

const connectDb = async () => {
  if (!process.env.MONGODB_URL) {
    console.warn("[AI Studio] MONGODB_URL not configured — running without MongoDB connection");
    return;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URL, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`MongoDB connected successfully (database: ${mongoose.connection.name})`);
  } catch (err) {
    console.warn("[AI Studio] MongoDB not connected — some features may not work:", err.message);
  }
};

export default connectDb;