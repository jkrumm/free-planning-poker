import base from 'basalt-config/oxfmt.json' with { type: 'json' }

export default {
  ...base,
  // Markdown stays out: oxfmt pads tables, and the docs keep the minimal `|-|-|` separator.
  ignorePatterns: [
    '**/*.md',
    'docs/**',
    'bun.lock',
    '.claude/**',
    // basalt-ui writes these: the manifest, the presets, the token sheets.
    '.basalt/**',
    '.oxlintrc.basalt.json',
    '.stylelintrc.basalt.json',
    'apps/*/src/tokens.css',
    'apps/*/src/basalt.tokens.css',
    'apps/*/src/tokens.json',
    '**/routeTree.gen.ts',
    // The .po catalogues are written by Lingui only.
    'packages/i18n/locales/**',
    // `make spec` writes it byte for byte (basalt-server's checkContract compares bytes).
    'apps/api/openapi.json',
  ],
}
