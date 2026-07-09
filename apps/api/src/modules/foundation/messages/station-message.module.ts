import { Module } from '@nestjs/common';
import { StationMessageService } from './station-message.service';
import { StationMessageRepository } from './station-message.repository';

@Module({
  providers: [
    StationMessageRepository,
    {
      provide: StationMessageService,
      inject: [StationMessageRepository],
      useFactory: (repository) => new StationMessageService(repository),
    },
  ],
  exports: [StationMessageService],
})
export class StationMessageModule {}
