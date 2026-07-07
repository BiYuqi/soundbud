export const config = {
    port: Number(process.env["PORT"]) || 3000,
    jwtSecret: process.env["JWT_SECRET"] || "phono-kids-dev-secret",
    bcryptRounds: 10,
    corsOrigin: process.env["CORS_ORIGIN"] || "http://localhost:5173",
};
//# sourceMappingURL=config.js.map