import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { checkPublicAssets } from "./scripts/check-public-assets.ts";

export default defineConfig(({ mode }) => ({
  build: {
    outDir: mode === "native" ? "dist-native" : "dist",
    rolldownOptions: {
      input: ["index.html", "privacy.html"],
      output: {
        codeSplitting: {
          groups: [
            { name: "hanja", test: /src\/data\/hanja\/.*\.json$/ },
            { name: "concepts", test: /src\/data\/concepts\/.*\.json$/ },
          ],
        },
      },
    },
  },
  plugins: [
    {
      name: "check-public-assets",
      configResolved({ publicDir }) {
        checkPublicAssets(publicDir);
      },
    },
    react(),
    tailwindcss(),
    VitePWA({
      disable: mode === "native",
      registerType: "autoUpdate",
      includeAssets: [
        "favicon.ico",
        "favicon.svg",
        "favicon-96x96.png",
        "apple-touch-icon.png",
        "hanjamong-logo.svg",
        "hanjamong-og.png",
        "web-app-manifest-192x192.png",
        "web-app-manifest-512x512.png",
        "sounds/click.mp3",
        "sounds/correct.mp3",
        "sounds/error.mp3",
      ],
      manifest: {
        name: "한자몽",
        short_name: "한자몽",
        description: "한자 3~9급 카드 학습과 기출·유형별 연습",
        lang: "ko",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        theme_color: "#ff8a65",
        background_color: "#f7f7f7",
        categories: ["education", "productivity"],
        icons: [
          {
            src: "web-app-manifest-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "web-app-manifest-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "web-app-manifest-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2,mp3,webmanifest,txt}"],
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [/^\/privacy\.html(?:\?|$)/],
      },
    }),
  ],
}));
