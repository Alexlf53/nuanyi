import {
  LEAD_POOL_API_SOURCE,
  LEAD_POOL_SEARCH_TRIGGER,
  LEAD_POOL_TABLE_SCROLL_X,
  deliveryStatusLabelMap,
  leadPoolApi,
  leadSourceLabelMap,
  leadStatusLabelMap,
} from './lead-pool-api';

if (LEAD_POOL_API_SOURCE !== 'mock') {
  throw new Error('Lead pool first slice must stay mock-only until API contract is ready.');
}

if (LEAD_POOL_SEARCH_TRIGGER !== 'submit') {
  throw new Error('Lead pool search must only filter after Enter/query submit.');
}

if (LEAD_POOL_TABLE_SCROLL_X < 1200) {
  throw new Error('Lead pool table must keep horizontal scroll width for narrow screens.');
}

const requiredLeadStatuses = [
  'new',
  'pending_follow',
  'contacted',
  'waiting_company',
  'company_overdue',
  'completed',
] as const;

requiredLeadStatuses.forEach((status) => {
  if (!leadStatusLabelMap[status]) {
    throw new Error(`Lead pool status label is missing: ${status}`);
  }
});

const requiredDeliveryStatuses = [
  'delivered',
  'viewed',
  'processing',
  'matched',
  'not_matched',
  'interview_invited',
] as const;

requiredDeliveryStatuses.forEach((status) => {
  if (!deliveryStatusLabelMap[status]) {
    throw new Error(`Delivery status label is missing: ${status}`);
  }
});

const requiredSources = ['miniapp_delivery', 'platform_record', 'operation_recommend'] as const;
requiredSources.forEach((source) => {
  if (!leadSourceLabelMap[source]) {
    throw new Error(`Lead pool source label is missing: ${source}`);
  }
});

const rows = await leadPoolApi.list();

if (rows.length === 0) {
  throw new Error('Lead pool mock adapter must provide preview rows.');
}

if (!rows.every((row) => /^\d{3,4}\*{4}\d{4}$/.test(row.maskedMobile))) {
  throw new Error('Lead pool rows must only expose masked mobile numbers.');
}

const filteredRows = await leadPoolApi.list({ keyword: '王明' });
if (!filteredRows.every((row) => row.candidateName.includes('王明'))) {
  throw new Error('Lead pool mock adapter keyword filter must stay inside adapter boundary.');
}

const firstDetail = await leadPoolApi.detail(rows[0].leadId);
if (!firstDetail.resumeSummary.attachmentResume.includes('权限')) {
  throw new Error('Lead pool detail must describe attachment resume permission boundary.');
}
