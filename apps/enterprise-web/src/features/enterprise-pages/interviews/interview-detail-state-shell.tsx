import { ReloadOutlined } from '@ant-design/icons';
import { Button, Empty, Typography } from 'antd';
import type { ReactNode } from 'react';

export function InterviewDetailStateShell(input: {
  children: ReactNode;
  errorMessage?: string;
  emptyMessage?: string;
  loading: boolean;
  onRetry: () => void;
}) {
  if (input.loading) {
    return <Typography.Text type="secondary">面试详情加载中...</Typography.Text>;
  }

  if (input.errorMessage) {
    return (
      <Empty description={input.errorMessage} image={Empty.PRESENTED_IMAGE_DEFAULT}>
        <Button icon={<ReloadOutlined />} onClick={input.onRetry}>
          重试加载
        </Button>
      </Empty>
    );
  }

  if (input.emptyMessage) {
    return <Empty description={input.emptyMessage} />;
  }

  return <>{input.children}</>;
}
