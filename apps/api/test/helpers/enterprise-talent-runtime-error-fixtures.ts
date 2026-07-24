import { createServer } from 'node:http';

export interface EnterpriseTalentRuntimeServiceUnavailableFixture {
  baseUrl: string;
  close(): Promise<void>;
}

export async function startEnterpriseTalentRuntimeServiceUnavailableFixture(): Promise<EnterpriseTalentRuntimeServiceUnavailableFixture> {
  assertFixtureAllowed();

  const server = createServer((_request, response) => {
    response.writeHead(503, { 'content-type': 'application/json; charset=utf-8' });
    response.end(JSON.stringify({
      success: false,
      error: {
        code: 'TEST_ENTERPRISE_TALENT_SERVICE_UNAVAILABLE',
        message: 'Enterprise talent runtime test fixture is unavailable',
      },
    }));
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  const address = server.address();
  if (!address || typeof address === 'string') {
    await closeServer(server);
    throw new Error('enterprise talent runtime test fixture did not bind a local port');
  }

  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    close: () => closeServer(server),
  };
}

function assertFixtureAllowed(): void {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('enterprise talent runtime test fixture is disabled in production');
  }
  if (process.env.NUNYI_LOCAL_DEV_SEED !== '1') {
    throw new Error('NUNYI_LOCAL_DEV_SEED=1 is required for enterprise talent runtime test fixture');
  }
}

function closeServer(server: ReturnType<typeof createServer>): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}
