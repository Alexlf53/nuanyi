import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const pageSource = readFileSync(
  join(process.cwd(), 'src/features/platform-pages/leads/leads-page.tsx'),
  'utf8',
);
const drawerSource = readFileSync(
  join(process.cwd(), 'src/features/platform-pages/leads/lead-pool-detail-drawer.tsx'),
  'utf8',
);

[
  'const [listReadError, setListReadError] = useState<string | null>(null);',
  'const [detailReadError, setDetailReadError] = useState<string | null>(null);',
  'const retryListRead = () => {',
  'const retryDetailRead = () => {',
  'onClick={retryListRead}',
].forEach((requiredToken) => {
  if (!pageSource.includes(requiredToken)) {
    throw new Error(`Lead runtime readback must provide retryable read errors: ${requiredToken}`);
  }
});

['readError', 'onRetry', 'onClick={onRetry}'].forEach((requiredToken) => {
  if (!drawerSource.includes(requiredToken)) {
    throw new Error(`Lead detail readback must provide retryable read errors: ${requiredToken}`);
  }
});

['setDetail(updatedLead)', 'setDetail(actionDetail)'].forEach((forbiddenToken) => {
  if (pageSource.includes(forbiddenToken)) {
    throw new Error(`Lead runtime readback must not locally write action results: ${forbiddenToken}`);
  }
});
