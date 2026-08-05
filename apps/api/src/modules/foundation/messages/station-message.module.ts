import { Module } from '@nestjs/common';
import { StationMessageService } from './station-message.service';
import { StationMessageRepository } from './station-message.repository';
import { StationMessagePrismaRepository } from './station-message.prisma-repository';
import { PrismaService } from '../database/prisma.service';

@Module({
  providers: [
    StationMessageRepository,
    StationMessagePrismaRepository,
    {
      provide: StationMessageService,
      inject: [PrismaService, StationMessageRepository, StationMessagePrismaRepository],
      useFactory: (
        _prisma: PrismaService,
        inMemory: StationMessageRepository,
        persistent: StationMessagePrismaRepository,
      ) => {
        if (process.env.NODE_ENV === 'test' && process.env.NUNYI_API_PERSISTENCE_MODE === 'memory') {
          return new StationMessageService(inMemory);
        }
        if (!process.env.DATABASE_URL?.trim()) {
          throw new Error('Station message persistence requires DATABASE_URL outside tests');
        }
        return new StationMessageService(persistent);
      },
    },
  ],
  exports: [StationMessageService],
})
export class StationMessageModule {}
