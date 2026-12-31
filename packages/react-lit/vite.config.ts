import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// Builds a completely self-contained ES module containing React, ReactDOM, and
// the Lit Web Component wrapper. Host Angular apps need zero React/Lit config.
export default defineConfig({
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
  oxc: {
    jsx: { runtime: 'automatic' },
    decorator: { legacy: true },
    assumptions: { setPublicClassFields: true },
    typescript: { removeClassFieldsWithoutInitializer: true },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    minify: true,
    lib: {
      entry: fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      formats: ['es'],
      fileName: () => 'index.js',
    },
    // Bundle React, ReactDOM, and Lit inside so the Angular host repo remains
    // 100% isolated with zero extra dependencies or build changes.
    rollupOptions: {
      external: [],
    },
  },
});
