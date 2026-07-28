'use client';

import { companyAlbumDisplayMeta, type CompanyProfileContentDto } from '@nuanyi/shared-kernel';
import { Card } from 'antd';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { listCompanyAlbum } from './company/company-album-api-adapter';
import { subscribeCompanyContentCompletionChanged, type CompanyContentCompletionSection } from './company/company-content-completion-events';
import { getCompanyProfileContent } from './company/company-profile-content-api-adapter';

export const companyContentSections = [
  { key: '/company/work-schedule', label: '工作时间' },
  { key: '/company/benefits', label: '福利待遇' },
  { key: '/company/introduction', label: '公司介绍' },
  { key: '/company/album', label: '公司相册' },
  { key: '/company/talent-development', label: '人才发展' },
] as const;

type CompanyContentPath = (typeof companyContentSections)[number]['key'];

interface CompletionCount {
  completed: number;
  total: number;
}

type CompanyContentCompletion = Record<CompanyContentPath, CompletionCount>;

const completionSectionPath: Record<CompanyContentCompletionSection, CompanyContentPath> = {
  'work-schedule': '/company/work-schedule',
  benefits: '/company/benefits',
  introduction: '/company/introduction',
  album: '/company/album',
  'talent-development': '/company/talent-development',
};

let cachedCompletion: CompanyContentCompletion | undefined;

function hasText(value: string | null | undefined) {
  return Boolean(value?.trim());
}

function buildCompanyContentCompletion(content: CompanyProfileContentDto, albumCount: number): CompanyContentCompletion {
  const workSchedule = content.workSchedule;
  const introduction = content.introduction;
  const talentDevelopment = content.talentDevelopment;
  return {
    '/company/work-schedule': {
      completed: Number(Boolean(workSchedule?.workStartTime && workSchedule?.workEndTime)) + Number(Boolean(workSchedule?.overtimePolicy)) + Number(Boolean(workSchedule?.restSchedule)),
      total: 3,
    },
    '/company/benefits': { completed: Number(content.benefitCodes.length > 0), total: 1 },
    '/company/introduction': {
      completed: [content.address, introduction?.tagline, introduction?.overview, introduction?.history, introduction?.honors, introduction?.culture].filter(hasText).length,
      total: 6,
    },
    '/company/album': { completed: Math.min(albumCount, companyAlbumDisplayMeta.maxItems), total: companyAlbumDisplayMeta.maxItems },
    '/company/talent-development': {
      completed: Number((talentDevelopment?.promotionCodes.length ?? 0) > 0) + Number((talentDevelopment?.incentiveCodes.length ?? 0) > 0) + Number((talentDevelopment?.trainingCodes.length ?? 0) > 0) + Number(hasText(talentDevelopment?.moreInfo)),
      total: 4,
    },
  };
}

interface CompanyContentShellProps {
  activePath: (typeof companyContentSections)[number]['key'];
  children: ReactNode;
}

export function CompanyContentShell({ activePath, children }: CompanyContentShellProps) {
  const router = useRouter();
  const [completion, setCompletion] = useState<CompanyContentCompletion | undefined>(cachedCompletion);

  useEffect(() => {
    let active = true;
    const applyCompletion = (next: CompanyContentCompletion) => {
      cachedCompletion = next;
      if (active) setCompletion(next);
    };
    const refreshCurrentCompletion = (section: CompanyContentCompletionSection) => {
      void (async () => {
        try {
          const path = completionSectionPath[section];
          if (section === 'album') {
            const album = await listCompanyAlbum();
            if (!cachedCompletion) return;
            applyCompletion({
              ...cachedCompletion,
              [path]: { completed: Math.min(album.items.length, companyAlbumDisplayMeta.maxItems), total: companyAlbumDisplayMeta.maxItems },
            });
            return;
          }
          const content = await getCompanyProfileContent();
          if (!cachedCompletion) return;
          const next = buildCompanyContentCompletion(content, cachedCompletion['/company/album'].completed);
          applyCompletion({ ...cachedCompletion, [path]: next[path] });
        } catch {
          // The saved page already owns the error feedback; keep other menu statuses stable.
        }
      })();
    };
    if (!cachedCompletion) {
      void Promise.all([getCompanyProfileContent(), listCompanyAlbum()])
        .then(([content, album]) => applyCompletion(buildCompanyContentCompletion(content, album.items.length)))
        .catch(() => undefined);
    }
    const unsubscribe = subscribeCompanyContentCompletionChanged(refreshCurrentCompletion);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return (
    <div className="enterprise-page-stack enterprise-company-homepage-layout">
      <Card className="enterprise-company-homepage-navigation" title="公司主页设置">
        <nav className="enterprise-company-content-nav" aria-label="公司主页设置">
          {companyContentSections.map((section) => {
            const isActive = section.key === activePath;
            const count = completion?.[section.key];
            const isComplete = count?.completed === count?.total;
            const completionLabel = count ? isComplete ? '已完善' : '待完善' : undefined;
            return (
              <button
                key={section.key}
                type="button"
                className={`enterprise-company-content-nav-item${isActive ? ' is-active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => router.push(section.key)}
              >
                <span>{section.label}</span>
                {completionLabel ? <span className="enterprise-company-content-nav-progress">{completionLabel}</span> : null}
              </button>
            );
          })}
        </nav>
      </Card>
      <div className="enterprise-company-homepage-detail">{children}</div>
    </div>
  );
}
