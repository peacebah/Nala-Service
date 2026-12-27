const mongoose = require("mongoose");

async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing from .env");
  }

  try {
    console.log("Attempting MongoDB connection...");

    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB Error Name:", error.name);

    if (error.reason?.servers) {
  for (const [address, server] of error.reason.servers) {
    console.log("Server:", address);
    console.log("Connection error:", server.error?.message);
  }
}

    if (error.reason) {
      console.error("MongoDB Error Details:", error.reason);
    }

    throw error;
  }
}

module.exports = connectDB;