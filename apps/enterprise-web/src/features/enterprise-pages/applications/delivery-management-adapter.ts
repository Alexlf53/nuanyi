import { type EnterpriseSession } from '@nuanyi/shared-kernel';

import type {
  DeliveryListQuery,
  DeliveryListResult,
  DeliveryRecord,
  EnterpriseDeliverySessionContext,
} from './delivery-contract';
import {
  getMockDeliveryRecord,
  listMockDeliveries,
} from './delivery-mock';
import {
  ensureEnterpriseDeliverySessionContext,
  getDeliveryApiSource,
  getEnterpriseDeliveryFromApi,
  listEnterpriseDeliveriesFromApi,
} from './delivery-api-client';

export type {
  DeliveryActionFeedback,
  DeliveryInterviewInviteFormValues,
  DeliveryActionState,
  DeliveryActionType,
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
  deliveryActionEnabledEnvKey,
  deliveryActionReadinessCopy,
  getDeliveryActionExecutionReadiness,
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
  if (getDeliveryApiSource() === 'api') {
    ensureEnterpriseDeliverySessionContext(sessionContext);
    return listEnterpriseDeliveriesFromApi(query, sessionContext);
  }

  return listMockDeliveries(query);
}

export async function getEnterpriseDelivery(
  deliveryId: string,
  sessionContext?: EnterpriseDeliverySessionContext,
): Promise<DeliveryRecord> {
  if (getDeliveryApiSource() === 'api') {
    ensureEnterpriseDeliverySessionContext(sessionContext);
    return getEnterpriseDeliveryFromApi(deliveryId, sessionContext);
  }

  return getMockDeliveryRecord(deliveryId);
}
