'use client';

import { EyeOutlined, PlusOutlined } from '@ant-design/icons';
import type { EnterpriseSession } from '@nuanyi/shared-kernel';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Space } from 'antd';

import { DashboardSummaryCards } from '../enterprise-shell/dashboard-summary-cards';
import {
  createEnterpriseWorkbenchSessionContext,
  getEnterpriseWorkbenchSummary,
  type EnterpriseWorkbenchSummaryViewModel,
} from './dashboard/workbench-management-adapter';
import { PageSection } from './page-section';

export function DashboardWorkbenchBoard({ session }: { session: EnterpriseSession }) {
  const sessionContext = useMemo(() => createEnterpriseWorkbenchSessionContext(session), [session]);
  const [summary, setSummary] = useState<EnterpriseWorkbenchSummaryViewModel>();
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string>();

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setErrorMessage(undefined);
    try {
      setSummary(await getEnterpriseWorkbenchSummary(sessionContext));
    } catch (error) {
      setErrorMessage(getReadableDashboardError(error));
    } finally {
      setLoading(false);
    }
  }, [sessionContext]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadSummary();
    });
  }, [loadSummary]);

  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageSection
        title="工作台"
        description="工作台只展示公司需要立即处理的事项：待处理简历、面试待办、在招职位、审核状态提醒和平台提醒。"
        primaryAction={{ label: '快捷发布职位', icon: <PlusOutlined />, href: '/jobs/new' }}
        secondaryAction={{ label: '查看简历', icon: <EyeOutlined />, href: '/applications' }}
      />
      <DashboardSummaryCards
        loading={loading}
        errorMessage={errorMessage}
        summary={summary}
        onReload={() => void loadSummary()}
      />
    </Space>
  );
}

function getReadableDashboardError(error: unknown) {
  if (error instanceof Error && /[\u4e00-\u9fff]/.test(error.message)) {
    return error.message;
  }

  return '工作台数据暂不可用，请稍后重试';
}
