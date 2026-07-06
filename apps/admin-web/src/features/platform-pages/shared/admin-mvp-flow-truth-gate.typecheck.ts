import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  leadPoolActionMatrix,
  leadPoolWorkflowStatuses,
} from '../leads/lead-pool-api';

const projectRoot = process.cwd();

const runtimePageFiles = {
  leadsPage: 'src/features/platform-pages/leads/leads-page.tsx',
  leadDetailPanel: 'src/features/platform-pages/leads/lead-pool-detail-panel.tsx',
  leadActionDialogs: 'src/features/platform-pages/leads/lead-pool-action-dialogs.tsx',
  companyAuditPage: 'src/features/platform-pages/audit/audit-page.tsx',
  jobAuditPage: 'src/features/platform-pages/audit/job-audit-page.tsx',
  disabilityAuditPage: 'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
} as const;

const supportFiles = {
  leadContract: 'src/features/platform-pages/leads/lead-pool-contract.ts',
  leadMeta: 'src/features/platform-pages/leads/lead-pool-meta.ts',
  leadMapper: 'src/features/platform-pages/leads/lead-pool-mapper.ts',
  leadTypecheck: 'src/features/platform-pages/leads/lead-pool.typecheck.ts',
  acceptanceGuard: 'src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts',
  rbacConsumptionGuard: 'src/features/platform-pages/shared/admin-rbac-consumption-readiness.typecheck.ts',
  realSessionGuard: 'src/features/platform-pages/shared/admin-real-session-rbac-readiness.typecheck.ts',
} as const;

const runtimeSources = Object.fromEntries(
  Object.entries(runtimePageFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof runtimePageFiles, string>;

const supportSources = Object.fromEntries(
  Object.entries(supportFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof supportFiles, string>;

const misleadingCompletionCopies = [
  '生产闭环',
  '完整闭环',
  '全量完成',
  '投递模块已完成',
  '面试模块已完成',
  '投递/面试模块已完成',
  '投递面试已完成',
  '全链路已完成',
  '完整投递流程',
  '完整面试流程',
] as const;

Object.entries(runtimeSources).forEach(([label, source]) => {
  misleadingCompletionCopies.forEach((forbiddenCopy) => {
    if (source.includes(forbiddenCopy)) {
      throw new Error(`${label} must not claim MVP flow completion in page copy: ${forbiddenCopy}`);
    }
  });
});

const runtimeDiagnosticsTokens = [
  'diagnostics',
  'runtimeEnforced',
  'gapMatrix',
  'scopedRead',
  'reviewerScope',
  'availableActions',
  'disabledReason',
] as const;

Object.entries(runtimeSources).forEach(([label, source]) => {
  runtimeDiagnosticsTokens.forEach((forbiddenToken) => {
    if (source.includes(forbiddenToken)) {
      throw new Error(`${label} must not control MVP flow UI with readiness/RBAC diagnostics: ${forbiddenToken}`);
    }
  });
});

const expectedLeadStatuses = ['pending_assignment', 'pending_follow', 'following', 'completed'] as const;

if (leadPoolWorkflowStatuses.join(',') !== expectedLeadStatuses.join(',')) {
  throw new Error('Lead pool truth gate: lead pool status set must stay as MVP lead workflow statuses only.');
}

if (JSON.stringify(leadPoolActionMatrix.completed) !== JSON.stringify(['view'])) {
  throw new Error('Lead pool truth gate: completed leads must stay view-only unless shared workflow/API contract changes.');
}

[
  'completionReason?: string',
  'LeadPoolCompletionReason',
].forEach((requiredToken) => {
  if (!supportSources.leadContract.includes(requiredToken)) {
    throw new Error(`Lead pool truth gate: completion reason must remain a field in contract: ${requiredToken}`);
  }
});

[
  '完单原因单独存储',
  'leadPoolCompletionReasonLabelMap',
].forEach((requiredToken) => {
  if (!supportSources.leadMeta.includes(requiredToken)) {
    throw new Error(`Lead pool truth gate: completion reason must stay outside main status meta: ${requiredToken}`);
  }
});

[
  'completionReason: detail.completionReason',
  'completionReason: lead.completionReason',
].forEach((requiredToken) => {
  if (!supportSources.leadMapper.includes(requiredToken)) {
    throw new Error(`Lead pool truth gate: mapper must preserve completion reason as a field: ${requiredToken}`);
  }
});

[
  'completed_reason',
  'completed_success',
  'interview_completed',
  'delivery_completed',
  'flow_completed',
].forEach((forbiddenStatusToken) => {
  [
    supportSources.leadContract,
    supportSources.leadMeta,
    supportSources.leadMapper,
    runtimeSources.leadsPage,
  ].forEach((source) => {
    if (source.includes(forbiddenStatusToken)) {
      throw new Error(`Lead pool truth gate: completion reason must not become a lead/application/interview status: ${forbiddenStatusToken}`);
    }
  });
});

[
  'Lead pool detail must keep resume matching state separate as applicationStatus.',
  'Lead pool detail must keep interview confirmation/result separate as interviewStatus.',
  'Lead pool completion reason must stay a field, not a status enum.',
].forEach((requiredGuardToken) => {
  if (!supportSources.leadTypecheck.includes(requiredGuardToken)) {
    throw new Error(`Lead pool truth gate: existing lead typecheck must keep status-layer guard: ${requiredGuardToken}`);
  }
});

[
  'lead pool MVP state boundary regressed',
  'disability certification real API token',
].forEach((requiredGuardToken) => {
  if (!supportSources.acceptanceGuard.includes(requiredGuardToken)) {
    throw new Error(`Admin acceptance guard must keep MVP flow boundary token: ${requiredGuardToken}`);
  }
});

[
  'diagnostics',
  'gapMatrix',
  'scopedRead',
].forEach((requiredGuardToken) => {
  if (
    !supportSources.rbacConsumptionGuard.includes(requiredGuardToken) ||
    !supportSources.realSessionGuard.includes(requiredGuardToken)
  ) {
    throw new Error(`RBAC/readiness guards must continue blocking diagnostics-driven UI: ${requiredGuardToken}`);
  }
});
