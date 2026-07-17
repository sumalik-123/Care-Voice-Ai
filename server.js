/**
 * CareVoice AI - Node.js/Express API proxy layer.
 *
 * Sits between the React frontend and the Python/FastAPI backend.
 * Responsibilities:
 *  - Single stable origin for the frontend to call (avoids CORS juggling).
 *  - Central place to add request logging, rate limiting, or auth later.
 *  - Forwards every /api/* request straight through to FastAPI.
 */
import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { createProxyMiddleware } from "http-proxy-middleware";

dotenv.config();

const app = express();

const PROXY_PORT = process.env.PROXY_PORT || 4000;
const FASTAPI_TARGET = process.env.FASTAPI_TARGET || "http://localhost:8000";
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(morgan("dev"));

// Health check for the proxy itself.
app.get("/proxy-health", (req, res) => {
  res.json({ status: "ok", forwardingTo: FASTAPI_TARGET });
});

// Forward every /api request to the FastAPI backend, preserving the path.
app.use(
  "/api",
  createProxyMiddleware({
    target: FASTAPI_TARGET,
    changeOrigin: true,
    pathFilter: "/api",
    on: {
      error: (err, req, res) => {
        console.error("Proxy error contacting FastAPI backend:", err.message);
        res.status(502).json({
          error: true,
          message: "Could not reach the CareVoice AI backend service.",
        });
      },
    },
  })
);

app.listen(PROXY_PORT, () => {
  console.log(`CareVoice AI proxy running on http://localhost:${PROXY_PORT}`);
  console.log(`Forwarding /api/* requests to ${FASTAPI_TARGET}`);
});
