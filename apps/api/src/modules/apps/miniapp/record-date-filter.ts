import { BadRequestException } from '@nestjs/common';
import type { DateRangeQuery } from '@nuanyi/shared-kernel';

export function parseMiniappRecordDateRange(query: DateRangeQuery): DateRangeQuery {
  const startDate = parseDate(query.startDate);
  const endDate = parseDate(query.endDate);
  if (startDate && endDate && startDate > endDate) throw invalidDateRange();
  return { startDate, endDate };
}

function parseDate(value: string | undefined): string | undefined {
  if (value === undefined || value === '') return undefined;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw invalidDateRange();
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw invalidDateRange();
  return value;
}

function invalidDateRange(): BadRequestException {
  return new BadRequestException({ success: false, error: { code: 'MINIAPP_RECORD_DATE_RANGE_INVALID', message: '日期范围无效' } });
}
