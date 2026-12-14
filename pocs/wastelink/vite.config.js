import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  base: '/wastelink/',
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: 'index.html',
    },
  },
  server: {
    port: 5182,
  },
});
