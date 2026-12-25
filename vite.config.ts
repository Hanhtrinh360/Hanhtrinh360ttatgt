import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' để web chạy được ở bất kỳ thư mục nào (Firebase Hosting, máy chủ của trường, bản chạy thử).
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { outDir: 'dist', assetsInlineLimit: 0 },
  test: { environment: 'node' }
});
