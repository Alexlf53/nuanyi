import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';

export interface EnterpriseSessionScope {
  companyId: string;
  accountId: string | null;
}

@Injectable()
export class EnterpriseSessionService {
  resolve(headers: { companyId?: string; accountId?: string }): EnterpriseSessionScope {
    const companyId = headers.companyId?.trim();
    const accountId = headers.accountId?.trim();

    if (!companyId || !accountId) {
      throw new UnauthorizedException('Enterprise session is required');
    }

    return {
      companyId,
      accountId
    };
  }

  assertCompanyScope(session: EnterpriseSessionScope, requestedCompanyId?: string): void {
    if (requestedCompanyId?.trim() && requestedCompanyId.trim() !== session.companyId) {
      throw new ForbiddenException('Enterprise company scope mismatch');
    }
  }
}
