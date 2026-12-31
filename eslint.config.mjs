import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

export default tseslint.config(
  { ignores: ["**/dist/", "**/coverage/", "**/node_modules/", "megalinter-reports/", "backend/prisma/migrations/"] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    rules: {
      // "_" prefix marks intentionally unused args.
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      // shortcut: warn only, existing code uses any; tighten gradually.
      "@typescript-eslint/no-explicit-any": "warn",
      // typescript-eslint turns this off for .ts files, but tsc only reports it as a hint.
      "no-unreachable": "error",
      // Older functions over the limit are listed in eslint-suppressions.json.
      complexity: ["error", 20],
      // Shortcuts coding agents tend to leave behind. The recommended rules
      // no-empty and ban-ts-comment already cover empty catch and @ts-ignore.
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "CallExpression[callee.object.name=/^(test|it|describe|suite)$/][callee.property.name=/^(only|skip|todo|fixme)$/]",
          message: "Skipped or focused tests hide failures. Fix or delete the test.",
        },
        {
          selector:
            "ThrowStatement > NewExpression[arguments.0.value=/not (yet )?implemented|todo|ni implementiran/i]",
          message: "Finish the implementation instead of throwing a placeholder error.",
        },
      ],
    },
  },
  {
    files: ["**/*.test.{ts,tsx}", "backend/tests/**"],
    rules: { "@typescript-eslint/no-explicit-any": "off", "@typescript-eslint/no-require-imports": "off", "no-empty": ["error", { allowEmptyCatch: true }] },
  },
  {
    files: ["backend/**/*.ts"],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["frontend/**/*.{ts,tsx}"],
    languageOptions: { globals: globals.browser },
    plugins: { "react-hooks": reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // shortcut: warn only, fixing needs hook refactors; revisit after deploy.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
);
