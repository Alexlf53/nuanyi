import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const sourceFiles = {
  actionRenderer:
    'src/features/platform-pages/leads/lead-pool-action-renderer.tsx',
  leadsPage: 'src/features/platform-pages/leads/leads-page.tsx',
  actionButton: 'src/features/platform-pages/shared/admin-table-action-row.tsx',
  globalCss: 'src/app/globals.css',
} as const;

const sources = Object.fromEntries(
  Object.entries(sourceFiles).map(([key, file]) => [
    key,
    readFileSync(join(projectRoot, file), 'utf8'),
  ]),
) as Record<keyof typeof sourceFiles, string>;

[
  "context?: 'table' | 'detail'",
  "context = 'table'",
  "if (context === 'detail')",
  '查看',
  '跟进',
  '完单',
  'className="admin-lead-action-button"',
  'type="primary"',
  'disabled={isSubmitting}',
].forEach((requiredToken) => {
  if (!sources.actionRenderer.includes(requiredToken)) {
    throw new Error(`Lead action visual must keep ${requiredToken}.`);
  }
});

['查看详情', '标记完单', '代录'].forEach((forbiddenToken) => {
  if (sources.actionRenderer.includes(forbiddenToken)) {
    throw new Error(
      `Lead action renderer must not expose the legacy action copy: ${forbiddenToken}.`,
    );
  }
});

if (!sources.leadsPage.includes("renderLeadActions(detail, 'detail')")) {
  throw new Error(
    'Lead detail drawer must render actions in detail context to omit the duplicate view action.',
  );
}

[
  'className={className}',
  "type = 'link'",
  'type={type}',
  'loading={loading}',
  'disabled={disabled}',
  'danger={danger}',
].forEach((requiredToken) => {
  if (!sources.actionButton.includes(requiredToken)) {
    throw new Error(`Shared action button must preserve ${requiredToken}.`);
  }
});

[
  '.admin-lead-action-button',
  'min-width: 64px',
  'border-radius: 6px',
  'background: #f5f5f5',
  'background: var(--ant-color-primary)',
  ':has(.admin-lead-action-button)',
].forEach((requiredToken) => {
  if (!sources.globalCss.includes(requiredToken)) {
    throw new Error(
      `Lead action layout must keep ${requiredToken} to prevent compressed command buttons.`,
    );
  }
});
