'use client';

import { Card, Form } from 'antd';
import type { FormProps } from 'antd';
import type { CSSProperties, ReactNode } from 'react';

type SearchCardGridLayout = {
  columns: 2 | 3 | 4 | 5;
};

type SearchCardProps<Values = unknown> = {
  children: ReactNode;
  cardClassName?: string;
  formClassName?: string;
  formProps?: FormProps<Values>;
  gridLayout?: SearchCardGridLayout;
  rowClassName?: string;
};

export function SearchCard<Values = unknown>({
  children,
  cardClassName = 'admin-filter-section-card',
  formClassName,
  formProps,
  gridLayout,
  rowClassName = 'admin-list-filter-row',
}: SearchCardProps<Values>) {
  const { className: formPropsClassName, ...restFormProps } = formProps ?? {};
  const mergedFormClassName = [formClassName, formPropsClassName].filter(Boolean).join(' ') || undefined;
  const mergedRowClassName = [rowClassName, gridLayout ? 'admin-search-filter-grid' : undefined]
    .filter(Boolean)
    .join(' ');
  const rowStyle = gridLayout
    ? ({ '--admin-search-filter-columns': gridLayout.columns } as CSSProperties)
    : undefined;

  return (
    <Card className={cardClassName}>
      <Form layout="vertical" {...restFormProps} className={mergedFormClassName}>
        <div className={mergedRowClassName} style={rowStyle}>
          {children}
        </div>
      </Form>
    </Card>
  );
}

export function FilterCard({
  children,
  gridLayout,
}: {
  children: ReactNode;
  gridLayout?: SearchCardGridLayout;
}) {
  return (
    <SearchCard
      cardClassName="admin-filter-card"
      formProps={{ layout: 'inline' }}
      gridLayout={gridLayout}
      rowClassName="admin-filter-form"
    >
      {children}
    </SearchCard>
  );
}
