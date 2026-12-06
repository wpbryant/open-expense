"use strict";

const globals = require("globals");

module.exports = [
  {
    ignores: ["node_modules/**", "public/lib/**", "data/**", "docs/**"],
  },
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: "commonjs",
      globals: { ...globals.node },
    },
    rules: {
      "no-unused-vars": ["error", { args: "none" }],
      "no-undef": "error",
      quotes: ["error", "double", { avoidEscape: true }],
      semi: ["error", "always"],
      eqeqeq: ["error", "smart"],
      "no-var": "error",
      "prefer-const": "error",
    },
  },
  {
    files: ["public/js/**/*.js", "public/sw.js"],
    languageOptions: {
      sourceType: "script",
      globals: {
        ...globals.browser,
        ...globals.serviceworker,
        Cropper: "readonly", // vendored public/lib/cropperjs
      },
    },
  },
];
