'use client';

import { Card, Descriptions, Empty, Space, Typography } from 'antd';
import {
  deliveryStatusLabelMap,
  interviewStatusLabelMap,
  leadSourceLabelMap,
  leadStatusLabelMap,
} from './lead-pool-api';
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

export function LeadPoolDetailPanel({ detail }: { detail: LeadPoolDetail }) {
  return (
    <Space orientation="vertical" size={16} className="admin-detail-stack">
      <Card size="small" title="求职者与简历摘要">
        <Descriptions column={2} size="small">
          <Descriptions.Item label="求职者">{detail.candidateName}</Descriptions.Item>
          <Descriptions.Item label="手机号">{detail.maskedMobile}</Descriptions.Item>
          <Descriptions.Item label="期望城市">{detail.resumeSummary.expectedCity}</Descriptions.Item>
          <Descriptions.Item label="期望岗位">{detail.resumeSummary.expectedRole}</Descriptions.Item>
          <Descriptions.Item label="学历/专业">{detail.resumeSummary.education}</Descriptions.Item>
          <Descriptions.Item label="简历完整度">{detail.resumeSummary.completeness}</Descriptions.Item>
          <Descriptions.Item label="经验摘要" span={2}>{detail.resumeSummary.experience}</Descriptions.Item>
          <Descriptions.Item label="无障碍需求" span={2}>
            <Space size={[6, 6]} wrap>
              {detail.resumeSummary.accessibilityNeeds.map((tag) => (
                <span className="admin-lead-plain-tag" key={tag}>{tag}</span>
              ))}
            </Space>
          </Descriptions.Item>
          <Descriptions.Item label="附件简历" span={2}>{detail.resumeSummary.attachmentResume}</Descriptions.Item>
        </Descriptions>
      </Card>
      <Card size="small" title="投递与职位信息">
        <Descriptions column={2} size="small">
          <Descriptions.Item label="投递编号">{detail.applicationId}</Descriptions.Item>
          <Descriptions.Item label="线索来源">{leadSourceLabelMap[detail.source]}</Descriptions.Item>
          <Descriptions.Item label="职位">{detail.jobTitle}</Descriptions.Item>
          <Descriptions.Item label="公司">{detail.companyName}</Descriptions.Item>
          <Descriptions.Item label="当前跟进人">{detail.currentStaff}</Descriptions.Item>
          <Descriptions.Item label="简历匹配状态">{deliveryStatusLabelMap[detail.applicationStatus]}</Descriptions.Item>
          <Descriptions.Item label="线索状态">{leadStatusLabelMap[detail.leadStatus]}</Descriptions.Item>
          <Descriptions.Item label="当前状态持续时间">
            <Text type={detail.isResumeSlaOverdue ? 'danger' : undefined}>{detail.statusDurationLabel}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="面试状态">
            {detail.interviewStatus ? interviewStatusLabelMap[detail.interviewStatus] : '暂无面试记录'}
          </Descriptions.Item>
          <Descriptions.Item label="完单原因">{detail.completionReason ?? '-'}</Descriptions.Item>
          <Descriptions.Item label="薪资">{detail.jobInfo.salary}</Descriptions.Item>
          <Descriptions.Item label="工作城市">{detail.city}</Descriptions.Item>
          <Descriptions.Item label="详细地址" span={2}>{detail.jobInfo.address}</Descriptions.Item>
        </Descriptions>
      </Card>
      <Card size="small" title="最近面试">
        {detail.latestInterview ? (
          <Descriptions column={2} size="small">
            <Descriptions.Item label="面试时间">{detail.latestInterview.interviewTime ?? '-'}</Descriptions.Item>
            <Descriptions.Item label="面试方式">{detail.latestInterview.interviewMethod ?? '-'}</Descriptions.Item>
            <Descriptions.Item label="地点 / 链接" span={2}>{detail.latestInterview.interviewAddress ?? '-'}</Descriptions.Item>
            <Descriptions.Item label="联系人">{detail.latestInterview.contactName ?? '-'}</Descriptions.Item>
            <Descriptions.Item label="联系电话">{detail.latestInterview.contactMobile ?? '-'}</Descriptions.Item>
            {detail.latestInterview.remark ? <Descriptions.Item label="备注" span={2}>{detail.latestInterview.remark}</Descriptions.Item> : null}
          </Descriptions>
        ) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无面试记录" />}
      </Card>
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
