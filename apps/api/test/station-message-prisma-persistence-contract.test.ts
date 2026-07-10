import assert from 'node:assert/strict';
import { SELF_DECLARED_DEPS_METADATA } from '@nestjs/common/constants';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { StationMessagePrismaRepository } from '../src/modules/foundation/messages/station-message.prisma-repository';

type Row = { id: string; userId: string; type: string; title: string; summary: string; relatedType: string; relatedId: string; readAt: Date | null; createdAt: Date };

function createFakePrisma() {
  const rows: Row[] = [];
  return {
    stationMessage: {
      findMany: async ({ where }: { where: { userId: string } }) => rows.filter((row) => row.userId === where.userId).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
      count: async ({ where }: { where: { userId: string; readAt: null } }) => rows.filter((row) => row.userId === where.userId && row.readAt === where.readAt).length,
      findFirst: async ({ where }: { where: { id: string; userId: string } }) => rows.find((row) => row.id === where.id && row.userId === where.userId) ?? null,
      update: async ({ where, data }: { where: { id: string }; data: { readAt: Date } }) => {
        const row = rows.find((item) => item.id === where.id)!;
        row.readAt = data.readAt;
        return row;
      },
      updateMany: async ({ where, data }: { where: { userId: string; readAt: null }; data: { readAt: Date } }) => {
        const targets = rows.filter((row) => row.userId === where.userId && row.readAt === where.readAt);
        targets.forEach((row) => { row.readAt = data.readAt; });
        return { count: targets.length };
      },
      create: async ({ data }: { data: Omit<Row, 'id' | 'createdAt'> & { userId: string } }) => {
        const row = { ...data, id: `persisted-${rows.length + 1}`, createdAt: new Date() } as Row;
        rows.push(row);
        return row;
      },
    },
  };
}

async function run() {
  assert.equal(
    Reflect.getMetadata(SELF_DECLARED_DEPS_METADATA, StationMessagePrismaRepository)?.find(
      (dependency: { index: number }) => dependency.index === 0,
    )?.param,
    PrismaService,
    'Nest must receive an explicit PrismaService injection token',
  );

  const fakePrisma = createFakePrisma();
  const firstRepository = new StationMessagePrismaRepository(fakePrisma as never);
  const created = await firstRepository.add({ userId: 'user-persisted', type: 'system', title: '持久化消息', summary: '测试消息', relatedType: 'system', relatedId: 'system-1' });
  const restartedRepository = new StationMessagePrismaRepository(fakePrisma as never);

  assert.equal((await restartedRepository.list('user-persisted'))[0]?.messageId, created.messageId);
  assert.equal(await restartedRepository.unreadCount('user-persisted'), 1);
  await restartedRepository.markRead('user-persisted', created.messageId);
  assert.equal(await restartedRepository.unreadCount('user-persisted'), 0);
  await restartedRepository.add({ userId: 'user-persisted', type: 'system', title: '第二条', summary: '测试消息', relatedType: 'system', relatedId: 'system-2' });
  assert.equal(await restartedRepository.markAllRead('user-persisted'), 1);
  assert.equal(await restartedRepository.unreadCount('user-persisted'), 0);
  console.log('station message prisma persistence contract passed');
}

if (process.argv[1]?.endsWith('station-message-prisma-persistence-contract.test.ts')) void run();
