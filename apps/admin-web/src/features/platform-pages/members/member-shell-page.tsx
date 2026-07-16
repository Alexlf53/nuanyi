'use client';

import { CrownOutlined, HistoryOutlined } from '@ant-design/icons';
import { Alert, Card, Empty, Space, Tag, Typography } from 'antd';
import { AdminPageShell } from '../shared/admin-page-shell';
import { InfoPanel } from '../shared/info-panel';

const { Text } = Typography;

const memberShellCopy = {
  company: {
    title: '公司会员',
    emptyText: '公司会员列表等待 API 契约和真实数据接入',
    description: '当前只开放菜单和路由壳，不使用本地 mock 会员列表、等级配置或变更记录。',
  },
  disability: {
    title: '残疾人会员',
    emptyText: '残疾人会员列表等待 API 契约和真实数据接入',
    description: '当前只开放菜单和路由壳，不使用本地 mock 会员列表、等级配置或变更记录。',
  },
} as const;

type MemberShellKind = keyof typeof memberShellCopy;

export function MemberShellPage({ kind }: { kind: MemberShellKind }) {
  const copy = memberShellCopy[kind];

  return (
    <AdminPageShell>
      <Space direction="vertical" size={0}>
        <Text strong>{copy.title}</Text>
        <Text type="secondary">会员管理页面先对齐平台菜单和路由，列表、等级编辑和记录弹窗等待正式 API。</Text>
      </Space>
      <Space size={16} align="start" wrap className="admin-page-fill">
        <Card title={`${copy.title}页面壳`} className="admin-fill-card" style={{ minWidth: 320, flex: 1 }}>
          <Alert
            type="info"
            showIcon
            message="等待 API 契约/数据接入"
            description={copy.description}
            style={{ marginBottom: 16 }}
          />
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={copy.emptyText} />
        </Card>
        <InfoPanel
          title="本期范围"
          icon={<CrownOutlined />}
          items={[
            { key: `${kind}-a`, title: '当前已接入', detail: '侧边栏菜单、页面路由和无权限拦截。', tag: <Tag color="blue">前置</Tag> },
            { key: `${kind}-b`, title: '等待 API', detail: '会员列表、等级编辑、等级变更记录弹窗。', tag: <Tag color="gold">后续</Tag> },
            { key: `${kind}-c`, title: '真源要求', detail: '后续必须直接消费 API，不把本地样例当成会员数据真源。', tag: <Tag color="red">真源</Tag> },
            { key: `${kind}-d`, title: '记录口径', detail: '等级变更记录需由后端真实读回。', tag: <HistoryOutlined /> },
          ]}
        />
      </Space>
    </AdminPageShell>
  );
}
