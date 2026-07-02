'use client';

import { Card, Empty, Typography } from 'antd';
import { AdminPageShell } from '../shared/admin-page-shell';

const { Paragraph } = Typography;

type LeadPlaceholderPageProps = {
  description: string;
};

export function LeadPlaceholderPage({ description }: LeadPlaceholderPageProps) {
  return (
    <AdminPageShell>
      <Card className="admin-page-fill">
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={description}>
          <Paragraph type="secondary">
            真实线索列表、筛选和动作待 API 契约接入后开放。
          </Paragraph>
        </Empty>
      </Card>
    </AdminPageShell>
  );
}
