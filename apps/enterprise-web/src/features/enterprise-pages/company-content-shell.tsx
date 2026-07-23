'use client';

import { Card } from 'antd';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

export const companyContentSections = [
  { key: '/company/work-schedule', label: '工作时间' },
  { key: '/company/benefits', label: '福利待遇' },
  { key: '/company/introduction', label: '公司介绍' },
  { key: '/company/album', label: '公司相册' },
  { key: '/company/talent-development', label: '人才发展' },
] as const;

interface CompanyContentShellProps {
  activePath: (typeof companyContentSections)[number]['key'];
  children: ReactNode;
}

export function CompanyContentShell({ activePath, children }: CompanyContentShellProps) {
  const router = useRouter();

  return (
    <div className="enterprise-page-stack enterprise-company-homepage-layout">
      <Card className="enterprise-company-homepage-navigation" title="公司主页设置">
        <nav className="enterprise-company-content-nav" aria-label="公司主页设置">
          {companyContentSections.map((section) => {
            const isActive = section.key === activePath;
            return (
              <button
                key={section.key}
                type="button"
                className={`enterprise-company-content-nav-item${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => router.push(section.key)}
              >
                {section.label}
              </button>
            );
          })}
        </nav>
      </Card>
      <div className="enterprise-company-homepage-detail">{children}</div>
    </div>
  );
}
