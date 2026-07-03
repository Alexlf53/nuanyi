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
  return (
    <InterviewDetailSection title="基础信息">
      <Descriptions column={2} size="small">
        <Descriptions.Item label="求职者">{input.detail.candidateName}</Descriptions.Item>
        <Descriptions.Item label="面试轮次">{input.detail.round}</Descriptions.Item>
        <Descriptions.Item label="面试职位">{input.detail.jobTitle}</Descriptions.Item>
        <Descriptions.Item label="所属企业">{input.detail.companyName}</Descriptions.Item>
        <Descriptions.Item label="负责人">{input.detail.owner}</Descriptions.Item>
        <Descriptions.Item label="面试官">{input.detail.interviewerName}</Descriptions.Item>
        <Descriptions.Item label="面试状态" span={2}>
          <InterviewStatusPanel
            status={input.detail.status}
            description={input.detail.statusDescription}
            latestNote={input.detail.latestNote}
          />
        </Descriptions.Item>
      </Descriptions>
      <Typography.Text type="secondary">
        API 未独立提供面试轮次、负责人、独立面试官名时，当前会显示低噪音兜底文案，例如“{input.fieldGapPolicy.roundLabelFallback}”或“{input.fieldGapPolicy.ownerLabelFallback}”。
      </Typography.Text>
    </InterviewDetailSection>
  );
}

function InterviewScheduleSection({ detail }: { detail: InterviewDetail }) {
  return (
    <InterviewDetailSection title="面试安排">
      <Descriptions column={2} size="small">
        <Descriptions.Item label="面试时间">{detail.scheduledAt}</Descriptions.Item>
        <Descriptions.Item label="面试方式">{getInterviewMethodLabel(detail.method)}</Descriptions.Item>
        <Descriptions.Item label="地点/链接" span={2}>
          {detail.locationLabel}
        </Descriptions.Item>
        <Descriptions.Item label="联系人">{detail.contactName}</Descriptions.Item>
        <Descriptions.Item label="联系电话">{detail.contactPhone}</Descriptions.Item>
      </Descriptions>
    </InterviewDetailSection>
  );
}

function InterviewFollowUpSection(input: {
  detail: InterviewDetail;
  reinviteFormGapPolicy: InterviewReinviteFormGapPolicy;
}) {
  return (
    <InterviewDetailSection title="备注与跟进">
      <Space direction="vertical" size={8} style={{ width: '100%' }}>
        <Descriptions column={1} size="small">
          <Descriptions.Item label="面试备注">{input.detail.remark}</Descriptions.Item>
          <Descriptions.Item label="最近动态">{input.detail.latestNote}</Descriptions.Item>
        </Descriptions>
        {isReinviteGapHintVisible(input.detail.status) ? (
          <Typography.Text type="secondary">{input.reinviteFormGapPolicy.summary}</Typography.Text>
        ) : null}
      </Space>
    </InterviewDetailSection>
  );
}

function isReinviteGapHintVisible(status: InterviewDetail['status']) {
  return status === InterviewStatus.Rejected
    || status === InterviewStatus.Cancelled
    || status === InterviewStatus.Expired
    || status === InterviewStatus.Passed
    || status === InterviewStatus.NotPassed;
}
