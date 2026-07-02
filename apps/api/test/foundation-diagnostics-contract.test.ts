import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  createDiagnosticRegistry,
  DiagnosticItem,
  DIAGNOSTIC_REGISTRY,
} from '../src/modules/foundation/diagnostics';
import { HealthController } from '../src/modules/foundation/health/health.controller';
import {
  createResumeLeadPersistenceDiagnosticProvider,
  createRootDiagnosticProviders,
  RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
} from '../src/app.diagnostics';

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

function assertDiagnosticItemShape(item: DiagnosticItem, expected: DiagnosticItem) {
  assert.deepEqual(Object.keys(item).sort(), Object.keys(expected).sort());
  assert.equal(typeof item.key, 'string');
  assert.equal(['ok', 'degraded', 'failed'].includes(item.status), true);
  assert.deepEqual(item, expected);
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
  const items = await registry.collect();
  assert.deepEqual(items, [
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
  assertDiagnosticItemShape(items[0] as DiagnosticItem, {
    key: 'api.persistence',
    status: 'ok',
    details: { mode: 'memory' },
  });
  assertDiagnosticItemShape(items[1] as DiagnosticItem, {
    key: 'api.queue',
    status: 'degraded',
    details: { lagSeconds: 12 },
  });
}

async function runResumeLeadPersistenceDiagnosticContract() {
  const memoryProvider = createResumeLeadPersistenceDiagnosticProvider({
    mode: 'memory',
    databaseUrlConfigured: false,
    readProvider: 'memory',
    writeProvider: 'memory',
    readFallbackReason: 'persistence mode forces memory',
    writeFallbackReason: 'persistence mode forces memory',
  });
  const memoryItem = await memoryProvider.collect();
  assertDiagnosticItemShape(memoryItem, {
    key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: {
      mode: 'memory',
      databaseUrlConfigured: false,
      readProvider: 'memory',
      writeProvider: 'memory',
      readFallbackReason: 'persistence mode forces memory',
      writeFallbackReason: 'persistence mode forces memory',
    },
  });

  const autoProvider = createResumeLeadPersistenceDiagnosticProvider({
    mode: 'auto',
    databaseUrlConfigured: true,
    readProvider: 'prisma',
    writeProvider: 'prisma',
  });
  assertDiagnosticItemShape(await autoProvider.collect(), {
    key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
    status: 'ok',
    details: {
      mode: 'auto',
      databaseUrlConfigured: true,
      readProvider: 'prisma',
      writeProvider: 'prisma',
    },
  });

  const prismaProvider = createResumeLeadPersistenceDiagnosticProvider({
    mode: 'prisma',
    databaseUrlConfigured: true,
    readProvider: 'prisma',
    writeProvider: 'prisma',
  });
  assertDiagnosticItemShape(await prismaProvider.collect(), {
    key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
    status: 'ok',
    details: {
      mode: 'prisma',
      databaseUrlConfigured: true,
      readProvider: 'prisma',
      writeProvider: 'prisma',
    },
  });

  const rootProviders = createRootDiagnosticProviders({
    resumeLeadPersistence: {
      mode: 'auto',
      databaseUrlConfigured: true,
      readProvider: 'memory',
      writeProvider: 'prisma',
      readFallbackReason: 'read Prisma delegates are incomplete',
    },
  });
  assert.equal(rootProviders.length, 1);

  const registry = createDiagnosticRegistry(rootProviders);
  const rootItems = await registry.collect();
  assert.deepEqual(rootItems, [
    {
      key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
      status: 'degraded',
      details: {
        mode: 'auto',
        databaseUrlConfigured: true,
        readProvider: 'memory',
        writeProvider: 'prisma',
        readFallbackReason: 'read Prisma delegates are incomplete',
      },
    },
  ]);
  assertDiagnosticItemShape(rootItems[0] as DiagnosticItem, {
    key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: {
      mode: 'auto',
      databaseUrlConfigured: true,
      readProvider: 'memory',
      writeProvider: 'prisma',
      readFallbackReason: 'read Prisma delegates are incomplete',
    },
  });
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
  assert.equal(
    readWorkspaceFile('apps/api/src/modules/foundation/health/health.controller.ts').includes('DIAGNOSTIC_REGISTRY'),
    true,
  );
  assert.equal(
    readWorkspaceFile('apps/api/src/app.diagnostics.ts').includes('./modules/domain/applications'),
    true,
  );
  assert.equal(
    readWorkspaceFile('apps/api/src/app.module.ts').includes('DiagnosticsModule'),
    true,
  );
  assert.equal(
    readWorkspaceFile('apps/api/src/app.module.ts').includes('ROOT_DIAGNOSTIC_PROVIDERS'),
    true,
  );
  assert.equal(
    readWorkspaceFile('apps/api/src/app.module.ts').includes('ROOT_DIAGNOSTIC_REGISTRY'),
    true,
  );
  assert.equal(
    readWorkspaceFile('apps/api/src/app.module.ts').includes('controllers: [HealthController]'),
    true,
  );
  assert.equal(
    readWorkspaceFile('apps/api/src/app.module.ts').includes('HealthModule'),
    false,
  );
}

async function runHealthCompatibilityContract() {
  const controller = new HealthController({
    collect: async () => [
      {
        key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
        status: 'degraded',
        details: {
          mode: 'auto',
          databaseUrlConfigured: false,
          readProvider: 'memory',
          writeProvider: 'memory',
        },
      },
    ],
  });

  const health = await controller.getHealth();
  assert.deepEqual(health, {
    ok: true,
    service: 'nuanyi-api',
    sampleStatus: 'submitted',
    diagnostics: [
      {
        key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
        status: 'degraded',
        details: {
          mode: 'auto',
          databaseUrlConfigured: false,
          readProvider: 'memory',
          writeProvider: 'memory',
        },
      },
    ],
  });
  assertDiagnosticItemShape(health.diagnostics[0] as DiagnosticItem, {
    key: RESUME_LEAD_PERSISTENCE_DIAGNOSTIC_KEY,
    status: 'degraded',
    details: {
      mode: 'auto',
      databaseUrlConfigured: false,
      readProvider: 'memory',
      writeProvider: 'memory',
    },
  });

  const failedController = new HealthController({
    collect: async () => {
      throw new Error('diagnostics unavailable');
    },
  });
  const failedHealth = await failedController.getHealth();
  assert.equal(failedHealth.ok, true);
  assert.equal(failedHealth.service, 'nuanyi-api');
  assert.equal(failedHealth.sampleStatus, 'submitted');
  assert.deepEqual(failedHealth, {
    ok: true,
    service: 'nuanyi-api',
    sampleStatus: 'submitted',
    diagnostics: [
      {
        key: 'foundation.diagnostics',
        status: 'degraded',
        details: {
          reason: 'diagnostics collect failed',
        },
      },
    ],
  });
  assertDiagnosticItemShape(failedHealth.diagnostics[0] as DiagnosticItem, {
    key: 'foundation.diagnostics',
    status: 'degraded',
    details: {
      reason: 'diagnostics collect failed',
    },
  });
}

async function main() {
  await runRegistryContract();
  await runResumeLeadPersistenceDiagnosticContract();
  runFoundationDependencyContract();
  await runHealthCompatibilityContract();
  console.log('foundation diagnostics contract passed');
}

void main();
