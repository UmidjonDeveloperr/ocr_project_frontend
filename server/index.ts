import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";

const BACKEND_URL = process.env.BACKEND_URL || "http://backend:8000";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Proxy routes for external backend
  // Login endpoint
  app.post("/api/login", async (req, res) => {
    try {
      const response = await fetch(`${BACKEND_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams(req.body).toString(),
      });

      const data = await response.json();
      const authHeader = response.headers.get("authorization");
      const refreshToken = response.headers.get("x-refresh-token");

      res.set("Access-Control-Expose-Headers", "authorization,x-refresh-token");
      if (authHeader) res.set("authorization", authHeader);
      if (refreshToken) res.set("x-refresh-token", refreshToken);

      res.status(response.status).json(data);
    } catch (error) {
      console.error("Login proxy error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Register endpoint
  app.post("/api/register", async (req, res) => {
    try {
      const response = await fetch(`${BACKEND_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams(req.body).toString(),
      });

      const data = await response.json();
      res.status(response.status).json(data);
    } catch (error) {
      console.error("Register proxy error:", error);
      res.status(500).json({ error: "Registration failed" });
    }
  });

  // ID Card extraction endpoint - handles multipart/form-data
  app.post(
    "/api/idcard_extractor/idcard-info",
    express.raw({ type: "multipart/form-data", limit: "10mb" }),
    async (req, res) => {
      try {
        const auth = req.headers.authorization;
        const contentType = req.headers["content-type"];

        // Forward the request to the backend preserving the content type and body
        const response = await fetch(`${BACKEND_URL}/idcard_extractor/idcard-info`, {
          method: "POST",
          headers: {
            ...(contentType && { "Content-Type": contentType }),
            ...(auth && { "Authorization": auth }),
          },
          body: req.body,
        });

        const data = await response.json();
        res.status(response.status).json(data);
      } catch (error) {
        console.error("ID card extraction proxy error:", error);
        res.status(500).json({ error: "Extraction failed" });
      }
    }
  );

  // Save ID card info endpoint
  app.post("/api/idcard_extractor/save-idcard-info", async (req, res) => {
    try {
      const auth = req.headers.authorization;

      const response = await fetch(`${BACKEND_URL}/idcard_extractor/save-idcard-info`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(auth && { "Authorization": auth }),
        },
        body: JSON.stringify(req.body),
      });

      const data = await response.json();
      res.status(response.status).json(data);
    } catch (error) {
      console.error("Save ID card proxy error:", error);
      res.status(500).json({ error: "Save failed" });
    }
  });

  // Get all ID cards endpoint
  app.get("/api/idcard_extractor/all-idcard-infos", async (req, res) => {
    try {
      const auth = req.headers.authorization;

      const response = await fetch(`${BACKEND_URL}/idcard_extractor/all-idcard-infos`, {
        method: "GET",
        headers: {
          ...(auth && { "Authorization": auth }),
        },
      });

      const data = await response.json();
      res.status(response.status).json(data);
    } catch (error) {
      console.error("Get ID cards proxy error:", error);
      res.status(500).json({ error: "Fetch failed" });
    }
  });

  // Delete ID card endpoint
  app.delete("/api/idcard_extractor/delete-idcard-info", async (req, res) => {
    try {
      const auth = req.headers.authorization;
      const idcardInfoId = req.query.idcard_info_id;

      const response = await fetch(
        `${BACKEND_URL}/idcard_extractor/delete-idcard-info?idcard_info_id=${idcardInfoId}`,
        {
          method: "DELETE",
          headers: {
            ...(auth && { "Authorization": auth }),
          },
        }
      );

      const data = await response.json();
      res.status(response.status).json(data);
    } catch (error) {
      console.error("Delete ID card proxy error:", error);
      res.status(500).json({ error: "Delete failed" });
    }
  });

  return app;
}
