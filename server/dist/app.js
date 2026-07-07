import Fastify from "fastify";
import cors from "@fastify/cors";
import staticFiles from "@fastify/static";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "./config.js";
import { errorHandler } from "./middleware/error.js";
import authRoutes from "./routes/auth.js";
import phonemeRoutes from "./routes/phonemes.js";
import wordRoutes from "./routes/words.js";
import progressRoutes from "./routes/progress.js";
import practiceRoutes from "./routes/practice.js";
import statsRoutes from "./routes/stats.js";
import profileRoutes from "./routes/profile.js";
const __dirname = path.dirname(fileURLToPath(import.meta.url));
export async function createApp() {
    const app = Fastify({
        logger: {
            transport: {
                target: "pino-pretty",
                options: { colorize: true, translateTime: "HH:MM:ss" },
            },
        },
    });
    // Plugins
    await app.register(cors, { origin: config.corsOrigin });
    await app.register(staticFiles, {
        root: path.join(__dirname, "../../assets"),
        prefix: "/assets/",
    });
    // Decorate request with userId (set by auth hook on protected routes)
    app.decorateRequest("userId", 0);
    // Error handler
    app.setErrorHandler(errorHandler);
    // Health check (no auth)
    app.get("/api/health", async () => {
        return { status: "ok" };
    });
    // API routes
    await app.register(authRoutes, { prefix: "/api/auth" });
    await app.register(phonemeRoutes, { prefix: "/api/phonemes" });
    await app.register(wordRoutes, { prefix: "/api/words" });
    await app.register(progressRoutes, { prefix: "/api/progress" });
    await app.register(practiceRoutes, { prefix: "/api/practice" });
    await app.register(statsRoutes, { prefix: "/api/stats" });
    await app.register(profileRoutes, { prefix: "/api/profile" });
    return app;
}
//# sourceMappingURL=app.js.map