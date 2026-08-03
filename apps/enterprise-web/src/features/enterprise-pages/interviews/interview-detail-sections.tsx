import { Descriptions, Typography } from 'antd';
import type { ReactNode } from 'react';

import {
  getInterviewMethodLabel,
  type InterviewDetail,
} from './interview-management-adapter';
import { InterviewTimelinePanel } from './interview-timeline-panel';

type InterviewDescriptionItem = {
  label: string;
  span?: 1 | 2;
  value: ReactNode;
};

function InterviewDetailSection({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) {
  return (
    <section className="enterprise-delivery-detail-section">
      <Typography.Text strong className="enterprise-delivery-detail-section-title">
        {title}
      </Typography.Text>
      <div className="enterprise-delivery-detail-section-body">{children}</div>
    </section>
  );
}

export function InterviewDetailSections({ detail }: { detail: InterviewDetail }) {
  return (
    <>
      <InterviewScheduleSection detail={detail} />
      <InterviewDetailSection title="状态历史">
        <InterviewTimelinePanel items={detail.history} />
      </InterviewDetailSection>
    </>
  );
}

function InterviewScheduleSection({ detail }: { detail: InterviewDetail }) {
  const scheduleItems: InterviewDescriptionItem[] = [
    { label: '面试时间', value: detail.scheduledAt },
    { label: '面试方式', value: getInterviewMethodLabel(detail.method) },
    ...(detail.method === 'video'
      ? [{ label: '面试链接', span: 2 as const, value: detail.interviewLink }]
      : detail.method === 'onsite'
        ? [{ label: '面试地点', span: 2 as const, value: detail.interviewLocation }]
        : []),
    { label: '联系人', value: detail.contactName },
    { label: '联系电话', value: detail.contactPhone },
  ];

  return (
    <InterviewDetailSection title="面试安排">
      <Descriptions column={2} size="small">
        {renderInterviewDescriptionItems(scheduleItems)}
      </Descriptions>
    </InterviewDetailSection>
  );
}


function renderInterviewDescriptionItems(items: InterviewDescriptionItem[]) {
  return items.map((item) => (
    <Descriptions.Item key={item.label} label={item.label} span={item.span}>
      {item.value}
    </Descriptions.Item>
  ));
}
