import { createApp } from "./app.js";
import { config } from "./config.js";
const app = await createApp();
try {
    await app.listen({ port: config.port, host: config.host });
    console.log(`[PhonoKids] Server running on http://localhost:${config.port}`);
}
catch (err) {
    app.log.error(err);
    process.exit(1);
}
//# sourceMappingURL=index.js.map