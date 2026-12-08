import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Extra hosts allowed to reach the dev server (comma-separated, e.g. a preview
// domain). Never set this to a wildcard; leave it empty for plain localhost.
const allowedHosts = (process.env.VITE_ALLOWED_HOSTS || '')
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean);

export default defineConfig({
  plugins: [react(), ],
  server: {
    port: 5173,
    host: true,
    ...(allowedHosts.length ? { allowedHosts } : {}),
    proxy: {
      '/api': {
        target: process.env.VITE_PROXY_TARGET || 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom', 'axios', 'framer-motion', 'zod', 'react-hook-form'],
          ui: ['lucide-react'],
        },
      },
    },
    chunkSizeWarningLimit: 1200,
  },
});
