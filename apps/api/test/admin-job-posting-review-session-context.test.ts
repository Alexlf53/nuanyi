import assert from 'node:assert/strict';
import { JobStatus } from '@nuanyi/shared-kernel';
import { AdminJobPostingApplicationService } from '../src/modules/apps/admin/jobs/job-posting.application-service';
import { createRequestContext } from '../src/modules/foundation/auth/request-context';

const requestContext = createRequestContext({
  actor: {
    actorId: 'admin-account-1',
    actorType: 'platform_admin',
    accountId: 'admin-account-1',
  },
  source: 'admin',
  permissions: ['platform:audit:review'],
  roles: ['platform_admin'],
});

const session = {
  accountId: 'admin-account-1',
  actor: requestContext.actor,
  requestContext,
  roles: ['platform_admin'],
  permissions: ['platform:audit:review'],
};

const domainService = {
  usesPrismaRuntime: () => true,
  reviewRuntime: async (input: { auditTaskId: string; reviewerId: string }) => ({
    auditTaskId: input.auditTaskId,
    status: JobStatus.Approved,
  }),
} as never;

const adminSessionService = {
  fromRequestContext: (context: typeof requestContext) => {
    assert.equal(context, requestContext);
    return session;
  },
  resolve: () => {
    throw new Error('review must not synchronously resolve the persisted session');
  },
  assertReviewerScope: (resolvedSession: typeof session, reviewerId?: string) => {
    assert.equal(resolvedSession, session);
    assert.equal(reviewerId, 'admin-account-1');
  },
} as never;

const service = new AdminJobPostingApplicationService(domainService, adminSessionService);

void (async () => {
  const result = await service.review(
    'job-posting-audit-1',
    requestContext,
    { result: 'approved', reviewerId: 'admin-account-1' },
  );

  assert.equal(result?.status, JobStatus.Approved);
  console.log('admin job posting review uses RequestContext session: passed');
})();
