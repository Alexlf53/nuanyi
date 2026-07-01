'use client';

import type { ComponentProps } from 'react';
import { DatePicker } from 'antd';

export const ENTERPRISE_TIME_FILTER_FIELD_MAX_WIDTH = 280;
export const ENTERPRISE_TIME_FILTER_FIELD_STYLE = {
  width: '100%',
  maxWidth: ENTERPRISE_TIME_FILTER_FIELD_MAX_WIDTH,
} as const;

export const ENTERPRISE_TIME_FILTER_CLASS_NAME = 'enterprise-time-filter';
export const ENTERPRISE_TIME_RANGE_PLACEHOLDER = ['开始时间', '结束时间'] as const;
export const ENTERPRISE_DATE_PLACEHOLDER = '请选择时间';

type EnterpriseDateFilterProps = Omit<ComponentProps<typeof DatePicker>, 'placeholder' | 'style'>;
type EnterpriseTimeRangeFilterProps = Omit<ComponentProps<typeof DatePicker.RangePicker>, 'placeholder' | 'style'>;

function joinClassNames(...classNames: Array<string | undefined>): string {
  return classNames.filter(Boolean).join(' ');
}

export function EnterpriseDateFilter({ className, ...props }: EnterpriseDateFilterProps) {
  return (
    <DatePicker
      {...props}
      className={joinClassNames(ENTERPRISE_TIME_FILTER_CLASS_NAME, className)}
      placeholder={ENTERPRISE_DATE_PLACEHOLDER}
    />
  );
}

export function EnterpriseTimeRangeFilter({ className, ...props }: EnterpriseTimeRangeFilterProps) {
  return (
    <DatePicker.RangePicker
      {...props}
      className={joinClassNames(ENTERPRISE_TIME_FILTER_CLASS_NAME, className)}
      placeholder={[...ENTERPRISE_TIME_RANGE_PLACEHOLDER]}
    />
  );
}
