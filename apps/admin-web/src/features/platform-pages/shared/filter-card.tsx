'use client';

import { Card, Form } from 'antd';
import type { FormProps } from 'antd';
import type { ReactNode } from 'react';

type SearchCardProps<Values = unknown> = {
  children: ReactNode;
  cardClassName?: string;
  formClassName?: string;
  formProps?: FormProps<Values>;
  rowClassName?: string;
};

export function SearchCard<Values = unknown>({
  children,
  cardClassName = 'admin-filter-section-card',
  formClassName,
  formProps,
  rowClassName = 'admin-list-filter-row',
}: SearchCardProps<Values>) {
  const { className: formPropsClassName, ...restFormProps } = formProps ?? {};
  const mergedFormClassName = [formClassName, formPropsClassName].filter(Boolean).join(' ') || undefined;

  return (
    <Card className={cardClassName}>
      <Form layout="vertical" {...restFormProps} className={mergedFormClassName}>
        <div className={rowClassName}>
          {children}
        </div>
      </Form>
    </Card>
  );
}

export function FilterCard({ children }: { children: ReactNode }) {
  return (
    <SearchCard
      cardClassName="admin-filter-card"
      formProps={{ layout: 'inline' }}
      rowClassName="admin-filter-form"
    >
      {children}
    </SearchCard>
  );
}
