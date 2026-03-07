import js from "@eslint/js";
import tseslint from "typescript-eslint";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    files: [
    "**/*.{js,mjs,cjs,ts,mts,cts}"],
    ignores: ["public/client.js, public/gfx/**"],
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: {
      sourceType: "module"
    }
  },
  tseslint.configs.recommended,
]);
