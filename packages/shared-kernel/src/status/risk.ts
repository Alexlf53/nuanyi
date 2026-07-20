export enum RiskLevel {
  None = 'none',
  Low = 'low',
  High = 'high',
}

export enum RiskAction {
  Tag = 'tag',
  Block = 'block',
  Review = 'review',
  Allow = 'allow',
  Blacklist = 'blacklist',
}

export enum RiskObjectType {
  Account = 'account',
  Company = 'company',
  Job = 'job',
  Application = 'application',
  Resume = 'resume',
  DisabilityCertification = 'disability_certification',
}

export enum RiskScenario {
  IdentityMismatch = 'identity_mismatch',
  DuplicateSubmission = 'duplicate_submission',
  ProhibitedContent = 'prohibited_content',
  BlacklistHit = 'blacklist_hit',
  ManualReport = 'manual_report',
}

export enum RiskStatus {
  Open = 'open',
  Processing = 'processing',
  Resolved = 'resolved',
  Dismissed = 'dismissed',
}

export enum RiskDispositionConclusion {
  Confirmed = 'confirmed',
  Dismissed = 'dismissed',
}
