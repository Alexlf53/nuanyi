import {
  ADMIN_TIME_FILTER_CLASS_NAME,
  ADMIN_TIME_PICKER_PLACEHOLDER,
  ADMIN_TIME_RANGE_PLACEHOLDER,
  timeRangePickerProps,
} from './admin-time-filter';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const adminSrcRoot = join(process.cwd(), 'src');
const sharedTimeFilterPath = join(
  adminSrcRoot,
  'features/platform-pages/shared/admin-time-filter.tsx',
);
const allowedTimeFilterFiles = new Set([
  relative(adminSrcRoot, sharedTimeFilterPath),
  relative(adminSrcRoot, join(adminSrcRoot, 'features/platform-pages/shared/time-filter.typecheck.ts')),
]);
const englishDatePlaceholders = [
  'Start date',
  'End date',
  'Select date',
  'Start time',
  'End time',
];

function collectSourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    const stat = statSync(path);

    if (stat.isDirectory()) {
      return collectSourceFiles(path);
    }

    return /\.(ts|tsx)$/.test(path) ? [path] : [];
  });
}

const sourceFiles = collectSourceFiles(adminSrcRoot);
const datePickerConsumers: string[] = [];

sourceFiles.forEach((file) => {
  const relativePath = relative(adminSrcRoot, file);
  const source = readFileSync(file, 'utf8');
  const usesDatePicker = source.includes('DatePicker') || source.includes('RangePicker');

  englishDatePlaceholders.forEach((placeholder) => {
    if (source.includes(placeholder)) {
      throw new Error(`Admin time filters must not use English placeholder "${placeholder}" in ${relativePath}.`);
    }
  });

  if (!usesDatePicker) {
    return;
  }

  datePickerConsumers.push(relativePath);

  if (!allowedTimeFilterFiles.has(relativePath)) {
    throw new Error(`Admin pages must consume shared time filter components instead of DatePicker directly: ${relativePath}.`);
  }
});

if (ADMIN_TIME_RANGE_PLACEHOLDER.join(',') !== '开始时间,结束时间') {
  throw new Error('Admin range time filter placeholder must stay 开始时间/结束时间.');
}

if (ADMIN_TIME_PICKER_PLACEHOLDER !== '请选择时间') {
  throw new Error('Admin single time filter placeholder must stay 请选择时间.');
}

if (timeRangePickerProps.className !== ADMIN_TIME_FILTER_CLASS_NAME) {
  throw new Error('Admin range time filter must keep the shared width/style class.');
}

if (!datePickerConsumers.includes('features/platform-pages/shared/admin-time-filter.tsx')) {
  throw new Error('Admin time filter shared component must be the only DatePicker entry point.');
}
