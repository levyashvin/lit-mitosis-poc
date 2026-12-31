import { defineConfig } from 'vite';

export default defineConfig({
  resolve: {
    // Keep a single Lit instance across the workspace package and the demo app.
    dedupe: ['lit'],
  },
});
