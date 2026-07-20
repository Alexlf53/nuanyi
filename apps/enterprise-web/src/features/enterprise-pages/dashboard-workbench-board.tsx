'use client';
import type { EnterpriseSession } from '@nuanyi/shared-kernel';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Space } from 'antd';

import { DashboardSummaryCards } from '../enterprise-shell/dashboard-summary-cards';
import {
  createEnterpriseWorkbenchSessionContext,
  getEnterpriseWorkbenchSummary,
  type EnterpriseWorkbenchSummaryViewModel,
} from './dashboard/workbench-management-adapter';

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
