# eslint-plugin-opinionated-eslint

Opinionated ESLint plugin for TypeScript file suffix conventions.

## Rules

- `declaration-file-suffix`
- `enum-file-suffix`
- `exported-helper-file-suffix`

## Install

```bash
pnpm add -D eslint-plugin-opinionated-eslint
```

## Usage (ESLint 8, `.eslintrc.cjs`)

```js
module.exports = {
  plugins: ["opinionated-eslint"],
  rules: {
    "opinionated-eslint/declaration-file-suffix": "error",
    "opinionated-eslint/enum-file-suffix": "error",
    "opinionated-eslint/exported-helper-file-suffix": "error",
  },
};
```

## Usage (ESLint 9, `eslint.config.mjs`)

```js
import opinionatedEslint from "eslint-plugin-opinionated-eslint";

export default [
  {
    files: ["**/*.ts"],
    plugins: {
      "opinionated-eslint": opinionatedEslint,
    },
    rules: {
      "opinionated-eslint/declaration-file-suffix": "error",
      "opinionated-eslint/enum-file-suffix": "error",
      "opinionated-eslint/exported-helper-file-suffix": "error",
    },
  },
];
```

## Rule Options

### `declaration-file-suffix`

```json
{
  "interfaceSuffix": ".interfaces.ts",
  "typeSuffix": ".types.ts",
  "allowFiles": ["src/modules/users/users.service.ts"],
  "allowGlobs": ["src/modules/users/**"]
}
```

### `enum-file-suffix`

```json
{
  "enumSuffix": ".enums.ts",
  "allowFiles": ["src/modules/users/users.types.ts"],
  "allowGlobs": ["src/modules/users/**"]
}
```

### `exported-helper-file-suffix`

```json
{
  "helperSuffix": ".helpers.ts",
  "utilsExceptionGlobs": ["src/modules/**/utils/**"],
  "allowFiles": ["src/modules/users/users.service.ts"],
  "allowGlobs": ["src/modules/users/**"]
}
```

Default exception for helper rule: `src/utils/**`.

## Release

```bash
pnpm install
pnpm test
pnpm build
npm publish --access public
```
