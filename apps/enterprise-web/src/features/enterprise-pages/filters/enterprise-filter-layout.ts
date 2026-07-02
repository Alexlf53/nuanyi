export const ENTERPRISE_FILTER_FORM_CLASS_NAME = 'enterprise-filter-form';
export const ENTERPRISE_FILTER_GRID_CLASS_NAME = 'enterprise-filter-grid';
export const ENTERPRISE_FILTER_ITEM_CLASS_NAME = 'enterprise-filter-item';
export const ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME = 'enterprise-filter-item-wide';
export const ENTERPRISE_FILTER_ACTIONS_CLASS_NAME = 'enterprise-filter-actions';
export const ENTERPRISE_TAB_ACTION_BAR_CLASS_NAME = 'enterprise-tab-action-bar';
export const ENTERPRISE_TAB_ACTION_PRIMARY_CLASS_NAME = 'enterprise-tab-action-primary';

export function joinEnterpriseFilterClassNames(...classNames: Array<string | undefined | false>) {
  return classNames.filter(Boolean).join(' ');
}
