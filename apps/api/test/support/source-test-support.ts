import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

export function readWorkspaceFile(relativePath: string): string {
  const filePath = resolveWorkspacePath(relativePath);

  return readFileSync(filePath, 'utf8');
}

export function readWorkspaceDirectory(relativePath: string): string {
  return resolveWorkspacePath(relativePath);
}

export function listTypeScriptFiles(directoryPath: string): string[] {
  return readdirSync(directoryPath)
    .flatMap((entry) => {
      const entryPath = join(directoryPath, entry);

      return statSync(entryPath).isDirectory() ? listTypeScriptFiles(entryPath) : [entryPath];
    })
    .filter((filePath) => filePath.endsWith('.ts'));
}

export function countLines(source: string): number {
  return source.split('\n').length;
}

function resolveWorkspacePath(relativePath: string): string {
  const candidates = [
    resolve(process.cwd(), relativePath),
    resolve(process.cwd(), '..', '..', relativePath),
  ];
  const filePath = candidates.find((candidate) => existsSync(candidate));

  if (!filePath) {
    throw new Error(`Workspace path not found: ${relativePath}`);
  }

  return filePath;
}
