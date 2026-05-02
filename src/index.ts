import declarationFileSuffix from "./rules/declaration-file-suffix";
import enumFileSuffix from "./rules/enum-file-suffix";
import exportedHelperFileSuffix from "./rules/exported-helper-file-suffix";

const plugin = {
  rules: {
    "declaration-file-suffix": declarationFileSuffix,
    "enum-file-suffix": enumFileSuffix,
    "exported-helper-file-suffix": exportedHelperFileSuffix,
  },
};

export default plugin;
