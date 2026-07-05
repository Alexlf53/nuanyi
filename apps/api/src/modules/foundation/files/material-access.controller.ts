import { Controller, Get, Headers, Inject, Param } from '@nestjs/common';
import { AdminSessionService } from '../auth/admin-session.service';
import { MiniappSessionService } from '../auth/miniapp-session.service';
import { MaterialAccessService } from './material-access.service';

@Controller('materials')
export class MaterialAccessController {
  constructor(
    @Inject(MaterialAccessService)
    private readonly materialAccessService: MaterialAccessService,
    @Inject(AdminSessionService)
    private readonly adminSessionService: AdminSessionService,
    @Inject(MiniappSessionService)
    private readonly miniappSessionService: MiniappSessionService,
  ) {}

  @Get(':materialId/admin')
  async getForAdmin(
    @Param('materialId') materialId: string,
    @Headers('x-admin-session-account-id') accountId: string | undefined,
  ): Promise<never> {
    const session = this.adminSessionService.resolve({ accountId });

    return this.materialAccessService.resolveControlledRoute({
      materialId,
      actorId: session.accountId,
      actorType: 'platform_admin',
      source: 'admin',
    });
  }

  @Get(':materialId/miniapp')
  async getForMiniapp(
    @Param('materialId') materialId: string,
    @Headers('x-miniapp-session-user-id') userId: string | undefined,
  ): Promise<never> {
    const session = this.miniappSessionService.resolve({ userId });

    return this.materialAccessService.resolveControlledRoute({
      materialId,
      actorId: session.userId,
      actorType: 'miniapp_user',
      source: 'miniapp',
    });
  }
}
