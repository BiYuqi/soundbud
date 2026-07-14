export const config = {
    port: Number(process.env["PORT"]) || 3000,
    host: process.env["HOST"] || "0.0.0.0",
    jwtSecret: process.env["JWT_SECRET"] || "phono-kids-dev-secret",
    bcryptRounds: 10,
    corsOrigin: process.env["CORS_ORIGIN"] || "http://localhost:5173",
    databaseUrl: process.env["DATABASE_URL"] || "file:./dev.db",
    // S12: 跟读评测第三方接入（全部可空，无 key 时接口降级为 { available: false }）
    speechProvider: (process.env["SPEECH_PROVIDER"] || ""),
    tencentSecretId: process.env["TENCENT_SECRET_ID"] || "",
    tencentSecretKey: process.env["TENCENT_SECRET_KEY"] || "",
    xfyunAppId: process.env["XFYUN_APP_ID"] || "",
    xfyunApiKey: process.env["XFYUN_API_KEY"] || "",
    xfyunApiSecret: process.env["XFYUN_API_SECRET"] || "",
    deepseekApiKey: process.env["DEEPSEEK_API_KEY"] || "",
};
//# sourceMappingURL=config.js.map