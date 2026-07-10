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
      useFactory: (prisma, inMemory, persistent) => new StationMessageService(process.env.DATABASE_URL ? persistent : inMemory),
    },
  ],
  exports: [StationMessageService],
})
export class StationMessageModule {}
