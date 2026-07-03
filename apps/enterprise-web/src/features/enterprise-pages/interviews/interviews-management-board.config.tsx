import { CalendarOutlined, CheckCircleOutlined, ClockCircleOutlined, FileSearchOutlined, TeamOutlined, VideoCameraOutlined } from '@ant-design/icons';
import { Button, Card, Col, Empty, Form, Input, Row, Select, Space, Statistic, Tag, Tooltip, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { ReactNode } from 'react';

import {
  getInterviewActionDescriptors,
  getInterviewMethodLabel,
  getInterviewStatusPresentation,
  interviewMethodOptions,
  interviewStatusOptions,
  isExecutableInterviewActionKey,
  type InterviewActionDescriptor,
  type InterviewListQuery,
  type InterviewRecord,
  type InterviewTimelineItem,
} from './interview-management-adapter';
import {
  ENTERPRISE_FILTER_ACTIONS_CLASS_NAME,
  ENTERPRISE_FILTER_FORM_CLASS_NAME,
  ENTERPRISE_FILTER_GRID_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME,
  joinEnterpriseFilterClassNames,
} from '../filters/enterprise-filter-layout';

const summaryIconMap = {
  today: <CalendarOutlined />,
  pending_confirmation: <ClockCircleOutlined />,
  pending_interview: <TeamOutlined />,
  reinvitable: <CheckCircleOutlined />,
} as const;

export const interviewInitialQuery: InterviewListQuery = {
  status: 'all',
  method: 'all',
};

export function InterviewDetailSection({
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

export function renderInterviewSummaryCards(
  interviewSummaries: Array<{ key: 'today' | 'pending_confirmation' | 'pending_interview' | 'reinvitable'; title: string; value: number; suffix: string }>,
) {
  return (
    <Row gutter={[16, 16]}>
      {interviewSummaries.map((item) => (
        <Col key={item.key} xs={24} md={12} xl={6}>
          <Card>
            <Statistic title={item.title} value={item.value} suffix={item.suffix} prefix={summaryIconMap[item.key]} />
          </Card>
        </Col>
      ))}
    </Row>
  );
}

export function renderInterviewFilterForm(input: {
  queryForm: ReturnType<typeof Form.useForm<InterviewListQuery>>[0];
  onSearch: (values: InterviewListQuery) => void;
  onReset: () => void;
}) {
  return (
    <Card>
      <Form<InterviewListQuery>
        className={ENTERPRISE_FILTER_FORM_CLASS_NAME}
        form={input.queryForm}
        layout="vertical"
        initialValues={interviewInitialQuery}
        onFinish={input.onSearch}
      >
        <div className={ENTERPRISE_FILTER_GRID_CLASS_NAME}>
          <div className={joinEnterpriseFilterClassNames(ENTERPRISE_FILTER_ITEM_CLASS_NAME, ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME)}>
            <Form.Item label="面试关键词" name="keyword">
              <Input placeholder="搜索求职者、职位或负责人" allowClear onPressEnter={() => input.queryForm.submit()} />
            </Form.Item>
          </div>
          <div className={ENTERPRISE_FILTER_ITEM_CLASS_NAME}>
            <Form.Item label="面试状态" name="status">
              <Select placeholder="全部状态" allowClear options={interviewStatusOptions} />
            </Form.Item>
          </div>
          <div className={ENTERPRISE_FILTER_ITEM_CLASS_NAME}>
            <Form.Item label="面试方式" name="method">
              <Select placeholder="全部方式" allowClear options={interviewMethodOptions} />
            </Form.Item>
          </div>
          <div className={ENTERPRISE_FILTER_ACTIONS_CLASS_NAME}>
            <Form.Item label=" ">
              <Space>
                <Button type="primary" icon={<FileSearchOutlined />} htmlType="submit">
                  查询
                </Button>
                <Button onClick={input.onReset}>
                  重置
                </Button>
              </Space>
            </Form.Item>
          </div>
        </div>
      </Form>
    </Card>
  );
}

export function createInterviewColumns(input: {
  runningActionKey?: string;
  onExecute: (interviewId: string, action: InterviewActionDescriptor) => Promise<void>;
  onOpenDetail: (interviewId: string) => void;
}): ColumnsType<InterviewRecord> {
  return [
    {
      title: '求职者',
      dataIndex: 'candidateName',
      key: 'candidateName',
      width: 144,
      render: (candidateName: string, row: InterviewRecord) => (
        <Space direction="vertical" size={2}>
          <Typography.Text strong>{candidateName}</Typography.Text>
          <Typography.Text type="secondary">{row.round}</Typography.Text>
        </Space>
      ),
    },
    { title: '面试职位', dataIndex: 'jobTitle', key: 'jobTitle', width: 156 },
    {
      title: '方式',
      dataIndex: 'method',
      key: 'method',
      width: 132,
      render: (method: InterviewRecord['method']) => (
        <Tag icon={method === 'video' ? <VideoCameraOutlined /> : undefined}>
          {getInterviewMethodLabel(method)}
        </Tag>
      ),
    },
    { title: '面试时间', dataIndex: 'scheduledAt', key: 'scheduledAt', width: 168 },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 150,
      render: (status: InterviewRecord['status']) => {
        const presentation = getInterviewStatusPresentation(status);
        return <Tag color={presentation.tagColor}>{presentation.label}</Tag>;
      },
    },
    { title: '负责人', dataIndex: 'owner', key: 'owner', width: 132 },
    {
      title: '操作',
      key: 'actions',
      fixed: 'right',
      width: 164,
      render: (_: unknown, row: InterviewRecord) => (
        <Space size={0} wrap className="enterprise-interview-action-row">
          <Button type="link" onClick={() => input.onOpenDetail(row.interviewId)}>
            查看
          </Button>
          {renderInterviewActionButtons({
            status: row.status,
            interviewId: row.interviewId,
            runningActionKey: input.runningActionKey,
            onExecute: input.onExecute,
          })}
        </Space>
      ),
    },
  ];
}

export function renderInterviewTableEmpty(input: {
  listErrorMessage?: string;
  onReload: () => void;
}) {
  return (
    <Empty
      image={Empty.PRESENTED_IMAGE_SIMPLE}
      description={input.listErrorMessage ?? '暂无面试记录'}
    >
      {input.listErrorMessage ? (
        <Button onClick={input.onReload}>
          重新加载
        </Button>
      ) : null}
    </Empty>
  );
}

export function renderInterviewActionButtons(input: {
  status: InterviewRecord['status'];
  interviewId: string;
  runningActionKey?: string;
  onExecute: (interviewId: string, action: InterviewActionDescriptor) => Promise<void>;
}) {
  return getInterviewActionDescriptors(input.status).map((action) => (
    <Tooltip key={action.key} title={action.disabledReason}>
      <Button
        type={action.type ?? 'default'}
        disabled={action.disabled || Boolean(input.runningActionKey)}
        loading={input.runningActionKey === `${input.interviewId}:${action.key}`}
        onClick={() => void input.onExecute(input.interviewId, action)}
      >
        {action.label}
      </Button>
    </Tooltip>
  ));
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

export { isExecutableInterviewActionKey };
