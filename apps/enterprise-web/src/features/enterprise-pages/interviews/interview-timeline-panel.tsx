import { CalendarOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { Space, Timeline, Typography } from 'antd';
import { interviewStatusLabelMap } from '@nuanyi/shared-kernel';

import {
  getInterviewStatusPresentation,
  type InterviewTimelineItem,
} from './interview-management-adapter';

export function InterviewTimelinePanel(input: {
  items: InterviewTimelineItem[];
}) {
  return <Timeline items={buildInterviewTimelineItems(input.items)} />;
}

export function buildInterviewTimelineItems(
  history: InterviewTimelineItem[],
) {
  return history.map((item) => {
    const presentation = getInterviewStatusPresentation(item.status);
    return {
      color: presentation.tagColor,
      icon: getInterviewTimelineIcon(item.status),
      content: getInterviewTimelineContent(item),
    };
  });
}

function getInterviewTimelineIcon(status: InterviewTimelineItem['status']) {
  if (status === 'pending_confirmation') {
    return <ClockCircleOutlined />;
  }

  if (status === 'accepted' || status === 'pending_interview' || status === 'completed') {
    return <CalendarOutlined />;
  }

  return <CheckCircleOutlined />;
}

function getInterviewTimelineContent(item: InterviewTimelineItem) {
  const statusChange = item.fromStatus
    ? `从${interviewStatusLabelMap[item.fromStatus]}变更为${interviewStatusLabelMap[item.status]}`
    : interviewStatusLabelMap[item.status];

  return (
    <Space direction="vertical" size={2}>
      <Typography.Text>{item.content}</Typography.Text>
      <Typography.Text type="secondary">{`状态：${statusChange}`}</Typography.Text>
      <Typography.Text type="secondary">来源：{item.source}</Typography.Text>
      {item.operator ? <Typography.Text type="secondary">操作人：{item.operator}</Typography.Text> : null}
      {item.occurredAt ? (
        <Typography.Text type="secondary">{`时间：${item.occurredAt}`}</Typography.Text>
      ) : null}
    </Space>
  );
}
