import { getFilePaths, shouldSkipFile } from "./_rule-utils";

const DEFAULT_INTERFACE_SUFFIX = ".interfaces.ts";
const DEFAULT_TYPE_SUFFIX = ".types.ts";

type DeclarationOptions = {
  interfaceSuffix?: string;
  typeSuffix?: string;
  allowFiles?: string[];
  allowGlobs?: string[];
};

const rule = {
  meta: {
    type: "problem",
    docs: {
      description: "enforce interfaces and type aliases in dedicated suffix files",
    },
    schema: [
      {
        type: "object",
        properties: {
          interfaceSuffix: { type: "string" },
          typeSuffix: { type: "string" },
          allowFiles: { type: "array", items: { type: "string" } },
          allowGlobs: { type: "array", items: { type: "string" } },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      invalidInterface:
        "Interfaces must be declared only in '{{interfaceSuffix}}' or '{{typeSuffix}}' files.",
      invalidType: "Type aliases must be declared only in '{{interfaceSuffix}}' or '{{typeSuffix}}' files.",
    },
  },
  create(context: any) {
    const options: DeclarationOptions = context.options[0] || {};
    const interfaceSuffix = options.interfaceSuffix || DEFAULT_INTERFACE_SUFFIX;
    const typeSuffix = options.typeSuffix || DEFAULT_TYPE_SUFFIX;
    const filePath = getFilePaths(context.getFilename()).relativePath;
    const isDeclarationFile = filePath.endsWith(interfaceSuffix) || filePath.endsWith(typeSuffix);

    if (shouldSkipFile(context, options)) {
      return {};
    }

    return {
      TSInterfaceDeclaration(node: any) {
        if (!isDeclarationFile) {
          context.report({
            node,
            messageId: "invalidInterface",
            data: { interfaceSuffix, typeSuffix },
          });
        }
      },
      TSTypeAliasDeclaration(node: any) {
        if (!isDeclarationFile) {
          context.report({
            node,
            messageId: "invalidType",
            data: { interfaceSuffix, typeSuffix },
          });
        }
      },
    };
  },
};

export default rule;
