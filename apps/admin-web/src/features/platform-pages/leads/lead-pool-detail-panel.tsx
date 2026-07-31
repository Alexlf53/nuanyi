'use client';

import { Card, Empty, Space, Typography } from 'antd';
import type { LeadPoolDetail } from './lead-pool-api';

const { Text } = Typography;

type LeadTimelineItem = {
  time: string;
  status?: string;
  source?: string;
  operator?: string;
  target?: string;
  result?: string;
  action?: string;
  remark: string;
};

function renderTimeline(items: LeadTimelineItem[], emptyText: string) {
  if (!items.length) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={emptyText} />;
  }

  return (
    <ol className="admin-lead-timeline">
      {items.map((item) => (
        <li className="admin-lead-timeline-item" key={`${item.time}-${item.status ?? item.action ?? item.result ?? item.remark}`}>
          <span className="admin-lead-timeline-marker" aria-hidden="true" />
          <Space orientation="vertical" size={3} className="admin-lead-timeline-body">
            <Text strong>{item.status ?? item.action ?? item.result ?? '-'}</Text>
            <Text type="secondary">
              {item.time}
              {item.source ? ` · ${item.source}` : ''}
              {item.operator ? ` · ${item.operator}` : ''}
              {item.target ? ` · ${item.target}` : ''}
            </Text>
            <Text>{item.remark}</Text>
          </Space>
        </li>
      ))}
    </ol>
  );
}

export function LeadPoolProcessingRecordsPanel({ detail }: { detail: LeadPoolDetail }) {
  return (
    <Space orientation="vertical" size={16} className="admin-detail-stack">
      <Card size="small" title="投递记录">
        {renderTimeline(detail.deliveryRecord, '暂无投递记录')}
      </Card>
      <Card size="small" title="跟进记录">
        {renderTimeline(detail.followRecords, '暂无跟进记录')}
      </Card>
      <Card size="small" title="操作记录">
        {renderTimeline(detail.operationLogs, '暂无操作记录')}
      </Card>
    </Space>
  );
}
