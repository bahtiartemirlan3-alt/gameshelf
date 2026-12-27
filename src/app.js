import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import gameRoutes from "./routes/gameRoutes.js";
import { requestLogger } from "./middleware/logger.js";
import { notFoundHandler } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Allow pages served locally on another port (e.g. Live Server)
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
    res.set("Access-Control-Allow-Origin", origin);
    res.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
    res.set("Access-Control-Allow-Headers", "Content-Type");
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.use(express.json());
app.use(requestLogger);

// Allow pages served locally on another port (e.g. Live Server) to call the API
app.use((req, res, next) => {
  const origin = req.get("Origin");
  if (origin && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
    res.set({
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE",
      "Access-Control-Allow-Headers": "Content-Type",
      Vary: "Origin"
    });
    if (req.method === "OPTIONS") return res.sendStatus(204);
  }
  next();
});

// Serve static client files from ../client
const clientPath = path.join(__dirname, "../../client");
app.use(express.static(clientPath));

// API routes
app.use("/api/games", gameRoutes);

// 404 handler for unknown routes
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);

export default app;
