import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();
const sourceRoot = path.join(workspaceRoot, 'src');
const allowedDatePickerFiles = new Set([
  path.join(sourceRoot, 'features/enterprise-pages/filters/enterprise-time-filter.tsx'),
]);

const forbiddenPlaceholderTokens = [
  'Start date',
  'End date',
  'Select date',
  'Start time',
  'End time',
];

const datePickerImportPattern = /\b(DatePicker|RangePicker)\b/;
const directDatePickerUsagePattern = /<\s*(DatePicker|RangePicker)\b|DatePicker\.RangePicker\b/;
const antdDatePickerImportPattern =
  /from\s+['"]antd(?:\/es\/date-picker)?['"][\s\S]{0,120}\b(DatePicker|RangePicker)\b|import\s*\{[^}]*\b(DatePicker|RangePicker)\b[^}]*\}\s*from\s*['"]antd['"]/;

const violations = [];

for (const filePath of walkSourceFiles(sourceRoot)) {
  const fileContent = fs.readFileSync(filePath, 'utf8');
  const relativePath = path.relative(workspaceRoot, filePath);

  for (const token of forbiddenPlaceholderTokens) {
    if (fileContent.includes(token)) {
      violations.push(`${relativePath}: forbidden English time placeholder "${token}"`);
    }
  }

  if (allowedDatePickerFiles.has(filePath)) {
    continue;
  }

  if (!datePickerImportPattern.test(fileContent)) {
    continue;
  }

  if (antdDatePickerImportPattern.test(fileContent) || directDatePickerUsagePattern.test(fileContent)) {
    violations.push(
      `${relativePath}: use EnterpriseDateFilter / EnterpriseTimeRangeFilter instead of direct DatePicker or RangePicker usage.`,
    );
  }
}

if (violations.length > 0) {
  console.error('Enterprise time filter standard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise time filter standard guard passed.');

function walkSourceFiles(directoryPath) {
  const entries = fs.readdirSync(directoryPath, { withFileTypes: true });
  const filePaths = [];

  for (const entry of entries) {
    const entryPath = path.join(directoryPath, entry.name);

    if (entry.isDirectory()) {
      filePaths.push(...walkSourceFiles(entryPath));
      continue;
    }

    if (entry.isFile() && (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx'))) {
      filePaths.push(entryPath);
    }
  }

  return filePaths;
}
