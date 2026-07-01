'use client';

import { DatePicker } from 'antd';
import type { RangePickerProps } from 'antd/es/date-picker';
import type { ComponentProps } from 'react';

export const ADMIN_TIME_RANGE_PLACEHOLDER: [string, string] = ['开始时间', '结束时间'];
export const ADMIN_TIME_PICKER_PLACEHOLDER = '请选择时间';
export const ADMIN_TIME_FILTER_CLASS_NAME = 'admin-time-range-filter';

export const timeRangePickerProps = {
  className: ADMIN_TIME_FILTER_CLASS_NAME,
  placeholder: ADMIN_TIME_RANGE_PLACEHOLDER,
} as const satisfies Pick<RangePickerProps, 'className' | 'placeholder'>;

type AdminTimeRangeFilterProps = Omit<
  ComponentProps<typeof DatePicker.RangePicker>,
  'className' | 'placeholder'
> & {
  className?: string;
};

export function AdminTimeRangeFilter({ className, ...props }: AdminTimeRangeFilterProps) {
  return (
    <DatePicker.RangePicker
      {...timeRangePickerProps}
      {...props}
      className={className ? `${ADMIN_TIME_FILTER_CLASS_NAME} ${className}` : ADMIN_TIME_FILTER_CLASS_NAME}
    />
  );
}
