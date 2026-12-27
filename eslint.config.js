import js from "@eslint/js";
import ts from "typescript-eslint";
import globals from "globals";
export default [
  { ignores: ["node_modules/**", "dist/**", "public/**"] },
  js.configs.recommended,
  { files: ["src/**/*.js"], languageOptions: { globals: globals.browser } },
  {
    files: ["tools/**/*.mjs", "*.js"],
    languageOptions: { globals: globals.node },
  },
  { files: ["tools/**/*.js"], languageOptions: { globals: globals.browser } },
  {
    rules: {
      "no-unused-vars": [
        "error",
        { args: "after-used", argsIgnorePattern: "^_", caughtErrors: "none" },
      ],
      "no-empty": ["error", { allowEmptyCatch: true }],
    },
  },
  ...ts.configs.recommended.map((rule) => ({ ...rule, files: ["**/*.ts"] })),
];
