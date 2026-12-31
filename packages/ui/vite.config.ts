import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// Mitosis' Lit generator emits `lit/decorators`, but Lit's exports map only
// exposes `lit/decorators.js`. Rewrite the specifier as the code is transformed.
const fixLitDecoratorsImport = {
  name: 'fix-lit-decorators-import',
  enforce: 'pre' as const,
  transform(code: string, id: string) {
    if (!id.includes('/generated/lit/')) return;
    return code.replace(/from ['"]lit\/decorators['"]/g, "from 'lit/decorators.js'");
  },
};

// Bundles the Mitosis-generated Lit entry into dist/lit/index.js so host apps
// (Angular, Vite, plain HTML) can import compiled JS instead of TS source.
export default defineConfig({
  plugins: [fixLitDecoratorsImport],
  oxc: {
    // Mitosis emits field decorators (@property/@state) that only work with the
    // legacy decorator transform; Lit's standard-decorator path requires accessors.
    decorator: { legacy: true },
    // Match tsconfig's `useDefineForClassFields: false`: assign class fields in
    // the constructor so they don't shadow Lit's prototype accessors.
    assumptions: { setPublicClassFields: true },
    typescript: { removeClassFieldsWithoutInitializer: true },
  },
  build: {
    outDir: 'dist/lit',
    emptyOutDir: true,
    target: 'es2022',
    minify: true,
    lib: {
      entry: fileURLToPath(new URL('./generated/lit/src/index.ts', import.meta.url)),
      formats: ['es'],
      fileName: () => 'index.js',
    },
    // Bundle Lit inside so Angular host apps need zero Lit dependencies or config.
    rollupOptions: {
      external: [],
    },
  },
});
