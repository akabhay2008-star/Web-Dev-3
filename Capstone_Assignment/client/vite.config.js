import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const copySeedUploads = () => ({
  name: 'copy-seed-uploads',
  apply: 'build',
  closeBundle() {
    const sourceDir = path.resolve(__dirname, '../server/uploads/seed');
    const targetDir = path.resolve(__dirname, 'dist/uploads/seed');
    if (fs.existsSync(sourceDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
      fs.cpSync(sourceDir, targetDir, { recursive: true });
    }
  },
});

export default defineConfig({
  plugins: [react(), copySeedUploads()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
