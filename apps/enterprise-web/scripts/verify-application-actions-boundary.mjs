import { readFileSync } from 'node:fs';

const boardPath = new URL('../src/features/enterprise-pages/applications-management-board.tsx', import.meta.url);
const adapterPath = new URL('../src/features/enterprise-pages/applications/delivery-management-adapter.ts', import.meta.url);

const boardSource = readFileSync(boardPath, 'utf8');
const adapterSource = readFileSync(adapterPath, 'utf8');

if (boardSource.includes('fetch(') || boardSource.includes('XMLHttpRequest')) {
  throw new Error('Applications page must not request enterprise application actions directly.');
}

if (boardSource.includes('/enterprise/applications/')) {
  throw new Error('Applications page must not hardcode enterprise application action URLs.');
}

if (boardSource.includes('getDeliveryActionAvailability(')) {
  throw new Error('Applications page must consume adapter-provided availableActions instead of recomputing action availability.');
}

if (!boardSource.includes('prepareEnterpriseDeliveryAction(')) {
  throw new Error('Applications page must trigger enterprise application actions through adapter helper.');
}

if (!adapterSource.includes('NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED')) {
  throw new Error('Delivery adapter must keep an explicit enterprise application action execution gate.');
}

if (!adapterSource.includes('buildDeliveryActionRequest(')) {
  throw new Error('Delivery adapter must centralize enterprise application action request construction.');
}

if (!adapterSource.includes('availableActions?: EnterpriseApplicationAvailableActionDto[]')) {
  throw new Error('Delivery adapter must keep compatible API availableActions DTO mapping.');
}

console.log('Enterprise application action boundary guard passed.');
