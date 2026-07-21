import { createServer } from 'node:net';

export class MiniappVerificationEnvironmentError extends Error {
  constructor(message: string) {
    super(`验证环境未准备：${message}`);
    this.name = 'MiniappVerificationEnvironmentError';
  }
}

function fail(message: string): never {
  throw new MiniappVerificationEnvironmentError(message);
}

export function requireDatabaseUrl(verificationName: string): string {
  const databaseUrl = process.env.DATABASE_URL?.trim();

  if (!databaseUrl) {
    return fail(`${verificationName} 需要 DATABASE_URL；先启动本地 PostgreSQL、配置 .env，再执行 Prisma migration。`);
  }

  try {
    new URL(databaseUrl);
  } catch {
    return fail(`${verificationName} 的 DATABASE_URL 不是有效连接串。`);
  }

  return databaseUrl;
}

export async function requireAvailableLocalPort(port: number, verificationName: string): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const server = createServer();

    server.once('error', () => {
      reject(new MiniappVerificationEnvironmentError(
        `${verificationName} 会在 127.0.0.1:${port} 启动临时 API；请先停止占用该端口的服务。`,
      ));
    });
    server.listen(port, '127.0.0.1', () => {
      server.close((error) => error ? reject(error) : resolve());
    });
  });
}

export async function requireRunningApi(
  apiBaseUrl: string,
  verificationName: string,
  options: { requirePrismaDiagnostics?: boolean } = {},
): Promise<void> {
  let response: Response;

  try {
    response = await fetch(new URL('/api/v1/health', apiBaseUrl));
  } catch {
    return fail(`${verificationName} 需要已启动的 API ${apiBaseUrl}；先准备数据库并运行 pnpm --filter @nuanyi/api start:dev。`);
  }

  if (!response.ok) {
    return fail(`${verificationName} 的 API health 返回 HTTP ${response.status}，请修复 API/数据库后重试。`);
  }

  const health = await response.json().catch(() => fail(`${verificationName} 的 API health 没有返回 JSON。`)) as {
    ok?: boolean;
    diagnostics?: unknown;
  };

  if (health.ok !== true) {
    return fail(`${verificationName} 的 API health 未报告 ok=true。`);
  }

  if (options.requirePrismaDiagnostics && !/prisma/i.test(JSON.stringify(health.diagnostics))) {
    return fail(`${verificationName} 需要 Prisma 持久化诊断；确认 DATABASE_URL、migration 和 NUNYI_API_PERSISTENCE_MODE=prisma。`);
  }
}
