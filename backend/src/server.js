import "dotenv/config.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import url from "url";

import publicRoutes from "./routes/public.routes.js";
import authRoutes from "./routes/auth.routes.js";
import memoriesRoutes from "./routes/memories.routes.js";
import eventsRoutes from "./routes/events.routes.js";
import engageRoutes from "./routes/engage.routes.js";
import profileRoutes from "./routes/profile.routes.js";

const app = express();
const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

app.use(helmet());
app.use(morgan("dev"));
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));

// CORS
const ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
app.use(
  cors({
    origin: ORIGIN,
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Static serving for uploads (e.g., http://localhost:4000/uploads/<file>)
app.use("/uploads", (req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Cross-Origin-Resource-Policy", "cross-origin"); // 👈 important
  next();
});

app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "..", process.env.UPLOAD_DIR || "uploads")
  )
);

// API routes
app.use("/api/public", publicRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/memories", memoriesRoutes);
app.use("/api", eventsRoutes);
app.use("/api", engageRoutes);
app.use("/api/profile", profileRoutes);

// Health check
app.get("/api/health", (_req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Flashback API running on :${PORT}`));
