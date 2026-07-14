import Fastify from "fastify";
import cors from "@fastify/cors";
import staticFiles from "@fastify/static";
import multipart from "@fastify/multipart";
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
import forestRoutes from "./routes/forest.js";
import dailyQuestRoutes from "./routes/daily-quests.js";
import achievementRoutes from "./routes/achievements.js";
import storeRoutes from "./routes/store.js";
import catchRoutes from "./routes/catch.js";
import baseRoutes from "./routes/base.js";
import speechRoutes from "./routes/speech.js";
import battleRoutes from "./routes/battle.js";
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
    // S12: 跟读录音上传（短音频，5MB 上限足够覆盖几秒钟的 webm/opus 片段）
    await app.register(multipart, {
        limits: { fileSize: 5 * 1024 * 1024 },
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
    // Game routes
    await app.register(forestRoutes, { prefix: "/api/forest" });
    await app.register(dailyQuestRoutes, { prefix: "/api/daily-quests" });
    await app.register(achievementRoutes, { prefix: "/api/achievements" });
    await app.register(storeRoutes, { prefix: "/api/store" });
    await app.register(catchRoutes, { prefix: "/api/catch" });
    await app.register(baseRoutes, { prefix: "/api/base" });
    await app.register(speechRoutes, { prefix: "/api/speech" });
    await app.register(battleRoutes, { prefix: "/api/battle" });
    return app;
}
//# sourceMappingURL=app.js.map