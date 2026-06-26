export enum AuditType {
  DisabilityCertificate = 'disability_certificate',
  CompanyOnboarding = 'company_onboarding',
  JobPosting = 'job_posting',
}

export enum AuditStatus {
  Submitted = 'submitted',
  ThirdPartyPending = 'third_party_pending',
  ThirdPartyPassed = 'third_party_passed',
  ThirdPartyFailed = 'third_party_failed',
  PlatformPending = 'platform_pending',
  Approved = 'approved',
  Rejected = 'rejected',
  RiskReview = 'risk_review',
}

export { AuditStatus as CompanyAuthStatus };
