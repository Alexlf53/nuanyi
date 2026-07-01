import { ENTERPRISE_COUNT_TABS_CLASS_NAME } from './enterprise-count-tabs';

if (ENTERPRISE_COUNT_TABS_CLASS_NAME !== 'enterprise-count-tabs') {
  throw new Error('Enterprise count tabs class name must stay stable for shared tab styling.');
}

if (!ENTERPRISE_COUNT_TABS_CLASS_NAME.startsWith('enterprise-')) {
  throw new Error('Enterprise count tabs class name must stay within enterprise shared component namespace.');
}
