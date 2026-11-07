import mongoose from "mongoose";

const connectDb = async () => {
  if (!process.env.MONGODB_URL) {
    throw new Error("MONGODB_URL is not configured");
  }

  await mongoose.connect(process.env.MONGODB_URL);
  console.log(`MongoDB connected successfully (database: ${mongoose.connection.name})`);
}

export default connectDb;