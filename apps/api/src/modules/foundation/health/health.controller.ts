import { Controller, Get, Inject } from '@nestjs/common';

import { ApplicationStatus } from '@nuanyi/shared-kernel';
import { DiagnosticItem, DiagnosticRegistry, DIAGNOSTIC_REGISTRY } from '../diagnostics';

@Controller('health')
export class HealthController {
  constructor(
    @Inject(DIAGNOSTIC_REGISTRY)
    private readonly diagnostics: DiagnosticRegistry,
  ) {}

  @Get()
  async getHealth() {
    return {
      ok: true,
      service: 'nuanyi-api',
      sampleStatus: ApplicationStatus.Submitted,
      diagnostics: await this.collectDiagnostics(),
    };
  }

  private async collectDiagnostics(): Promise<DiagnosticItem[]> {
    try {
      return await this.diagnostics.collect();
    } catch {
      return [
        {
          key: 'foundation.diagnostics',
          status: 'degraded',
          details: {
            reason: 'diagnostics collect failed',
          },
        },
      ];
    }
  }
}
