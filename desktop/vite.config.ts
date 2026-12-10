import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      external: [
        '@tanstack/react-query',
        'react',
        'react-dom', 
        'react-router-dom',
        'zustand',
        'lucide-react',
        'clsx',
        '@tauri-apps/api',
      ],
    },
  },
  server: {
    port: 1420,
    strictPort: true,
  },
});