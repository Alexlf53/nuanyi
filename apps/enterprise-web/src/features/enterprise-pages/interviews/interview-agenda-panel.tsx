import { Card, Flex, Space, Typography } from 'antd';

import type { InterviewRecord } from './interview-management-adapter';
import { InterviewStatusPanel } from './interview-status-panel';

export function InterviewAgendaPanel(input: {
  records: InterviewRecord[];
}) {
  return (
    <Card title="今日日程">
      <Space orientation="vertical" size={12} style={{ width: '100%' }}>
        {input.records.map((record) => (
          <Flex key={record.interviewId} justify="space-between" align="center" gap={12}>
            <Typography.Text>
              {record.scheduledAt.slice(11, 16)} {record.jobTitle}
            </Typography.Text>
            <InterviewStatusPanel status={record.status} variant="compact" />
          </Flex>
        ))}
        {!input.records.length ? (
          <Typography.Text type="secondary">今日暂无面试安排</Typography.Text>
        ) : null}
      </Space>
    </Card>
  );
}
