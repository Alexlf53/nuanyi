import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { TalentKeywordSearchBoard } from '../../../features/enterprise-pages/talent-keyword-search/talent-keyword-search-board';
import { ProtectedEnterprisePage } from '../../../features/enterprise-shell/protected-page';

export default function CandidatesPage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.ApplicationView}>
      {(session) => <TalentKeywordSearchBoard session={session} />}
    </ProtectedEnterprisePage>
  );
}
