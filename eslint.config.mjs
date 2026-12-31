import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import jsxA11y from "eslint-plugin-jsx-a11y";

export default [
  // Global ignores
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/build/**",
      "**/coverage/**",
      "**/.yarn/**"
    ]
  },
  // Base configuration (severe Node.js style) applied to all JS and JSX files
  {
    files: ["**/*.js", "**/*.jsx", "**/*.mjs", "**/*.cjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.node,
        ...globals.es2021,
        ...globals.jest
      }
    },
    rules: {
      ...js.configs.recommended.rules,
      // Severe rules for Node.js
      "no-console": "warn",
      "no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
      "eqeqeq": ["error", "always"],
      "curly": ["error", "all"],
      "no-var": "error",
      "prefer-const": "error",
      "no-shadow": "error",
      "no-undef": "error",
      "no-return-await": "error",
      "require-await": "error",
      "consistent-return": "error",
      "complexity": ["error", { "max": 10 }],
      "max-depth": ["error", 4],
      "max-nested-callbacks": ["error", 3]
    }
  },
  // JSX/React configuration
  {
    files: ["**/*.jsx", "fe/**/*.js", "mobile/fe/**/*.js", "web/fe/**/*.js"],
    plugins: {
      react,
      "react-hooks": reactHooks,
      "jsx-a11y": jsxA11y
    },
    languageOptions: {
      parserOptions: {
        ecmaFeatures: {
          jsx: true
        }
      },
      globals: {
        ...globals.browser
      }
    },
    settings: {
      react: {
        version: "18.3.1"
      }
    },
    rules: {
      ...react.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.configs.recommended.rules,
      "react/react-in-jsx-scope": "off", // Not needed for React 17+
      "react/prop-types": "warn" // Usually helpful, but warn so it doesn't block immediately
    }
  }
];
