import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';

export interface AdminSessionScope {
  accountId: string;
}

@Injectable()
export class AdminSessionService {
  resolve(headers: { accountId?: string }): AdminSessionScope {
    const accountId = headers.accountId?.trim();

    if (!accountId) {
      throw new UnauthorizedException('Admin session is required');
    }

    return { accountId };
  }

  assertReviewerScope(session: AdminSessionScope, requestedReviewerId?: string): void {
    if (requestedReviewerId?.trim() && requestedReviewerId.trim() !== session.accountId) {
      throw new ForbiddenException('Admin reviewer scope mismatch');
    }
  }
}
