import { svelteDevtools } from "@sveltejs/vite-devtools-svelte";
import tailwindcss from "@tailwindcss/vite";
import { enhancedImages } from "@sveltejs/enhanced-img";
import adapter from "@sveltejs/adapter-vercel";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 5173,
    strictPort: true,
    fs: {
      allow: ["../.."],
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/.convex/**",
        "**/.nguo-local/**",
      ],
    },
  },
  plugins: [
    svelteDevtools(),
    tailwindcss(),
    enhancedImages(),
    sveltekit({
      compilerOptions: {
        runes: ({ filename }) =>
          filename.split(/[/\\]/).includes("node_modules") ? undefined : true,
        experimental: { async: true },
      },
      adapter: adapter(),
      experimental: { remoteFunctions: true, forkPreloads: true },
    }),
  ],
  devtools:
    process.env.NGUO_DEVTOOLS === "1"
      ? { apply: "serve", clientAuth: true }
      : false,
});
