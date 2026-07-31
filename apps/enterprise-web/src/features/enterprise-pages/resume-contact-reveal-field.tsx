'use client';

import { EyeOutlined } from '@ant-design/icons';
import { Button, message, Space, Tooltip, Typography } from 'antd';
import { useEffect, useState } from 'react';

import { EnterpriseApiError } from '../enterprise-session/enterprise-api-error';

export function getResumeContactRevealErrorMessage(error: unknown): string | undefined {
  if (error instanceof EnterpriseApiError && error.status === 403) {
    return '暂无查看权限';
  }
  return error instanceof Error ? error.message : undefined;
}

export function ResumeContactRevealField({
  label,
  value,
  onReveal,
}: {
  label: string;
  value?: string;
  onReveal: () => Promise<string>;
}) {
  const [displayValue, setDisplayValue] = useState(value);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setDisplayValue(value);
  }, [value]);

  async function handleReveal() {
    setLoading(true);
    try {
      setDisplayValue(await onReveal());
    } catch (error) {
      const errorMessage = getResumeContactRevealErrorMessage(error);
      if (errorMessage) message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Space size={4}>
      <Typography.Text>{displayValue ?? '未填写'}</Typography.Text>
      <Tooltip title={`查看${label}`}>
        <Button
          aria-label={`查看${label}`}
          icon={<EyeOutlined />}
          loading={loading}
          size="small"
          type="text"
          onClick={() => void handleReveal()}
        />
      </Tooltip>
    </Space>
  );
}
