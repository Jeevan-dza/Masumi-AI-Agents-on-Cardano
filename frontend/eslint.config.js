const { FlatCompat } = require("@eslint/eslintrc");

// Use FlatCompat to allow using traditional shareable configs like `next`
const compat = new FlatCompat({
  baseDirectory: __dirname,
});

module.exports = [
  // Bring in the Next.js recommended configs (flat-compatible)
  ...compat.extends("next", "next/core-web-vitals"),

  // Project-specific overrides
  {
    ignores: [".next/**", "node_modules/**"],
    languageOptions: {
      parser: require.resolve("@typescript-eslint/parser"),
      parserOptions: {
        tsconfigRootDir: __dirname,
        project: ["./tsconfig.json"],
        ecmaVersion: 2024,
        sourceType: "module",
      },
    },
    plugins: {
      "@typescript-eslint": require("@typescript-eslint/eslint-plugin"),
    },
    rules: {
      // Project-specific rule overrides (start conservative)
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "react/react-in-jsx-scope": "off",
    },
  },
];
