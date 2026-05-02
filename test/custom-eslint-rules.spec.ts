import path from "node:path";
import { describe, expect, it } from "vitest";
import { Linter as Linter9 } from "eslint";
import { Linter as Linter8 } from "eslint8";
import tsParser from "@typescript-eslint/parser";

import declarationRule from "../src/rules/declaration-file-suffix";
import enumRule from "../src/rules/enum-file-suffix";
import helperRule from "../src/rules/exported-helper-file-suffix";

type RuleLevel = "error" | "warn";

type RuleConfig = {
  ruleName: string;
  ruleModule: any;
  code: string;
  filename: string;
  options?: Record<string, unknown>;
  level?: RuleLevel;
};

function runRuleESLint8({
  ruleName,
  ruleModule,
  code,
  filename,
  options = {},
  level = "error",
}: RuleConfig): any[] {
  const linter = new Linter8();
  linter.defineParser("@typescript-eslint/parser", tsParser as any);
  linter.defineRule(ruleName, ruleModule);

  return linter.verify(
    code,
    {
      parser: "@typescript-eslint/parser",
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: "module",
      },
      rules: {
        [ruleName]: [level, options],
      },
    },
    filename,
  );
}

function runRuleESLint9({
  ruleName,
  ruleModule,
  code,
  filename,
  options = {},
  level = "error",
}: RuleConfig): any[] {
  const linter = new Linter9({ configType: "flat" });

  return linter.verify(
    code,
    [
      {
        files: ["**/*.ts"],
        languageOptions: {
          parser: tsParser as any,
          ecmaVersion: 2022,
          sourceType: "module",
        },
        plugins: {
          local: {
            rules: {
              [ruleName]: ruleModule,
            },
          },
        },
        rules: {
          [`local/${ruleName}`]: [level, options],
        },
      },
    ],
    filename,
  );
}

const runBoth = (config: RuleConfig): any[][] => [runRuleESLint8(config), runRuleESLint9(config)];

describe("custom eslint rules", () => {
  it("supports absolute allowFiles", () => {
    const absolute = path.resolve("src/modules/users/users.service.ts");

    for (const messages of runBoth({
      ruleName: "declaration-file-suffix",
      ruleModule: declarationRule,
      code: "export interface IUser { id: string; }",
      filename: "src/modules/users/users.service.ts",
      options: { allowFiles: [absolute] },
    })) {
      expect(messages).toHaveLength(0);
    }
  });

  describe("declaration-file-suffix", () => {
    it("accepts interface in *.interfaces.ts", () => {
      for (const messages of runBoth({
        ruleName: "declaration-file-suffix",
        ruleModule: declarationRule,
        code: "export interface IUser { id: string; }",
        filename: "src/modules/users/users.interfaces.ts",
      })) {
        expect(messages).toHaveLength(0);
      }
    });

    it("rejects interface outside declaration files", () => {
      for (const messages of runBoth({
        ruleName: "declaration-file-suffix",
        ruleModule: declarationRule,
        code: "export interface IUser { id: string; }",
        filename: "src/modules/users/users.service.ts",
      })) {
        expect(messages).toHaveLength(1);
        expect(messages[0].message).toContain(".interfaces.ts");
        expect(messages[0].message).toContain(".types.ts");
      }
    });

    it("supports allowGlobs exceptions", () => {
      for (const messages of runBoth({
        ruleName: "declaration-file-suffix",
        ruleModule: declarationRule,
        code: "export interface IUser { id: string; }",
        filename: "src/modules/users/users.service.ts",
        options: { allowGlobs: ["src/modules/users/**"] },
      })) {
        expect(messages).toHaveLength(0);
      }
    });

    it("supports relative allowFiles exceptions", () => {
      for (const messages of runBoth({
        ruleName: "declaration-file-suffix",
        ruleModule: declarationRule,
        code: "export interface IUser { id: string; }",
        filename: "src/modules/users/users.service.ts",
        options: { allowFiles: ["src/modules/users/users.service.ts"] },
      })) {
        expect(messages).toHaveLength(0);
      }
    });
  });

  describe("enum-file-suffix", () => {
    it("accepts enum in *.enums.ts", () => {
      for (const messages of runBoth({
        ruleName: "enum-file-suffix",
        ruleModule: enumRule,
        code: "export enum ERole { ADMIN = 'ADMIN' }",
        filename: "src/common/enums/roles.enums.ts",
      })) {
        expect(messages).toHaveLength(0);
      }
    });

    it("rejects enum outside *.enums.ts", () => {
      for (const messages of runBoth({
        ruleName: "enum-file-suffix",
        ruleModule: enumRule,
        code: "export enum ERole { ADMIN = 'ADMIN' }",
        filename: "src/modules/users/users.types.ts",
      })) {
        expect(messages).toHaveLength(1);
        expect(messages[0].message).toContain(".enums.ts");
      }
    });
  });

  describe("exported-helper-file-suffix", () => {
    it("accepts exported function in *.helpers.ts", () => {
      for (const messages of runBoth({
        ruleName: "exported-helper-file-suffix",
        ruleModule: helperRule,
        code: "export function buildSlug() { return 'x'; }",
        filename: "src/modules/users/users.helpers.ts",
      })) {
        expect(messages).toHaveLength(0);
      }
    });

    it("rejects exported function outside helper files", () => {
      for (const messages of runBoth({
        ruleName: "exported-helper-file-suffix",
        ruleModule: helperRule,
        code: "export function buildSlug() { return 'x'; }",
        filename: "src/modules/users/users.service.ts",
      })) {
        expect(messages).toHaveLength(1);
        expect(messages[0].message).toContain(".helpers.ts");
      }
    });

    it("rejects export list of top-level function variable", () => {
      for (const messages of runBoth({
        ruleName: "exported-helper-file-suffix",
        ruleModule: helperRule,
        code: "const buildSlug = () => 'x'; export { buildSlug };",
        filename: "src/modules/users/users.service.ts",
      })) {
        expect(messages).toHaveLength(1);
      }
    });

    it("applies default src/utils exception", () => {
      for (const messages of runBoth({
        ruleName: "exported-helper-file-suffix",
        ruleModule: helperRule,
        code: "export function utilityFn() { return 'x'; }",
        filename: "src/utils/crypto-helper.ts",
      })) {
        expect(messages).toHaveLength(0);
      }
    });

    it("supports custom utilsExceptionGlobs", () => {
      for (const messages of runBoth({
        ruleName: "exported-helper-file-suffix",
        ruleModule: helperRule,
        code: "export function utilityFn() { return 'x'; }",
        filename: "src/modules/users/utils/user-util.ts",
        options: { utilsExceptionGlobs: ["src/modules/**/utils/**"] },
      })) {
        expect(messages).toHaveLength(0);
      }
    });
  });
});
