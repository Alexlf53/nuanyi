import { ApplicationStatus, InterviewStatus } from '@nuanyi/shared-kernel';
import {
  isResumeMatchingSlaOverdue,
  leadPoolWorkflowStatuses,
  leadStatusBadgeMetaMap,
  leadStatusLabelMap,
  mapApplicationLeadForDisplay,
} from './lead-pool-api';
import { readFileSync } from 'node:fs';

const contractSource = readFileSync(new URL('./lead-pool-contract.ts', import.meta.url), 'utf8');
const mapperSource = readFileSync(new URL('./lead-pool-mapper.ts', import.meta.url), 'utf8');
const pageSource = readFileSync(new URL('./leads-page.tsx', import.meta.url), 'utf8');

const expectedStatuses = ['pending_assignment', 'pending_follow', 'following', 'completed'] as const;
if (leadPoolWorkflowStatuses.join(',') !== expectedStatuses.join(',')) {
  throw new Error('Lead pool workflow statuses drifted.');
}
if (!contractSource.includes("export type LeadPoolStatus = 'pending_assignment' | 'pending_follow' | 'following' | 'completed';")) {
  throw new Error('Lead pool status contract must stay frozen to the MVP workflow.');
}
expectedStatuses.forEach((status) => {
  if (!leadStatusLabelMap[status] || !leadStatusBadgeMetaMap[status]) {
    throw new Error(`Lead pool status presentation is missing: ${status}.`);
  }
});

const mappedLead = mapApplicationLeadForDisplay({
  leadId: 'api-lead-1',
  applicationId: 'application-api-1',
  candidateName: '真实求职者',
  mobileMasked: '138****5678',
  idCardNumber: '310101199001010000',
  disabilityCertificateNumber: 'DISABILITY-PRIVATE',
  privateAttachmentUrl: 'https://private.example.com/resume.pdf',
  jobTitle: '行政文员',
  company: { companyName: '真实企业' },
  city: '上海市',
  leadStatus: 'pending_follow',
  applicationStatus: 'submitted',
  interviewStatus: 'pending_confirmation',
  statusDurationDays: 3,
  statusStartedAt: '2026-06-29T02:18:00.000Z',
  source: 'candidate_apply',
  appliedAt: '2026-07-01T01:18:00.000Z',
  latestUpdatedAt: '2026-07-01T02:18:00.000Z',
  assignedTo: '刘青',
  followUpRecords: [],
});

if (
  mappedLead.leadStatus !== 'pending_follow' ||
  mappedLead.applicationStatus !== ApplicationStatus.Submitted ||
  mappedLead.interviewStatus !== InterviewStatus.PendingConfirmation
) {
  throw new Error('Lead, application, and interview status layers must stay separate.');
}
if (!mappedLead.isResumeSlaOverdue || !isResumeMatchingSlaOverdue(ApplicationStatus.Submitted, 49)) {
  throw new Error('Resume SLA must remain a display flag rather than a lead status.');
}
if (isResumeMatchingSlaOverdue(ApplicationStatus.InterviewInvited, 72)) {
  throw new Error('Resume SLA must not leak into interview workflow states.');
}

const serializedLead = JSON.stringify(mappedLead);
if (serializedLead.includes('310101199001010000') || serializedLead.includes('DISABILITY-PRIVATE') || serializedLead.includes('private.example.com')) {
  throw new Error('Lead display model must not expose private candidate fields.');
}
if (mapperSource.includes('ContinueProcessing') || pageSource.includes('continue_processing')) {
  throw new Error('Enterprise processing state must not leak into platform lead workflow.');
}

console.log('lead pool status boundaries passed');
