import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';

export type SmokeMethod = 'GET' | 'POST';

export interface IsolatedApiState {
  isolatedPort: number;
  storeFilePath: string;
}

export interface PageResponse<T> {
  items: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface SmokeStep<TState> {
  name: string;
  method: SmokeMethod;
  path: (state: TState) => string;
  headers?: Record<string, string>;
  body?: (state: TState) => unknown;
  assert: (payload: unknown, state: TState) => void;
}

export function startIsolatedApiServer(
  state: IsolatedApiState,
  logPrefix: string,
  env: Record<string, string>,
): ChildProcess {
  const child = spawn('pnpm', ['--filter', '@nuanyi/api', 'exec', 'tsx', 'src/main.ts'], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      ...env,
      PORT: String(state.isolatedPort),
      DATABASE_URL: '',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  child.stdout?.on('data', (chunk) => {
    process.stdout.write(`[${logPrefix}] ${chunk}`);
  });
  child.stderr?.on('data', (chunk) => {
    process.stderr.write(`[${logPrefix}] ${chunk}`);
  });

  return child;
}

export async function waitForHealth(baseUrl: string): Promise<void> {
  const deadline = Date.now() + 45_000;
  let lastError: unknown = null;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(new URL('/api/v1/health', baseUrl));

      if (response.ok) {
        return;
      }

      lastError = new Error(`health returned HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }

    await sleep(500);
  }

  throw new Error(`Timed out waiting for isolated API health: ${String(lastError)}`);
}

export async function runStep<TState>(baseUrl: string, step: SmokeStep<TState>, state: TState): Promise<void> {
  const response = await fetch(new URL(step.path(state), baseUrl), {
    method: step.method,
    headers: step.headers,
    body: step.body ? JSON.stringify(step.body(state)) : undefined,
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(`${step.name} failed with HTTP ${response.status}: ${JSON.stringify(payload)}`);
  }

  try {
    step.assert(payload, state);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`${step.name} assertion failed: ${message}`);
  }
  console.log(`ok ${step.name}`);
}

export async function stopServer(server: ChildProcess): Promise<void> {
  if (server.exitCode !== null || server.killed) {
    return;
  }

  await new Promise<void>((resolve) => {
    const timeout = setTimeout(() => {
      if (server.exitCode === null) {
        server.kill('SIGKILL');
      }
    }, 5_000);

    server.once('exit', () => {
      clearTimeout(timeout);
      resolve();
    });

    server.kill('SIGTERM');
  });
}

export function buildBaseUrl(host: string, port: number): string {
  return `http://${host}:${port}`;
}

export function unwrapSuccessData<T>(payload: unknown, context: string): T {
  assertRecord(payload, `${context} payload`);
  assert.equal(payload.success, true, `${context} must return success=true`);

  return payload.data as T;
}

export function assertPageIsEmpty(page: PageResponse<unknown>, context: string): void {
  assert.equal(Array.isArray(page.items), true, `${context} items must be an array`);
  assert.equal(page.items.length, 0, `${context} items must be empty`);
  assert.equal(page.pagination.page, 1, `${context} page must default to 1`);
  assert.equal(page.pagination.pageSize, 20, `${context} pageSize must default to 20`);
  assert.equal(page.pagination.totalItems, 0, `${context} totalItems must be 0`);
}

export function assertRecord(value: unknown, label: string): asserts value is Record<string, any> {
  assert.equal(isRecord(value), true, `${label} must be a record`);
}

export function isRecord(value: unknown): value is Record<string, any> {
  return typeof value === 'object' && value !== null;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
