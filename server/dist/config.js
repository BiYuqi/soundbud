export const config = {
    port: Number(process.env["PORT"]) || 3000,
    host: process.env["HOST"] || "0.0.0.0",
    jwtSecret: process.env["JWT_SECRET"] || "phono-kids-dev-secret",
    bcryptRounds: 10,
    corsOrigin: process.env["CORS_ORIGIN"] || "http://localhost:5173",
    databaseUrl: process.env["DATABASE_URL"] || "file:./dev.db",
};
//# sourceMappingURL=config.js.map