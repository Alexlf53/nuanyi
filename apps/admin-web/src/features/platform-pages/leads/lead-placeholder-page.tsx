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
            暂无可展示内容。
          </Paragraph>
        </Empty>
      </Card>
    </AdminPageShell>
  );
}
