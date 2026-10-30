import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// S25:纯前端。音视频资源在 client/public/assets/ 由 Vite 直接托管,不再代理到后端。
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
  },
});
