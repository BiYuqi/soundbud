import { createApp } from "./app.js";
import { config } from "./config.js";
const app = createApp();
app.listen(config.port, () => {
    console.log(`[PhonoKids] Server running on http://localhost:${config.port}`);
});
//# sourceMappingURL=index.js.map