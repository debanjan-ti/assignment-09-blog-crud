import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/assignment-09-blog-crud/',
  plugins: [react()],
});
