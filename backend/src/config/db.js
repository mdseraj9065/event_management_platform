// import mongoose from "mongoose";
// import dotenv from "dotenv";
// import dns from "dns";

// dotenv.config();

// dns.setServers(["8.8.8.8", "1.1.1.1"]);

// export default async function connectDB() {
//   await mongoose.connect(process.env.MONGO_URI);
//   console.log("MongoDB connected");
// }

import "dotenv/config";
import mongoose from "mongoose";

// Cache the connection within the server instance
let connectionPromise = null;

export default async function connectDB() {
  // Reuse existing connection
  if (mongoose.connection.readyState === 1) {
    return mongoose;
  }

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not configured");
  }

  // Prevent multiple simultaneous connections
  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 10000,
        maxPoolSize: 10,
      })
      .then((connection) => {
        console.log("MongoDB connected");
        return connection;
      })
      .catch((error) => {
        connectionPromise = null;

        console.error("MongoDB connection error:", error.name);

        throw error;
      });
  }

  try {
    return await connectionPromise;
  } finally {
    connectionPromise = null;
  }
}
