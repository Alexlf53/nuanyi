import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { EnterpriseJobPublishPage } from '../../../features/enterprise-pages/jobs/job-publish-page';
import { ProtectedEnterprisePage } from '../../../features/enterprise-shell/protected-page';

export default function NewJobPage() {
  return (
    <ProtectedEnterprisePage
      activeHref="/jobs"
      pageTitle="发布职位"
      requiredPermission={EnterprisePermissionCode.JobView}
    >
      {(session) => <EnterpriseJobPublishPage mode="create" session={session} />}
    </ProtectedEnterprisePage>
  );
}
