import { Controller, Get } from '@nestjs/common';
import { ok } from '../../../../common/dto/api-response.dto';
import { EnterpriseRbacApplicationService } from './rbac.application-service';

@Controller('enterprise')
export class EnterpriseRbacController {
  constructor(private readonly applicationService: EnterpriseRbacApplicationService) {}

  @Get('accounts')
  listAccounts() {
    return ok(this.applicationService.listAccounts());
  }

  @Get('roles')
  listRoles() {
    return ok(this.applicationService.listRoles());
  }
}
