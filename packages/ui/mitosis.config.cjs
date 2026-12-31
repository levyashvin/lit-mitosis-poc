/** @type {import('@builder.io/mitosis').MitosisConfig} */
module.exports = {
  // Mitosis source components (and plain .ts barrel/helper files) live here.
  files: 'src/**',
  targets: ['lit', 'angular'],
  // Raw generated code lands in `generated/<target>/...` for inspection.
  dest: 'generated',
  commonOptions: {
    prettier: false,
    typescript: true,
    explicitImportFileExtension: false,
  },
  options: {
    lit: {
      useShadowDom: true,
    },
    angular: {
      standalone: true,
    },
  },
};
