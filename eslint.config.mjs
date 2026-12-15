// ESLint flat config (ESLint 9+). Mirrors the previous .eslintrc:
// eslint:recommended + typescript-eslint recommended on TypeScript files only
// (the old `--ext .ts` scope), with `no-explicit-any` disabled.
import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default [
  {
    ignores: ["dist/", "**/*.js", "**/*.cjs", "**/*.mjs"],
  },
  {
    files: ["**/*.ts"],
    ...js.configs.recommended,
  },
  ...tseslint.configs.recommended.map((config) => ({
    files: ["**/*.ts"],
    ...config,
  })),
  {
    files: ["**/*.ts"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
      // Keep the rule set equivalent to typescript-eslint v5 "recommended",
      // which the previous .eslintrc used: v6+ moved these rules to the
      // "stylistic"/"strict" presets or changed their severity.
      "@typescript-eslint/adjacent-overload-signatures": "error",
      "@typescript-eslint/no-empty-function": "error",
      "@typescript-eslint/no-inferrable-types": "error",
      "@typescript-eslint/no-non-null-assertion": "warn",
      "@typescript-eslint/no-unused-vars": "warn",
      // Added to "recommended" in v8; not enforced before.
      "@typescript-eslint/no-unused-expressions": "off",
    },
  },
];
