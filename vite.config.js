import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/* The built page is a plain script, not a "module", so dist/index.html also opens with a double-click. */
const openByDoubleClick = {
  name: 'open-by-double-click',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (html) =>
      html
        .replace(/<script type="module" crossorigin/g, '<script defer')
        .replace(/<link rel="stylesheet" crossorigin/g, '<link rel="stylesheet"'),
  },
};

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), openByDoubleClick],
  build: {
    modulePreload: false,
    assetsInlineLimit: 20000,
    rolldownOptions: { output: { format: 'iife' } },
  },
});
