import { readFileSync } from 'node:fs';

const contractSource = readFileSync(new URL('./lead-pool-contract.ts', import.meta.url), 'utf8');
const mapperSource = readFileSync(new URL('./lead-pool-mapper.ts', import.meta.url), 'utf8');
const metaSource = readFileSync(new URL('./lead-pool-meta.ts', import.meta.url), 'utf8');
const pageSource = readFileSync(new URL('./leads-page.tsx', import.meta.url), 'utf8');

[
  "export type LeadPoolStatus = 'pending_assignment' | 'pending_follow' | 'following' | 'completed';",
  'export type DeliveryStatus = ApplicationStatus;',
  'export type LeadPoolInterviewStatus = InterviewStatus;',
].forEach((token) => {
  if (!contractSource.includes(token)) {
    throw new Error(`Lead pool contract token drifted: ${token}`);
  }
});

[
  "'pending_assignment'",
  "'pending_follow'",
  "'following'",
  "'completed'",
  'pending_assignment:',
  'pending_follow:',
  'following:',
  'completed:',
].forEach((token) => {
  if (!metaSource.includes(token)) {
    throw new Error(`Lead pool status meta token drifted: ${token}`);
  }
});

[
  'value === DeliveryLeadStatus.New',
  'value === DeliveryLeadStatus.PendingFollow',
  'value === DeliveryLeadStatus.ContactedUser',
  'value === DeliveryLeadStatus.Done',
  'return ApplicationStatus.Submitted;',
  'return ApplicationStatus.SuitablePendingInvite;',
  'return ApplicationStatus.NotSuitable;',
  'return undefined;',
  'applicationStatus === ApplicationStatus.Submitted || applicationStatus === ApplicationStatus.Viewed',
  'statusDurationHours > 48',
].forEach((token) => {
  if (!mapperSource.includes(token)) {
    throw new Error(`Lead pool mapper/status boundary drifted: ${token}`);
  }
});

[
  '310101199001010000',
  'DISABILITY-PRIVATE',
  'private.example.com',
  'ContinueProcessing',
  'continue_processing',
].forEach((forbiddenToken) => {
  if (mapperSource.includes(forbiddenToken) || pageSource.includes(forbiddenToken)) {
    throw new Error(`Lead pool status boundary regressed: ${forbiddenToken}`);
  }
});

console.log('lead pool status boundaries passed');
