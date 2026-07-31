import { Descriptions, Space, Typography } from 'antd';
import type { ReactNode } from 'react';
import { InterviewStatus } from '@nuanyi/shared-kernel';

import {
  getInterviewMethodLabel,
  type InterviewApiFieldGapPolicy,
  type InterviewDetail,
  type InterviewReinviteFormGapPolicy,
} from './interview-management-adapter';
import { InterviewStatusPanel } from './interview-status-panel';
import { InterviewTimelinePanel } from './interview-timeline-panel';

type InterviewDescriptionItem = {
  label: string;
  span?: 1 | 2;
  value: ReactNode;
};

const reinviteGapHintVisibleStatuses = new Set<InterviewDetail['status']>([
  InterviewStatus.Rejected,
  InterviewStatus.Cancelled,
  InterviewStatus.Expired,
  InterviewStatus.Passed,
  InterviewStatus.NotPassed,
]);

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

export function InterviewDetailSections(input: {
  detail: InterviewDetail;
  fieldGapPolicy: InterviewApiFieldGapPolicy;
  reinviteFormGapPolicy: InterviewReinviteFormGapPolicy;
}) {
  return (
    <>
      <InterviewCandidateSection
        detail={input.detail}
        fieldGapPolicy={input.fieldGapPolicy}
      />
      <InterviewScheduleSection detail={input.detail} />
      <InterviewFollowUpSection
        detail={input.detail}
        reinviteFormGapPolicy={input.reinviteFormGapPolicy}
      />
      <InterviewDetailSection title="状态历史">
        <InterviewTimelinePanel items={input.detail.history} />
      </InterviewDetailSection>
    </>
  );
}

function InterviewCandidateSection(input: {
  detail: InterviewDetail;
  fieldGapPolicy: InterviewApiFieldGapPolicy;
}) {
  const candidateItems: InterviewDescriptionItem[] = [
    { label: '求职者', value: input.detail.candidateName },
    { label: '面试轮次', value: input.detail.round },
    { label: '面试职位', value: input.detail.jobTitle },
    { label: '所属公司', value: input.detail.companyName },
    { label: '负责人', value: input.detail.owner },
    { label: '面试官', value: input.detail.interviewerName },
    {
      label: '面试状态',
      span: 2,
      value: (
        <InterviewStatusPanel
          status={input.detail.status}
          description={input.detail.statusDescription}
          latestNote={input.detail.latestNote}
        />
      ),
    },
  ];

  return (
    <InterviewDetailSection title="基础信息">
      <Descriptions column={2} size="small">
        {renderInterviewDescriptionItems(candidateItems)}
      </Descriptions>
      <Typography.Text type="secondary">
        部分面试信息暂未同步完整，系统会展示当前可用的面试轮次、负责人和面试官信息。
      </Typography.Text>
    </InterviewDetailSection>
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

function InterviewFollowUpSection(input: {
  detail: InterviewDetail;
  reinviteFormGapPolicy: InterviewReinviteFormGapPolicy;
}) {
  const followUpItems: InterviewDescriptionItem[] = [
    { label: '面试备注', value: input.detail.remark },
    { label: '最近动态', value: input.detail.latestNote },
  ];

  return (
    <InterviewDetailSection title="备注与跟进">
      <Space direction="vertical" size={8} style={{ width: '100%' }}>
        <Descriptions column={1} size="small">
          {renderInterviewDescriptionItems(followUpItems)}
        </Descriptions>
        {isReinviteGapHintVisible(input.detail.status) ? (
          <Typography.Text type="secondary">{input.reinviteFormGapPolicy.summary}</Typography.Text>
        ) : null}
      </Space>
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

function isReinviteGapHintVisible(status: InterviewDetail['status']) {
  return reinviteGapHintVisibleStatuses.has(status);
}
