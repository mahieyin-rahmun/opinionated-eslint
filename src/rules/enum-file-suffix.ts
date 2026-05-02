import { getFilePaths, shouldSkipFile } from "./_rule-utils";

const DEFAULT_ENUM_SUFFIX = ".enums.ts";

type EnumOptions = {
  enumSuffix?: string;
  allowFiles?: string[];
  allowGlobs?: string[];
};

const rule = {
  meta: {
    type: "problem",
    docs: {
      description: "enforce enums in dedicated suffix files",
    },
    schema: [
      {
        type: "object",
        properties: {
          enumSuffix: { type: "string" },
          allowFiles: { type: "array", items: { type: "string" } },
          allowGlobs: { type: "array", items: { type: "string" } },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      invalidEnum: "Enums must be declared only in '{{suffix}}' files.",
    },
  },
  create(context: any) {
    const options: EnumOptions = context.options[0] || {};
    const enumSuffix = options.enumSuffix || DEFAULT_ENUM_SUFFIX;
    const filePath = getFilePaths(context.getFilename()).relativePath;

    if (shouldSkipFile(context, options)) {
      return {};
    }

    return {
      TSEnumDeclaration(node: any) {
        if (!filePath.endsWith(enumSuffix)) {
          context.report({
            node,
            messageId: "invalidEnum",
            data: { suffix: enumSuffix },
          });
        }
      },
    };
  },
};

export default rule;
