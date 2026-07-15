import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { SESSION_ADAPTER } from '../src/modules/foundation/auth/session-adapter';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiErrorBody {
  success?: false;
  error?: {
    code?: string;
    message?: string | string[];
  };
  message?: string | string[];
  statusCode?: number;
}

interface MiniappSessionAdapterLike {
  resolveMiniappAsync(headers: { authorization: string }): Promise<{
    userId: string;
    requestContext: {
      source: string;
      actor: {
        actorId: string;
        actorType: string;
        userId?: string;
      };
    };
  } | null>;
}

async function createApp(
  mode: 'header' | 'real',
): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = mode;
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function requestJson<T>(
  baseUrl: string,
  path: string,
  init?: RequestInit,
): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function main() {
  const miniappPhone = '13712345678';
  const miniappUserId = 'user-demo-1';
  const persistentToken = `miniapp-rbac-pg-e2e-${randomUUID()}`;

  const bootstrap = await createApp('header');
  try {
    const login = await requestJson<{
      token: string;
      accountId: string;
      userId: string;
    }>(bootstrap.baseUrl, '/api/v1/miniapp/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: miniappPhone, password: '123456' }),
    });
    assert.equal(login.status, 201, JSON.stringify(login.body));
    assert.equal(login.body.userId, miniappUserId);

    await bootstrap.prisma.authSession.upsert({
      where: { token: persistentToken },
      create: {
        token: persistentToken,
        surface: 'miniapp',
        accountId: login.body.accountId,
        userId: miniappUserId,
        mustChangePassword: false,
      },
      update: {
        accountId: login.body.accountId,
        userId: miniappUserId,
        mustChangePassword: false,
      },
    });
  } finally {
    await bootstrap.app.close();
  }

  const runtime = await createApp('real');
  try {
    const adapter = runtime.app.get(SESSION_ADAPTER) as MiniappSessionAdapterLike;
    const session = await adapter.resolveMiniappAsync({
      authorization: `Bearer ${persistentToken}`,
    });

    assert.ok(session);
    assert.equal(session.userId, miniappUserId);
    assert.equal(session.requestContext.source, 'miniapp');
    assert.equal(session.requestContext.actor.actorId, miniappUserId);
    assert.equal(session.requestContext.actor.actorType, 'miniapp_user');
    assert.equal(session.requestContext.actor.userId, miniappUserId);

    const noToken = await requestJson<ApiErrorBody>(runtime.baseUrl, '/api/v1/miniapp/resume/current', {
      headers: { 'x-miniapp-session-user-id': miniappUserId },
    });
    assert.equal(noToken.status, 401, JSON.stringify(noToken.body));
    assert.equal(noToken.body.error?.code, 'AUTH_REQUEST_CONTEXT_REQUIRED');

    const allowed = await requestJson<ApiSuccess<{ userId: string }>>(runtime.baseUrl, '/api/v1/miniapp/resume/current', {
      headers: {
        authorization: `Bearer ${persistentToken}`,
        'x-miniapp-session-user-id': miniappUserId,
      },
    });
    assert.equal(allowed.status, 200, JSON.stringify(allowed.body));
    assert.equal(allowed.body.data.userId, miniappUserId);
  } finally {
    await runtime.app.close();
  }

  const restarted = await createApp('real');
  try {
    const adapter = restarted.app.get(SESSION_ADAPTER) as MiniappSessionAdapterLike;
    const session = await adapter.resolveMiniappAsync({
      authorization: `Bearer ${persistentToken}`,
    });

    assert.ok(session);
    assert.equal(session.userId, miniappUserId);

    const allowed = await requestJson<ApiSuccess<{ userId: string }>>(restarted.baseUrl, '/api/v1/miniapp/resume/current', {
      headers: {
        authorization: `Bearer ${persistentToken}`,
        'x-miniapp-session-user-id': miniappUserId,
      },
    });
    assert.equal(allowed.status, 200, JSON.stringify(allowed.body));
    assert.equal(allowed.body.data.userId, miniappUserId);
  } finally {
    await restarted.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }
}

void main().then(() => {
  console.log('miniapp rbac postgres e2e contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
