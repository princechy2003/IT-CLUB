import globals from 'globals';

// Server-side twin of the client build guard: fail on any variable that is
// used but never defined, so the API cannot crash the same way the client did.
export default [
  {
    files: ['**/*.js'],
    ignores: ['node_modules/**', 'data/**', 'backups/**', 'uploads/**', 'test/**'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node,
      },
    },
    rules: {
      'no-undef': 'error',
    },
  },
];
