/**
 * Workaround plugin for bugs in @builder.io/mitosis@0.14.4's Lit generator:
 * 1. `collect-class-string.js` checks `staticClasses.length` before pushing,
 *    silently deleting all static `class`/`className` attributes.
 * 2. Dynamic `class={...}` is emitted with JSX `{}` instead of Lit `${}` and
 *    skips `processBinding` (leaving `state.` instead of `this.`).
 * 3. `connectedCallback` / `disconnectedCallback` omit `super.*` calls, which
 *    breaks LitElement's render lifecycle.
 */
function walkNodes(nodes, visitor) {
  if (!Array.isArray(nodes)) return;
  for (const node of nodes) {
    visitor(node);
    if (node.children) walkNodes(node.children, visitor);
    if (node.meta?.else) walkNodes([node.meta.else], visitor);
  }
}

const litWorkaroundsPlugin = () => ({
  json: {
    pre(json) {
      walkNodes(json.children, (node) => {
        if (node.properties?.class) {
          node.properties['data-mitosis-class'] = node.properties.class;
          delete node.properties.class;
        }
        if (node.properties?.className) {
          node.properties['data-mitosis-class'] = node.properties.className;
          delete node.properties.className;
        }
        if (node.bindings?.class) {
          node.bindings['data-mitosis-class'] = node.bindings.class;
          delete node.bindings.class;
        }
        if (node.bindings?.className) {
          node.bindings['data-mitosis-class'] = node.bindings.className;
          delete node.bindings.className;
        }
      });
    },
  },
  code: {
    post(code) {
      return code
        .replace(/data-mitosis-class=/g, 'class=')
        .replace(/\.style=\$\{/g, 'style=${')
        .replace(
          /\bconnectedCallback\(\)\s*\{/g,
          'connectedCallback() { super.connectedCallback();',
        )
        .replace(
          /\bdisconnectedCallback\(\)\s*\{/g,
          'disconnectedCallback() { super.disconnectedCallback();',
        );
    },
  },
});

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
      plugins: [litWorkaroundsPlugin],
    },
    angular: {
      standalone: true,
    },
  },
};
