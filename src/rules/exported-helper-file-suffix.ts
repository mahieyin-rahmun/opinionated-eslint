import { getFilePaths, shouldSkipFile } from "./_rule-utils";

const DEFAULT_HELPER_SUFFIX = ".helpers.ts";
const DEFAULT_UTILS_EXCEPTION_GLOBS = ["src/utils/**"];

type HelperOptions = {
  helperSuffix?: string;
  utilsExceptionGlobs?: string[];
  allowFiles?: string[];
  allowGlobs?: string[];
};

function isFunctionLike(value: any): boolean {
  return value && (value.type === "FunctionExpression" || value.type === "ArrowFunctionExpression");
}

const rule = {
  meta: {
    type: "problem",
    docs: {
      description: "enforce exported helper functions in dedicated suffix files",
    },
    schema: [
      {
        type: "object",
        properties: {
          helperSuffix: { type: "string" },
          utilsExceptionGlobs: { type: "array", items: { type: "string" } },
          allowFiles: { type: "array", items: { type: "string" } },
          allowGlobs: { type: "array", items: { type: "string" } },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      invalidHelperFunction:
        "Top-level exported helper functions must be declared only in '{{suffix}}' files.",
    },
  },
  create(context: any) {
    const options: HelperOptions = context.options[0] || {};
    const helperSuffix = options.helperSuffix || DEFAULT_HELPER_SUFFIX;
    const utilsExceptionGlobs = [...DEFAULT_UTILS_EXCEPTION_GLOBS, ...(options.utilsExceptionGlobs || [])];
    const filePath = getFilePaths(context.getFilename()).relativePath;

    if (filePath.endsWith(helperSuffix) || shouldSkipFile(context, options, utilsExceptionGlobs)) {
      return {};
    }

    const topLevelFunctionDeclarations = new Map<string, any>();
    const topLevelFunctionVariables = new Map<string, any>();
    const exportedIdentifiers = new Set<string>();

    function reportNode(node: any): void {
      context.report({
        node,
        messageId: "invalidHelperFunction",
        data: { suffix: helperSuffix },
      });
    }

    return {
      FunctionDeclaration(node: any) {
        if (node.parent && node.parent.type === "Program" && node.id && node.id.name) {
          topLevelFunctionDeclarations.set(node.id.name, node);
        }
      },
      VariableDeclarator(node: any) {
        const parent = node.parent;
        const grandparent = parent && parent.parent;
        const isTopLevel = grandparent && grandparent.type === "Program";

        if (!isTopLevel) {
          return;
        }

        if (node.id.type === "Identifier" && isFunctionLike(node.init)) {
          topLevelFunctionVariables.set(node.id.name, node);
        }
      },
      ExportNamedDeclaration(node: any) {
        if (node.declaration) {
          if (node.declaration.type === "FunctionDeclaration") {
            reportNode(node.declaration);
            return;
          }

          if (node.declaration.type === "VariableDeclaration") {
            for (const declaration of node.declaration.declarations) {
              if (declaration.id.type === "Identifier" && isFunctionLike(declaration.init)) {
                reportNode(declaration);
              }
            }
          }

          return;
        }

        for (const specifier of node.specifiers || []) {
          if (specifier.local && specifier.local.type === "Identifier") {
            exportedIdentifiers.add(specifier.local.name);
          }
        }
      },
      ExportDefaultDeclaration(node: any) {
        if (node.declaration.type === "FunctionDeclaration" || isFunctionLike(node.declaration)) {
          reportNode(node.declaration);
          return;
        }

        if (node.declaration.type === "Identifier") {
          exportedIdentifiers.add(node.declaration.name);
        }
      },
      "Program:exit"() {
        for (const name of exportedIdentifiers) {
          if (topLevelFunctionDeclarations.has(name)) {
            reportNode(topLevelFunctionDeclarations.get(name));
            continue;
          }

          if (topLevelFunctionVariables.has(name)) {
            reportNode(topLevelFunctionVariables.get(name));
          }
        }
      },
    };
  },
};

export default rule;
