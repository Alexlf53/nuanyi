import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const workspaceRoot = process.cwd();
const sourceRoots = [
  join(workspaceRoot, 'apps/enterprise-web/src'),
  join(workspaceRoot, 'apps/admin-web/src'),
];
const violations = [];

function visit(directory) {
  for (const entry of readdirSync(directory)) {
    const filePath = join(directory, entry);
    if (statSync(filePath).isDirectory()) {
      visit(filePath);
      continue;
    }

    if (!filePath.endsWith('.tsx')) continue;
    const source = readFileSync(filePath, 'utf8');
    if (/<Alert\b[^>]*\btype=(?:"error"|'error'|\{[^}]*error[^}]*\})[^>]*\/?\s*>/m.test(source)) {
      violations.push(relative(workspaceRoot, filePath));
    }
  }
}

sourceRoots.forEach(visit);

if (violations.length > 0) {
  throw new Error(`业务页面不得渲染错误高亮条，请改为统一 Toast：\n${violations.join('\n')}`);
}

console.info('web error toast policy passed');
