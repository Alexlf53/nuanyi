import type { ReactNode } from 'react';

export function ReadOnlyInfoGrid({
  items,
}: {
  items: Array<{ label: string; value: ReactNode; span?: 12 | 24; labelWide?: boolean }>;
}) {
  return (
    <div className="enterprise-readonly-grid">
      {items.map((item) => (
        <div
          key={item.label}
          className={[
            'enterprise-readonly-item',
            item.span === 24 ? 'enterprise-readonly-item-wide' : '',
            item.labelWide ? 'enterprise-readonly-item-wide-label' : '',
          ].filter(Boolean).join(' ')}
        >
          <div className="enterprise-readonly-label">{item.label}</div>
          <div className="enterprise-readonly-value">{item.value}</div>
        </div>
      ))}
    </div>
  );
}
