import { CalendarOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { Timeline } from 'antd';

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
      icon: item.status === 'pending_confirmation'
        ? <ClockCircleOutlined />
        : item.status === 'pending_interview'
          ? <CalendarOutlined />
          : <CheckCircleOutlined />,
      content: item.occurredAt ? `${item.occurredAt} · ${item.content}` : item.content,
    };
  });
}
