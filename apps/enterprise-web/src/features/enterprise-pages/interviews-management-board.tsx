'use client';

import { InterviewStatus } from '@nuanyi/shared-kernel';
import {
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileSearchOutlined,
  PlusOutlined,
  ReloadOutlined,
  TeamOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons';
import {
  Badge,
  Button,
  Card,
  Col,
  Flex,
  Form,
  Input,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Timeline,
  Tooltip,
  Typography,
  message,
} from 'antd';
import { useMemo, useState } from 'react';

import {
  getInterviewActionDescriptors,
  getInterviewMethodLabel,
  getInterviewStatusPresentation,
  getInterviewSummaryMetrics,
  getTodayInterviewAgenda,
  interviewMethodOptions,
  interviewRecentTimelineItems,
  interviewStatusOptions,
  listInterviewRecords,
  type InterviewListQuery,
  type InterviewRecord,
} from './interviews/interview-management-adapter';
import { PageSection } from './page-section';

const summaryIconMap = {
  today: <CalendarOutlined />,
  pending_confirmation: <ClockCircleOutlined />,
  pending_interview: <TeamOutlined />,
  reinvitable: <CheckCircleOutlined />,
} as const;

const initialQuery: InterviewListQuery = {
  status: 'all',
  method: 'all',
};

export function InterviewsManagementBoard() {
  const [messageApi, messageContextHolder] = message.useMessage();
  const [queryForm] = Form.useForm<InterviewListQuery>();
  const [submittedQuery, setSubmittedQuery] = useState<InterviewListQuery>(initialQuery);

  const interviewRows = useMemo(() => listInterviewRecords(submittedQuery), [submittedQuery]);
  const interviewSummaries = useMemo(() => getInterviewSummaryMetrics(interviewRows), [interviewRows]);
  const todayAgenda = useMemo(() => getTodayInterviewAgenda(interviewRows), [interviewRows]);

  const interviewColumns = [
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
      render: (status: InterviewStatus) => {
        const presentation = getInterviewStatusPresentation(status);
        return <Tag color={presentation.tagColor}>{presentation.label}</Tag>;
      },
    },
    { title: '负责人', dataIndex: 'owner', key: 'owner', width: 132 },
    {
      title: '操作',
      key: 'actions',
      width: 260,
      render: (_: unknown, row: InterviewRecord) => (
        <Space size={0} wrap>
          <Button type="link" icon={<FileSearchOutlined />}>
            查看
          </Button>
          {getInterviewActionDescriptors(row.status).map((action) => (
            <Tooltip key={action.key} title={action.disabledReason}>
              <Button
                type={action.type ?? 'default'}
                disabled={action.disabled}
                onClick={() => {
                  messageApi.info(action.disabledReason);
                }}
              >
                {action.label}
              </Button>
            </Tooltip>
          ))}
        </Space>
      ),
    },
  ];

  function handleSearch(values: InterviewListQuery) {
    setSubmittedQuery({
      keyword: values.keyword?.trim(),
      status: values.status ?? 'all',
      method: values.method ?? 'all',
    });
  }

  function handleReset() {
    queryForm.resetFields();
    setSubmittedQuery(initialQuery);
  }

  return (
    <>
      {messageContextHolder}
      <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
        <PageSection
          breadcrumb={['企业端', '面试邀请']}
          title="面试邀请"
          description="按统一面试状态口径管理邀约、确认、待面试、完成和结果展示；本轮仅收口展示与禁用边界，不接真实写接口。"
          primaryAction={{ label: '新建邀约', icon: <PlusOutlined /> }}
          secondaryAction={{ label: '查看日程', icon: <CalendarOutlined /> }}
        />

        <Row gutter={[16, 16]}>
          {interviewSummaries.map((item) => (
            <Col key={item.key} xs={24} md={12} xl={6}>
              <Card>
                <Statistic title={item.title} value={item.value} suffix={item.suffix} prefix={summaryIconMap[item.key]} />
              </Card>
            </Col>
          ))}
        </Row>

        <Row gutter={[16, 16]}>
          <Col xs={24} xl={18}>
            <Space orientation="vertical" size={16} style={{ width: '100%' }}>
              <Card>
                <Form<InterviewListQuery>
                  form={queryForm}
                  layout="vertical"
                  initialValues={initialQuery}
                  onFinish={handleSearch}
                >
                  <Row gutter={[16, 0]} align="bottom">
                    <Col xs={24} lg={8}>
                      <Form.Item label="面试关键词" name="keyword">
                        <Input placeholder="搜索求职者、职位或负责人" allowClear onPressEnter={() => queryForm.submit()} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={5}>
                      <Form.Item label="面试状态" name="status">
                        <Select
                          placeholder="全部状态"
                          allowClear
                          options={interviewStatusOptions}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={5}>
                      <Form.Item label="面试方式" name="method">
                        <Select
                          placeholder="全部方式"
                          allowClear
                          options={interviewMethodOptions}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} lg={6}>
                      <Form.Item label=" ">
                        <Space>
                          <Button type="primary" icon={<FileSearchOutlined />} htmlType="submit">
                            查询
                          </Button>
                          <Button icon={<ReloadOutlined />} onClick={handleReset}>
                            重置
                          </Button>
                        </Space>
                      </Form.Item>
                    </Col>
                  </Row>
                </Form>
              </Card>

              <Card title="面试列表">
                <Table
                  rowKey="interviewId"
                  columns={interviewColumns}
                  dataSource={interviewRows}
                  pagination={{ pageSize: 5, showSizeChanger: false }}
                  scroll={{ x: 1160 }}
                />
              </Card>
            </Space>
          </Col>

          <Col xs={24} xl={6}>
            <Space orientation="vertical" size={16} style={{ width: '100%' }}>
              <Card title="今日日程">
                <Space orientation="vertical" size={12} style={{ width: '100%' }}>
                  {todayAgenda.map((record) => {
                    const presentation = getInterviewStatusPresentation(record.status);
                    return (
                      <Flex key={record.interviewId} justify="space-between" align="center" gap={12}>
                        <Typography.Text>
                          {record.scheduledAt.slice(11, 16)} {record.jobTitle}
                        </Typography.Text>
                        <Badge status={presentation.badgeStatus} text={presentation.label} />
                      </Flex>
                    );
                  })}
                  {!todayAgenda.length ? (
                    <Typography.Text type="secondary">今日暂无面试安排</Typography.Text>
                  ) : null}
                </Space>
              </Card>

              <Card title="最近动态">
                <Timeline
                  items={interviewRecentTimelineItems.map((item) => {
                    const presentation = getInterviewStatusPresentation(item.status);
                    return {
                      color: presentation.tagColor,
                      icon: item.status === InterviewStatus.PendingConfirmation
                        ? <ClockCircleOutlined />
                        : item.status === InterviewStatus.PendingInterview
                          ? <CalendarOutlined />
                          : <CheckCircleOutlined />,
                      content: item.content,
                    };
                  })}
                />
              </Card>
            </Space>
          </Col>
        </Row>
      </Space>
    </>
  );
}
