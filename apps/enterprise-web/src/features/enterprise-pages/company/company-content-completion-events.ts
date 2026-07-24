const companyContentCompletionChangedEvent = 'enterprise-company-content-completion-changed';

export type CompanyContentCompletionSection = 'work-schedule' | 'benefits' | 'introduction' | 'album' | 'talent-development';

export function notifyCompanyContentCompletionChanged(section: CompanyContentCompletionSection) {
  window.dispatchEvent(new CustomEvent<CompanyContentCompletionSection>(companyContentCompletionChangedEvent, { detail: section }));
}

export function subscribeCompanyContentCompletionChanged(listener: (section: CompanyContentCompletionSection) => void) {
  const handle = (event: Event) => listener((event as CustomEvent<CompanyContentCompletionSection>).detail);
  window.addEventListener(companyContentCompletionChangedEvent, handle);
  return () => window.removeEventListener(companyContentCompletionChangedEvent, handle);
}
