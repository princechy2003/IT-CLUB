import globals from 'globals';

// A build-time guard: fail on any variable that is used but never defined.
// This is the check that would have caught the blank-page bug where Home.jsx
// referenced FALLBACK_ACHIEVERS after its definition was deleted.
export default [
  {
    files: ['src/**/*.{js,jsx}'],
    ignores: ['src/**/*.test.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      'no-undef': 'error',
    },
  },
];
