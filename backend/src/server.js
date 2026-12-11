// import "dotenv/config";
// import express, { urlencoded } from "express";
// import cors from "cors";

// import connectDB from "./config/db.js";
// import adminRoutes from "./routes/adminRoutes.js";
// import authRoutes from "./routes/authRoutes.js";
// import eventRoutes from "./routes/eventRoutes.js";
// import { errorHandler } from "./utils/errorHandler.util.js";
// // import { json } from "stream/consumers";

// // console.log("CLIENT_URL:", JSON.stringify(process.env.CLIENT_URL));
// // console.log("PORT:", process.env.PORT);

// const app = express();

// // app.use((req, res, next) => {
// //   console.log("Method:", req.method);
// //   console.log("URL:", req.originalUrl);
// //   console.log("Origin:", req.headers.origin);
// //   next();
// // });

// app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5174" ,
//     credentials : true
// }));
// // app.use(express.json({ limit: "2mb" }));
// app.use(express.urlencoded({extended : true}));
// app.use(express.json({limit:"2mb"}));
// app.use("/uploads",express.static("uploads",{setHeaders:(res)=>res.setHeader("X-Content-Type-Options","nosniff")}));

// app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
// app.use("/api/auth", authRoutes);
// app.use("/api/admin",adminRoutes);
// app.use("/api/events", eventRoutes);

// // app.use((err, req, res, next) => {
// //   console.error(err);
// //   if (err.code === 11000) return res.status(409).json({ message: "A record with this value already exists" });
// //   res.status(err.status || 500).json({ message: err.message || "Internal server error" });
// // });

// app.get("/api/health", (req, res) => {
//   res.status(200).json({
//     success: true,
//     message: "Evently backend is running",
//   });
// });

// app.use(errorHandler);

// const port = process.env.PORT || 5001;

// app.listen(port, async () => {
//   console.log("Server is running on port", port);
//   await connectDB();
// });

import "dotenv/config";
import express from "express";
import cors from "cors";

import connectDB from "./config/db.js";
import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import { errorHandler } from "./utils/errorHandler.util.js";

const app = express();

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5174",
    credentials: true,
  }),
);

// Body parsers
app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: "2mb" }));

// Basic health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
  });
});

// Ensure MongoDB is connected before executing API routes
app.use("/api", async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database connection failed:", error.name);

    res.status(503).json({
      message: "Database connection failed",
    });
  }
});

// Database health check
app.get("/api/db-health", (req, res) => {
  res.status(200).json({
    status: "ok",
    database: "connected",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/events", eventRoutes);

// Error logging
app.use((err, req, res, next) => {
  console.error("Backend error:", err.stack || err.message);
  next(err);
});

// Existing error handler
app.use(errorHandler);

// Start server only during local development
if (!process.env.VERCEL) {
  const port = process.env.PORT || 5001;

  connectDB()
    .then(() => {
      app.listen(port, () => {
        console.log("Server is running on port", port);
      });
    })
    .catch((error) => {
      console.error("Server startup failed:", error.name);
      process.exit(1);
    });
}

// Export Express application for Vercel
export default app;