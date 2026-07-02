'use client';

import { Card, Space, Tag, Typography } from 'antd';
import type { ReactNode } from 'react';

const { Link, Text } = Typography;

export type ReviewDetailFieldItem = {
  key: string;
  label: string;
  value: ReactNode;
  span?: 1 | 2;
};

export type ReviewDetailSection = {
  title: string;
  fields: ReviewDetailFieldItem[];
};

type ReviewDetailSectionsProps = {
  sections: ReviewDetailSection[];
  cardSize?: 'small' | 'default';
};

type ReviewDetailLinkStackProps = {
  title: ReactNode;
  href?: string;
  linkText: string;
};

export const REVIEW_DETAIL_DISPLAY_COMPONENT = 'ReviewDetailSections' as const;

export function renderReviewDetailEmpty(value: unknown, emptyText = '-') {
  return value === null || value === undefined || value === '' ? emptyText : String(value);
}

export function ReviewDetailTags({ tags, emptyText = '无' }: { tags: string[]; emptyText?: string }) {
  if (!tags.length) {
    return emptyText;
  }

  return (
    <Space size={[6, 6]} wrap>
      {tags.map((tag) => (
        <Tag key={tag}>{tag}</Tag>
      ))}
    </Space>
  );
}

export function ReviewDetailLinkStack({ title, href, linkText }: ReviewDetailLinkStackProps) {
  return (
    <Space orientation="vertical" size={2}>
      <Text strong>{title}</Text>
      {href ? (
        <Link href={href} target="_blank">
          {linkText}
        </Link>
      ) : null}
    </Space>
  );
}

export function ReviewDetailText({ children, preserveLineBreaks = false }: { children: ReactNode; preserveLineBreaks?: boolean }) {
  return (
    <div className={preserveLineBreaks ? 'admin-detail-text-prewrap' : undefined}>
      {renderReviewDetailEmpty(children)}
    </div>
  );
}

export function ReviewDetailSections({ sections, cardSize = 'default' }: ReviewDetailSectionsProps) {
  return (
    <div className="admin-detail-sections" data-review-detail-component={REVIEW_DETAIL_DISPLAY_COMPONENT}>
      {sections.map((section) => (
        <Card key={section.title} title={section.title} size={cardSize === 'default' ? undefined : cardSize}>
          <div className="admin-detail-field-grid">
            {section.fields.map((field) => (
              <div
                className={field.span === 2 ? 'admin-detail-field admin-detail-field-wide' : 'admin-detail-field'}
                key={field.key}
              >
                <Text type="secondary" className="admin-detail-field-label">
                  {field.label}
                </Text>
                <div className="admin-detail-field-value">
                  {field.value}
                </div>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
