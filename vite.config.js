import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';
import { publicContentPlugin } from './scripts/public-content-plugin.mjs';

// https://vite.dev/config/
export default defineConfig({
  base: '/kazory-profile/', // 👈 這裡很重要
  plugins: [publicContentPlugin(), vue(), tailwindcss()],
});
