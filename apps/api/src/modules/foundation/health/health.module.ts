import { Module } from '@nestjs/common';

import { DiagnosticsModule } from '../diagnostics';
import { HealthController } from './health.controller';

@Module({
  imports: [DiagnosticsModule],
  controllers: [HealthController]
})
export class HealthModule {}
