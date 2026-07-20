'use client';

import { useEffect, useState } from 'react';
import type { EnterpriseSession } from '@nuanyi/shared-kernel';

import {
  createCompanyOnboardingSessionContext,
  getCompanyProfileLogoUrl,
  getCurrentCompanyProfile,
} from '../enterprise-pages/company/company-onboarding-api-adapter';
import { CompanyLogoAvatar } from './company-logo-avatar';

export function EnterpriseShellLogo({ session }: { session: EnterpriseSession }) {
  const [logoUrl, setLogoUrl] = useState<string>();

  useEffect(() => {
    let active = true;

    void getCurrentCompanyProfile(createCompanyOnboardingSessionContext(session))
      .then((profile) => {
        if (active) {
          setLogoUrl(getCompanyProfileLogoUrl(profile));
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [session]);

  return (
    <CompanyLogoAvatar
      companyName={session.company.name}
      shortName={session.company.shortName}
      src={logoUrl}
      size={32}
    />
  );
}
