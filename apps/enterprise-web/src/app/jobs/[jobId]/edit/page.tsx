import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { EnterpriseJobPublishPage } from '../../../../features/enterprise-pages/jobs/job-publish-page';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default async function EditJobPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const { jobId } = await params;

  return (
    <ProtectedEnterprisePage
      activeHref="/jobs"
      pageTitle="编辑职位"
      requiredPermission={EnterprisePermissionCode.JobView}
    >
      {(session) => <EnterpriseJobPublishPage jobId={jobId} mode="edit" session={session} />}
    </ProtectedEnterprisePage>
  );
}
