import {studio} from "./scripts/studio.ts";
import { svelteDevtools } from '@sveltejs/vite-devtools-svelte';
import tailwindcss from '@tailwindcss/vite';
import { enhancedImages } from '@sveltejs/enhanced-img';
import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	server:{port:5173,strictPort:true,hmr:{clientPort:5173},fs:{deny:[".env",".env.*","*.{crt,pem}","**/.git/**","**/.convex/**","**/.nguo-local/**"]}},
	plugins: [
		studio(),
		svelteDevtools(),
		tailwindcss(),
		enhancedImages(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) => filename.split(/[/\\]/).includes('node_modules') ? undefined : true,
				experimental: { async: true }
			},
			adapter: adapter(),
			experimental: { remoteFunctions: true, forkPreloads: true }
		})
	],
	devtools: process.env.NGUO_DEVTOOLS === '1' ? { apply: 'serve', clientAuth: true } : false
});
