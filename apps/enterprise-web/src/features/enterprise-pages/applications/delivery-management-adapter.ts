import { type EnterpriseSession } from '@nuanyi/shared-kernel';

import type {
  DeliveryListQuery,
  DeliveryListResult,
  DeliveryDetailRecord,
  DeliveryRecord,
  EnterpriseDeliverySessionContext,
} from './delivery-contract';
import {
  ensureEnterpriseDeliverySessionContext,
  getEnterpriseDeliveryFromApi,
  listEnterpriseDeliveriesFromApi,
  revealEnterpriseDeliveryContact,
} from './delivery-api-client';

export type {
  DeliveryActionFeedback,
  DeliveryInterviewInviteFormValues,
  DeliveryInterviewMethod,
  DeliveryActionState,
  DeliveryActionType,
  DeliveryDetailRecord,
  DeliveryListQuery,
  DeliveryListResult,
  DeliveryRecord,
  DeliveryRecordInterviewState,
  DeliveryStatus,
  EnterpriseDeliverySessionContext,
  VisibleDeliveryStatus,
} from './delivery-contract';
export {
  deliveryResumeFieldLabels,
  deliveryStatusMeta,
  deliveryWorkYearsOptions,
  deliveryHighestEducationOptions,
  getVisibleDeliveryStatuses,
  getDeliveryDisplayStatus,
  resolveDeliveryStatusMeta,
  getDeliveryStatusNote,
  getDeliveryActionAvailability,
  getInterviewStatusLabelForDisplay,
  getDeliveryInterviewStateForDisplay,
} from './delivery-policy';
export {
  mapEnterpriseApplicationDtoForTypecheck,
  normalizeDeliveryHighestEducation,
  normalizeDeliveryWorkYears,
} from './delivery-mapper';
export {
  buildEnterpriseDeliveryApiListQuery,
} from './delivery-api-client';
export {
  buildDeliveryActionRequest,
  deliveryActionReadinessCopy,
  getDeliveryActionRefreshWarningMessage,
  getDeliveryActionRequestPath,
  getDeliveryActionSuccessMessage,
  prepareEnterpriseDeliveryAction,
} from './delivery-actions';

export function createEnterpriseDeliverySessionContext(session: EnterpriseSession): EnterpriseDeliverySessionContext {
  return {
    companyId: session.company.id,
    accountId: session.account.id,
  };
}

export async function listEnterpriseDeliveries(
  query: DeliveryListQuery = {},
  sessionContext?: EnterpriseDeliverySessionContext,
): Promise<DeliveryListResult> {
  ensureEnterpriseDeliverySessionContext(sessionContext);
  return listEnterpriseDeliveriesFromApi(query, sessionContext);
}

export async function getEnterpriseDelivery(
  deliveryId: string,
  sessionContext?: EnterpriseDeliverySessionContext,
): Promise<DeliveryDetailRecord> {
  ensureEnterpriseDeliverySessionContext(sessionContext);
  return getEnterpriseDeliveryFromApi(deliveryId, sessionContext);
}

export async function revealEnterpriseDeliveryContactValue(
  candidateId: string,
  field: 'mobile' | 'wechat',
  sessionContext?: EnterpriseDeliverySessionContext,
): Promise<string> {
  ensureEnterpriseDeliverySessionContext(sessionContext);
  return revealEnterpriseDeliveryContact(candidateId, field, sessionContext);
}
