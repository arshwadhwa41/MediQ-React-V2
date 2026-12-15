import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    allowedHosts: ['mediq-ai-k223.onrender.com', '.onrender.com'],
  },
  preview: {
    host: true,
    port: Number(process.env.PORT) || 4173,
    allowedHosts: ['mediq-ai-k223.onrender.com', '.onrender.com'],
  },
});