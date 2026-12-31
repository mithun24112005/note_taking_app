import mongoose from "mongoose";
import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";

import notesRoutes from "./routes/notesRoutes.js";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import authRouter from "./routes/authRouter.js";
import { apiRateLimiter } from "./middleware/rateLimiter.js";

const app = express();
const PORT = process.env.PORT || 5001;

// middleware
const allowedOrigins = [
  "http://localhost:5173",
  "https://note-taking-app-three-gold.vercel.app",
];

app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);

      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  }),
);
app.use(express.json()); // this middleware will parse JSON bodies: req.body
app.use(apiRateLimiter);
app.get("/api/health/mongodb", async (_req, res) => {
  try {
    await connectDB();
    await mongoose.connection.db.admin().ping();
    res.status(200).json({ status: "ok" });
  } catch (error) {
    console.error("MongoDB health check failed:", error.message);
    res.status(503).json({ status: "unavailable" });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/auth", authRouter);

connectDB().catch((error) => {
  console.error("Database initialization failed:", error.message);
});

// Only listen in local development; Vercel uses the exported app as a serverless handler.
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log("Server started on PORT:", PORT);
  });
}

export default app;
