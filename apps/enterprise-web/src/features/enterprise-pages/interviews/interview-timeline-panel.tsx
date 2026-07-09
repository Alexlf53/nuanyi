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
  return item.occurredAt ? `${item.occurredAt} · ${item.content}` : item.content;
}
