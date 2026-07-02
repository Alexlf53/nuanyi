import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  createDiagnosticRegistry,
  DiagnosticItem,
  DIAGNOSTIC_REGISTRY,
} from '../src/modules/foundation/diagnostics';
import { HealthController } from '../src/modules/foundation/health/health.controller';

function readWorkspaceFile(relativePath: string): string {
  const candidates = [
    resolve(process.cwd(), relativePath),
    resolve(process.cwd(), '..', '..', relativePath),
  ];
  const filePath = candidates.find((candidate) => existsSync(candidate));

  if (!filePath) {
    throw new Error(`Workspace file not found: ${relativePath}`);
  }

  return readFileSync(filePath, 'utf8');
}

function readWorkspaceDirectory(relativePath: string): string {
  const candidates = [
    resolve(process.cwd(), relativePath),
    resolve(process.cwd(), '..', '..', relativePath),
  ];
  const directoryPath = candidates.find((candidate) => existsSync(candidate));

  if (!directoryPath) {
    throw new Error(`Workspace directory not found: ${relativePath}`);
  }

  return directoryPath;
}

function listFiles(directoryPath: string): string[] {
  return readdirSync(directoryPath)
    .flatMap((entry) => {
      const entryPath = join(directoryPath, entry);

      return statSync(entryPath).isDirectory() ? listFiles(entryPath) : [entryPath];
    })
    .filter((filePath) => filePath.endsWith('.ts'));
}

async function runRegistryContract() {
  const registry = createDiagnosticRegistry([
    {
      collect: () => ({
        key: 'api.persistence',
        status: 'ok',
        details: { mode: 'memory' },
      }),
    },
    {
      collect: async (): Promise<DiagnosticItem> => ({
        key: 'api.queue',
        status: 'degraded',
        details: { lagSeconds: 12 },
      }),
    },
  ]);

  assert.equal(typeof DIAGNOSTIC_REGISTRY, 'symbol');
  assert.deepEqual(await registry.collect(), [
    {
      key: 'api.persistence',
      status: 'ok',
      details: { mode: 'memory' },
    },
    {
      key: 'api.queue',
      status: 'degraded',
      details: { lagSeconds: 12 },
    },
  ]);
}

function runFoundationDependencyContract() {
  const diagnosticsDirectory = readWorkspaceDirectory('apps/api/src/modules/foundation/diagnostics');
  const diagnosticsSources = listFiles(diagnosticsDirectory).map((filePath) => readFileSync(filePath, 'utf8'));

  for (const source of diagnosticsSources) {
    assert.equal(source.includes('modules/domain'), false);
    assert.equal(source.includes('../domain'), false);
  }

  assert.equal(
    readWorkspaceFile('apps/api/src/modules/foundation/health/health.controller.ts').includes('modules/domain'),
    false,
  );
}

function runHealthCompatibilityContract() {
  assert.deepEqual(new HealthController().getHealth(), {
    ok: true,
    service: 'nuanyi-api',
    sampleStatus: 'submitted',
  });
}

async function main() {
  await runRegistryContract();
  runFoundationDependencyContract();
  runHealthCompatibilityContract();
  console.log('foundation diagnostics contract passed');
}

void main();
