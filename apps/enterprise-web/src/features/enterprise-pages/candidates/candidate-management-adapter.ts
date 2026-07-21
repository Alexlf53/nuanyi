import { type EnterpriseSession } from '@nuanyi/shared-kernel';

import type {
  CandidateListQuery,
  CandidateListResult,
  CandidateRecord,
  EnterpriseCandidateSessionContext,
} from './candidate-contract';
import {
  ensureEnterpriseCandidateSessionContext,
  getEnterpriseCandidateFromApi,
  listEnterpriseCandidatesFromApi,
} from './candidate-api-client';

export function createEnterpriseCandidateSessionContext(session: EnterpriseSession): EnterpriseCandidateSessionContext {
  return {
    companyId: session.company.id,
    accountId: session.account.id,
    companyName: session.company.name,
    companyAuthStatus: session.company.authStatus,
  };
}

export async function listEnterpriseCandidates(
  query: CandidateListQuery = {},
  sessionContext?: EnterpriseCandidateSessionContext,
): Promise<CandidateListResult> {
  ensureEnterpriseCandidateSessionContext(sessionContext);
  return listEnterpriseCandidatesFromApi(query, sessionContext);
}

export async function getEnterpriseCandidate(
  candidateId: string,
  sessionContext?: EnterpriseCandidateSessionContext,
): Promise<CandidateRecord> {
  ensureEnterpriseCandidateSessionContext(sessionContext);
  return getEnterpriseCandidateFromApi(candidateId, sessionContext);
}
