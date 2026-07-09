'use client';

import { UserOutlined } from '@ant-design/icons';
import { Card, Descriptions, Drawer, Empty, Space, Table, Tag, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useEffect, useMemo, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import { InfoPanel } from '../shared/info-panel';
import { listCandidatePool, type CandidatePoolDetail, type CandidatePoolRow } from './candidate-pool-api';

const { Text } = Typography;

export function CandidatesPage() {
  const [rows, setRows] = useState<CandidatePoolRow[]>([]);
  const [detailsById, setDetailsById] = useState<Record<string, CandidatePoolDetail>>({});
  const [readinessMessage, setReadinessMessage] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      try {
        const viewModel = await listCandidatePool();
        setRows(viewModel.rows);
        setDetailsById(viewModel.detailsById);
        setReadinessMessage(viewModel.readinessMessage);
      } catch {
        messageApi.error('候选人池加载失败，请稍后重试');
      } finally {
        setIsLoading(false);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [messageApi]);

  const selectedDetail = selectedId ? detailsById[selectedId] : null;

  const columns = useMemo<ColumnsType<CandidatePoolRow>>(
    () => [
      {
        title: '姓名 / 手机号',
        dataIndex: 'name',
        width: 170,
        render: (_, row) => (
          <Space direction="vertical" size={0}>
            <Text strong>{row.name}</Text>
            <Text type="secondary">{row.maskedMobile}</Text>
          </Space>
        ),
      },
      { title: '城市', dataIndex: 'city', width: 100 },
      { title: '残障认证状态', dataIndex: 'disabilityCertificationStatus', width: 140 },
      { title: '求职意向', dataIndex: 'jobIntention', width: 220 },
      { title: '简历完整度', dataIndex: 'resumeCompleteness', width: 150 },
      { title: '附件状态', dataIndex: 'attachmentStatus', width: 150 },
      { title: '最近更新时间', dataIndex: 'latestUpdatedAt', width: 170 },
      { title: '来源', dataIndex: 'source', width: 180 },
      {
        title: '操作',
        key: 'action',
        width: 120,
        render: (_, row) => <a onClick={() => setSelectedId(row.candidateId)}>查看详情</a>,
      },
    ],
    [],
  );

  return (
    <AdminPageShell>
      {contextHolder}
      <InfoPanel
        title="候选人池接入边界"
        icon={<UserOutlined />}
        items={[
          {
            key: 'candidate-a',
            title: '当前口径',
            detail: readinessMessage || '候选人池先做平台页面壳和 adapter seam，不混入投递线索池。',
            tag: <Tag color="blue">candidate-pool</Tag>,
          },
          {
            key: 'candidate-b',
            title: '当前不做',
            detail: '本轮不做分配、跟进、完单，也不伪造附件下载或状态流转。',
            tag: <Tag color="gold">scope</Tag>,
          },
        ]}
      />
      <Card title="候选人池" className="admin-page-fill">
        <Table
          columns={columns}
          dataSource={rows}
          loading={isLoading}
          rowKey="candidateId"
          pagination={{ pageSize: 10, showSizeChanger: false }}
          locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="候选人池真实数据待接入，当前暂无可展示记录" /> }}
          scroll={{ x: 1300 }}
        />
      </Card>
      <Drawer title="候选人详情" width={640} open={Boolean(selectedDetail)} onClose={() => setSelectedId(null)}>
        {selectedDetail ? (
          <Space direction="vertical" size={16} className="admin-page-stack">
            <Card size="small" title="基础信息">
              <Descriptions column={1} size="small" bordered>
                <Descriptions.Item label="姓名">{selectedDetail.name}</Descriptions.Item>
                <Descriptions.Item label="手机号">{selectedDetail.maskedMobile}</Descriptions.Item>
                <Descriptions.Item label="城市">{selectedDetail.city}</Descriptions.Item>
                <Descriptions.Item label="性别 / 年龄">{`${selectedDetail.basicInfo.gender} / ${selectedDetail.basicInfo.age}`}</Descriptions.Item>
                <Descriptions.Item label="最高学历">{selectedDetail.basicInfo.education}</Descriptions.Item>
                <Descriptions.Item label="来源">{selectedDetail.source}</Descriptions.Item>
              </Descriptions>
            </Card>
            <Card size="small" title="求职期望">
              <Descriptions column={1} size="small" bordered>
                <Descriptions.Item label="求职意向">{selectedDetail.jobIntention}</Descriptions.Item>
                <Descriptions.Item label="目标城市">{selectedDetail.expectations.desiredCity}</Descriptions.Item>
                <Descriptions.Item label="目标岗位">{selectedDetail.expectations.desiredRole}</Descriptions.Item>
                <Descriptions.Item label="期望薪资">{selectedDetail.expectations.desiredSalary}</Descriptions.Item>
              </Descriptions>
            </Card>
            <Card size="small" title="经历摘要">
              <Descriptions column={1} size="small" bordered>
                <Descriptions.Item label="教育经历">{selectedDetail.experienceSummary.educationSummary}</Descriptions.Item>
                <Descriptions.Item label="工作经历">{selectedDetail.experienceSummary.workSummary}</Descriptions.Item>
              </Descriptions>
            </Card>
            <Card size="small" title="残障认证摘要">
              <Descriptions column={1} size="small" bordered>
                <Descriptions.Item label="认证状态">{selectedDetail.disabilitySummary.certificationStatus}</Descriptions.Item>
                <Descriptions.Item label="残障类别">{selectedDetail.disabilitySummary.disabilityType}</Descriptions.Item>
                <Descriptions.Item label="残障等级">{selectedDetail.disabilitySummary.disabilityLevel}</Descriptions.Item>
                <Descriptions.Item label="支持说明">{selectedDetail.disabilitySummary.supportNote}</Descriptions.Item>
              </Descriptions>
            </Card>
            <Card size="small" title="附件状态">
              <Space direction="vertical" size={8} className="admin-page-stack">
                {selectedDetail.attachments.map((item) => (
                  <Space key={item.key} align="center">
                    <Text strong>{item.label}</Text>
                    <Tag>{item.status}</Tag>
                  </Space>
                ))}
              </Space>
            </Card>
            <Card size="small" title="来源记录">
              <Space direction="vertical" size={8} className="admin-page-stack">
                {selectedDetail.sourceRecords.map((item) => (
                  <div key={item.key}>
                    <Text strong>{item.title}</Text>
                    <br />
                    <Text type="secondary">{item.time}</Text>
                    <br />
                    <Text>{item.summary}</Text>
                  </div>
                ))}
              </Space>
            </Card>
          </Space>
        ) : null}
      </Drawer>
    </AdminPageShell>
  );
}
