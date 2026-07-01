'use client';

import { Tabs } from 'antd';
import type { ComponentProps, ReactNode } from 'react';

export interface EnterpriseCountTabItem {
  key: string;
  label: string;
  count?: number;
  children?: ReactNode;
  disabled?: boolean;
}

type EnterpriseCountTabsProps = Omit<ComponentProps<typeof Tabs>, 'items'> & {
  items: EnterpriseCountTabItem[];
};

export const ENTERPRISE_COUNT_TABS_CLASS_NAME = 'enterprise-count-tabs';

export function EnterpriseCountTabs({ className, items, ...props }: EnterpriseCountTabsProps) {
  return (
    <Tabs
      {...props}
      className={[ENTERPRISE_COUNT_TABS_CLASS_NAME, className].filter(Boolean).join(' ')}
      items={items.map((item) => ({
        key: item.key,
        disabled: item.disabled,
        children: item.children,
        label: (
          <span className="enterprise-count-tabs-label">
            <span className="enterprise-count-tabs-text">{item.label}</span>
            {typeof item.count === 'number' ? (
              <span className="enterprise-count-tabs-count" aria-label={`${item.label}数量 ${item.count}`}>
                {item.count}
              </span>
            ) : null}
          </span>
        ),
      }))}
    />
  );
}
