import express from "express";
import cors from "cors";
import { config } from "./config.js";
export function createApp() {
    const app = express();
    // Middleware
    app.use(cors({ origin: config.corsOrigin }));
    app.use(express.json());
    // Health check
    app.get("/api/health", (_req, res) => {
        res.json({ status: "ok" });
    });
    return app;
}
//# sourceMappingURL=app.js.map