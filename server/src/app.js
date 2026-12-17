import express from "express";
import cors from "cors";
import snippetRoutes from "./routes/snippetRoutes.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/v1/snippets", snippetRoutes);

app.use((_req, res) => {
  res.status(404).json({ success: false, error: { message: "Route not found" } });
});

app.use(errorHandler);

export default app;
