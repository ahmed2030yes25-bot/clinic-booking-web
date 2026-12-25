import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `base: './'` keeps the built assets relative, so the same `dist/` folder works
// on Cloudflare Pages, Vercel, GitHub Pages or any plain static host.
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5173, strictPort: true },
});
