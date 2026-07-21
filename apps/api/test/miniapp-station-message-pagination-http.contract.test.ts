import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface StationMessageDto {
  messageId: string;
  title: string;
  createdAt: string;
}

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface StationMessagePage {
  items: StationMessageDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasMore: boolean;
  };
}

const databaseUrl = process.env.DATABASE_URL?.trim();
const suffix = randomUUID();
const ownerId = `station-message-owner-${suffix}`;
const otherId = `station-message-other-${suffix}`;

function headers(userId: string): Record<string, string> {
  return { 'x-miniapp-session-user-id': userId };
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function requestPage(baseUrl: string, userId: string, query: string): Promise<{ status: number; body: ApiSuccess<StationMessagePage> }> {
  const response = await fetch(`${baseUrl}/api/v1/miniapp/messages?${query}`, { headers: headers(userId) });
  return { status: response.status, body: await response.json() as ApiSuccess<StationMessagePage> };
}

async function main() {
  assert.ok(databaseUrl, 'DATABASE_URL is required');
  const previousSessionMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';
  const { app, baseUrl, prisma } = await createApp();

  try {
    const timestamps = [
      '2026-07-21T10:00:04.000Z',
      '2026-07-21T10:00:03.000Z',
      '2026-07-21T10:00:02.000Z',
      '2026-07-21T10:00:01.000Z',
    ];
    await Promise.all(timestamps.map((createdAt, index) => prisma.stationMessage.create({
      data: {
        userId: ownerId,
        type: 'system',
        title: `owner-${index + 1}`,
        summary: '分页合同消息',
        relatedType: 'contract',
        relatedId: `owner-related-${index + 1}`,
        createdAt: new Date(createdAt),
      },
    })));
    await prisma.stationMessage.create({
      data: {
        userId: otherId,
        type: 'system',
        title: 'other-only',
        summary: '跨用户隔离',
        relatedType: 'contract',
        relatedId: 'other-related',
        createdAt: new Date('2026-07-21T10:00:05.000Z'),
      },
    });

    const firstPage = await requestPage(baseUrl, ownerId, 'page=1&pageSize=2');
    assert.equal(firstPage.status, 200);
    assert.deepEqual(firstPage.body.data.items.map((item) => item.title), ['owner-1', 'owner-2']);
    assert.deepEqual(firstPage.body.data.pagination, {
      page: 1,
      pageSize: 2,
      totalItems: 4,
      totalPages: 2,
      hasMore: true,
    });

    const secondPage = await requestPage(baseUrl, ownerId, 'page=2&pageSize=2');
    assert.equal(secondPage.status, 200);
    assert.deepEqual(secondPage.body.data.items.map((item) => item.title), ['owner-3', 'owner-4']);
    assert.deepEqual(secondPage.body.data.pagination, {
      page: 2,
      pageSize: 2,
      totalItems: 4,
      totalPages: 2,
      hasMore: false,
    });

    const emptyPage = await requestPage(baseUrl, ownerId, 'page=3&pageSize=2');
    assert.equal(emptyPage.status, 200);
    assert.deepEqual(emptyPage.body.data.items, []);
    assert.deepEqual(emptyPage.body.data.pagination, {
      page: 3,
      pageSize: 2,
      totalItems: 4,
      totalPages: 2,
      hasMore: false,
    });

    const otherPage = await requestPage(baseUrl, otherId, 'page=1&pageSize=20');
    assert.equal(otherPage.status, 200);
    assert.deepEqual(otherPage.body.data.items.map((item) => item.title), ['other-only']);
    assert.equal(otherPage.body.data.items.some((item) => item.title.startsWith('owner-')), false);
  } finally {
    await prisma.stationMessage.deleteMany({ where: { userId: { in: [ownerId, otherId] } } });
    await app.close();
    if (previousSessionMode === undefined) {
      delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    } else {
      process.env.NUNYI_API_SESSION_SOURCE_MODE = previousSessionMode;
    }
  }
}

void main().then(() => console.log('miniapp station message pagination http contract passed'));
