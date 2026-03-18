import fs from "node:fs/promises";
import path from "node:path";

import fg from "fast-glob";

export interface SourceFile {
  path: string;
  relativePath: string;
  content: string;
}

export async function collectSqlFiles(rootPath: string, patterns: string[]): Promise<SourceFile[]> {
  const matches = await fg(patterns, {
    cwd: rootPath,
    absolute: true,
    onlyFiles: true,
    unique: true,
    dot: false,
    ignore: ["**/node_modules/**", "**/dist/**", "**/reports/**"],
  });

  const files = await Promise.all(
    matches
      .sort((a, b) => a.localeCompare(b))
      .map(async (filePath) => {
        const content = await fs.readFile(filePath, "utf8");
        return {
          path: filePath,
          relativePath: path.relative(rootPath, filePath) || path.basename(filePath),
          content,
        };
      }),
  );

  return files;
}
