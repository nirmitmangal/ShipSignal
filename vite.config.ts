import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  root: path.resolve(__dirname, 'static/shipsignal'),
  base: './',
  envDir: __dirname,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, 'src/shared'),
      '@backend': path.resolve(__dirname, 'src/backend'),
      '@fixtures': path.resolve(__dirname, 'fixtures'),
    },
  },
  build: {
    outDir: path.resolve(__dirname, 'static/shipsignal/dist'),
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', '@tanstack/react-query'],
          'vendor-xyflow': ['@xyflow/react'],
          'vendor-ui': ['motion', 'lucide-react', 'cmdk', 'sonner'],
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: false,
  },
});
