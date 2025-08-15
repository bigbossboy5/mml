import mongoose from 'mongoose';

const connectdb = async () => {
  if (mongoose.connection.readyState >= 1) {
    console.log("🔁 Already connected");
    return;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI!, {
      dbName: 'mediaDB',
    });
    console.log("✅ Connected to MongoDB");
  } catch (err: any) {
    console.error("❌ MongoDB connection error:", err.message);
  }
};

export default connectdb;

