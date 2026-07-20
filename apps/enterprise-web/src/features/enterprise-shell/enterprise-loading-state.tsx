import { Skeleton, Space } from 'antd';

export function EnterpriseContentLoading() {
  return (
    <div aria-busy="true" aria-live="polite" role="status">
      <Skeleton active paragraph={{ rows: 4 }} title={{ width: '28%' }} />
    </div>
  );
}

export function EnterpriseDetailLoading() {
  return (
    <Space aria-busy="true" aria-live="polite" orientation="vertical" role="status" size={20} style={{ width: '100%' }}>
      <Skeleton active paragraph={{ rows: 3 }} title={{ width: '36%' }} />
      <Skeleton active paragraph={{ rows: 4 }} title={{ width: '28%' }} />
    </Space>
  );
}
