import path from "node:path";

type FilePaths = {
  absolutePath: string;
  relativePath: string;
};

function normalizeSlashes(value: string): string {
  return String(value).replace(/\\/g, "/");
}

export function getFilePaths(filename: string): FilePaths {
  const absolutePath = path.resolve(filename || "");
  const relativePath = normalizeSlashes(path.relative(process.cwd(), absolutePath));

  return {
    absolutePath: normalizeSlashes(absolutePath),
    relativePath,
  };
}

function escapeRegExp(value: string): string {
  return value.replace(/[|\\{}()[\]^$+?.]/g, "\\$&");
}

function globToRegExp(glob: string): RegExp {
  const pattern = normalizeSlashes(glob || "");
  let regexBody = "";

  for (let index = 0; index < pattern.length; index += 1) {
    const char = pattern[index];
    const next = pattern[index + 1];

    if (char === "*" && next === "*") {
      regexBody += ".*";
      index += 1;
      continue;
    }

    if (char === "*") {
      regexBody += "[^/]*";
      continue;
    }

    regexBody += escapeRegExp(char);
  }

  return new RegExp(`^${regexBody}$`);
}

function matchesAnyGlob(filePath: string, globs: string[]): boolean {
  if (!Array.isArray(globs) || globs.length === 0) {
    return false;
  }

  return globs.some((glob) => globToRegExp(glob).test(filePath));
}

function isAllowedFile(filePaths: FilePaths, allowFiles: string[]): boolean {
  if (!Array.isArray(allowFiles) || allowFiles.length === 0) {
    return false;
  }

  return allowFiles.some((entry) => {
    const normalizedEntry = normalizeSlashes(entry || "");
    return normalizedEntry === filePaths.relativePath || normalizedEntry === filePaths.absolutePath;
  });
}

export function shouldSkipFile(
  context: { getFilename(): string },
  options: { allowFiles?: string[]; allowGlobs?: string[] },
  extraAllowGlobs?: string[],
): boolean {
  const filePaths = getFilePaths(context.getFilename());
  const allowFiles = options.allowFiles || [];
  const allowGlobs = [...(options.allowGlobs || []), ...(extraAllowGlobs || [])];

  return (
    isAllowedFile(filePaths, allowFiles) ||
    matchesAnyGlob(filePaths.relativePath, allowGlobs) ||
    matchesAnyGlob(filePaths.absolutePath, allowGlobs)
  );
}
