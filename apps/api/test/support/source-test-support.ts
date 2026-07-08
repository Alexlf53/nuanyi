import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';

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

export function assertSourceIncludes(source: string, snippets: string[], label: string): void {
  for (const snippet of snippets) {
    assert.equal(source.includes(snippet), true, `${label} must include ${snippet}`);
  }
}

export function assertSourceExcludes(source: string, snippets: string[], label: string): void {
  for (const snippet of snippets) {
    assert.equal(source.includes(snippet), false, `${label} must not include ${snippet}`);
  }
}

export function assertSerializedExcludes(value: unknown, snippets: string[], label: string): void {
  const text = JSON.stringify(value).toLowerCase();

  for (const snippet of snippets) {
    assert.equal(text.includes(snippet.toLowerCase()), false, `${label} must not include ${snippet}`);
  }
}

export function assertPackageScriptEntry(packageJsonSource: string, scriptName: string, command: string): void {
  assert.equal(
    packageJsonSource.includes(`"${scriptName}": "${command}"`),
    true,
    `package.json must include script ${scriptName}`,
  );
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
