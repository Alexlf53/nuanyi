import type { ReactNode } from 'react';
import type { TabsProps } from 'antd';
import { Tabs } from 'antd';

export type AdminTabItem<TKey extends string = string> = {
  key: TKey;
  label: string;
  count?: number;
};

export type AdminTabCountMap<TKey extends string> = Partial<Record<TKey, number>>;

export function withAdminTabCounts<TKey extends string>(
  items: Array<Omit<AdminTabItem<TKey>, 'count'>>,
  counts: AdminTabCountMap<TKey>,
): Array<AdminTabItem<TKey>> {
  return items.map((item) => ({
    ...item,
    count: counts[item.key] ?? 0,
  }));
}

type AdminTabCountLabelProps = {
  count?: number;
  label: string;
};

export function AdminTabCountLabel({ label, count }: AdminTabCountLabelProps) {
  return (
    <span className="admin-tab-label">
      <span>{label}</span>
      {typeof count === 'number' ? <span className="admin-tab-count">{count}</span> : null}
    </span>
  );
}

export function renderAdminTabLabel(label: string, count?: number) {
  return <AdminTabCountLabel label={label} count={count} />;
}

export function buildAdminTabItems<TKey extends string>(items: Array<AdminTabItem<TKey>>): NonNullable<TabsProps['items']> {
  return items.map((item) => ({
    key: item.key,
    label: renderAdminTabLabel(item.label, item.count),
  }));
}

export function buildCountedAdminTabItems<TKey extends string>(
  items: Array<Omit<AdminTabItem<TKey>, 'count'>>,
  counts: AdminTabCountMap<TKey>,
): NonNullable<TabsProps['items']> {
  return buildAdminTabItems(withAdminTabCounts(items, counts));
}

type AdminCountedTabsProps<TKey extends string> = {
  activeKey: TKey;
  items: Array<Omit<AdminTabItem<TKey>, 'count'>>;
  counts: AdminTabCountMap<TKey>;
  onChange: (key: TKey) => void;
};

export function AdminCountedTabs<TKey extends string>({
  activeKey,
  items,
  counts,
  onChange,
}: AdminCountedTabsProps<TKey>) {
  return (
    <Tabs
      activeKey={activeKey}
      items={buildCountedAdminTabItems(items, counts)}
      onChange={(key) => onChange(key as TKey)}
    />
  );
}

type AdminStatusTabsProps<TKey extends string> = {
  activeKey: TKey;
  ariaLabel: string;
  items: Array<AdminTabItem<TKey>>;
  onChange: (key: TKey) => void;
  action?: ReactNode;
};

export function AdminStatusTabs<TKey extends string>({
  activeKey,
  ariaLabel,
  items,
  onChange,
  action,
}: AdminStatusTabsProps<TKey>) {
  return (
    <div className="admin-status-tabs-row">
      <div className="admin-status-tabs" role="tablist" aria-label={ariaLabel}>
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={activeKey === item.key}
            className={activeKey === item.key ? 'admin-status-tab admin-status-tab-active' : 'admin-status-tab'}
            data-tab-key={item.key}
            onClick={() => onChange(item.key)}
          >
            {renderAdminTabLabel(item.label, item.count)}
          </button>
        ))}
      </div>
      {action ? <div className="admin-status-tabs-action">{action}</div> : null}
    </div>
  );
}
