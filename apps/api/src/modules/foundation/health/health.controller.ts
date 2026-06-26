import { Controller, Get } from '@nestjs/common';

import { ApplicationStatus } from '@nuanyi/shared-kernel';

@Controller('health')
export class HealthController {
  @Get()
  getHealth() {
    return {
      ok: true,
      service: 'nuanyi-api',
      sampleStatus: ApplicationStatus.Submitted
    };
  }
}
