'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import type { AdminCompanyOnboardingAuditStatusCountsDto } from '@nuanyi/shared-kernel';
import type { Key } from 'react';
import {
  canApproveCompany,
} from './audit.model';
import type { CompanyOnboardingReviewRow } from './audit.model';
import {
  companyOnboardingApi,
  getSafeCompanyOnboardingAuditErrorMessage,
} from './company-onboarding-api';
import type {
  CompanyOnboardingAuditLogDetail,
  CompanyOnboardingListQuery,
  CompanyOnboardingListViewModel,
} from './company-onboarding-api';

const BATCH_APPROVE_CONCURRENCY = 3;

const defaultStatusCounts: AdminCompanyOnboardingAuditStatusCountsDto = {
  third_party_pending: 0,
  third_party_failed: 0,
  platform_pending: 0,
  approved: 0,
  rejected: 0,
};

const defaultListData: CompanyOnboardingListViewModel = {
  items: [],
  pagination: { page: 1, pageSize: 20, totalItems: 0, totalPages: 0 },
  statusCounts: defaultStatusCounts,
};

type BatchApproveCompanyResult =
  | { company: CompanyOnboardingReviewRow; status: 'approved' }
  | { company: CompanyOnboardingReviewRow; status: 'failed'; errorMessage: string };

// 真实接口 hook 只通过 company-onboarding-api.ts 访问后端；
// 页面不得再绕过 adapter 读取旧 mock rows 或 dev fixture。
export function useCompanyOnboardingAudit() {
  const [listData, setListData] = useState<CompanyOnboardingListViewModel>(defaultListData);
  const [lastListQuery, setLastListQuery] = useState<CompanyOnboardingListQuery>({ page: 1, pageSize: 20 });
  const [selectedRowKeys, setSelectedRowKeys] = useState<Key[]>([]);
  const [rejectingCompany, setRejectingCompany] = useState<CompanyOnboardingReviewRow | null>(null);
  const [selectedLogDetail, setSelectedLogDetail] = useState<CompanyOnboardingAuditLogDetail | null>(null);
  const [selectedLogCompanyKey, setSelectedLogCompanyKey] = useState<string | null>(null);
  const [logErrorMessage, setLogErrorMessage] = useState<string | null>(null);
  const [isLogDrawerOpen, setIsLogDrawerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLogLoading, setIsLogLoading] = useState(false);
  const latestListRequestIdRef = useRef(0);

  const loadRows = useCallback(async (query: CompanyOnboardingListQuery) => {
    const requestId = latestListRequestIdRef.current + 1;
    latestListRequestIdRef.current = requestId;
    setIsLoading(true);

    try {
      const nextListData = await companyOnboardingApi.list(query);

      if (requestId !== latestListRequestIdRef.current) {
        return false;
      }

      const hasRow = (key: string) => nextListData.items.some((row) => row.key === key);

      setLastListQuery(query);
      setListData(nextListData);
      setSelectedRowKeys((keys) =>
        keys.filter((key) => nextListData.items.some((row) => row.key === key && canApproveCompany(row.status))),
      );
      // 列表刷新后若详情/驳回对象已不在最新任务集合里，说明该 auditTaskId 已过期，直接清空避免继续请求旧详情。
      setRejectingCompany((current) => (current && hasRow(current.key) ? current : null));
      setSelectedLogDetail((current) => (current && hasRow(current.auditTaskId) ? current : null));
      return true;
    } catch (error) {
      if (requestId !== latestListRequestIdRef.current) {
        return false;
      }

      throw error;
    } finally {
      if (requestId === latestListRequestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  const reloadRows = useCallback(() => loadRows(lastListQuery), [lastListQuery, loadRows]);

  const selectedApprovableCount = useMemo(
    () =>
      listData.items.filter((row) => selectedRowKeys.includes(row.key) && canApproveCompany(row.status))
        .length,
    [listData.items, selectedRowKeys],
  );

  const viewCompanyLogs = async (companyKey: string) => {
    setIsLogDrawerOpen(true);
    setSelectedLogCompanyKey(companyKey);
    setIsLogLoading(true);
    setLogErrorMessage(null);
    setSelectedLogDetail(null);

    try {
      const detail = await companyOnboardingApi.logDetail(companyKey, { page: 1, pageSize: 10 });
      setSelectedLogDetail(detail);
    } catch (error) {
      setLogErrorMessage(getSafeCompanyOnboardingAuditErrorMessage(error, '审核日志加载失败，请稍后重试'));
    } finally {
      setIsLogLoading(false);
    }
  };

  const changeLogPage = async (page: number, pageSize = 10) => {
    if (!selectedLogCompanyKey) {
      return;
    }

    setIsLogLoading(true);
    setLogErrorMessage(null);

    try {
      const detail = await companyOnboardingApi.logDetail(selectedLogCompanyKey, { page, pageSize });
      setSelectedLogDetail(detail);
    } catch (error) {
      setLogErrorMessage(getSafeCompanyOnboardingAuditErrorMessage(error, '审核日志加载失败，请稍后重试'));
    } finally {
      setIsLogLoading(false);
    }
  };

  const closeLogDrawer = () => {
    setIsLogDrawerOpen(false);
    setSelectedLogCompanyKey(null);
    setLogErrorMessage(null);
  };

  const approveCompany = async (company: CompanyOnboardingReviewRow) => {
    const result = await companyOnboardingApi.approve({ reviewId: company.key });
    await reloadRows();
    setRejectingCompany(null);
    setSelectedRowKeys((keys) => keys.filter((key) => key !== company.key));

    return { ...company, status: result.status, rejectReason: result.rejectReason };
  };

  const batchApproveCompanies = async () => {
    const approvableCompanies = listData.items.filter(
      (row) => selectedRowKeys.includes(row.key) && canApproveCompany(row.status),
    );
    const results: BatchApproveCompanyResult[] = [];
    let nextCompanyIndex = 0;

    const runWorker = async () => {
      while (nextCompanyIndex < approvableCompanies.length) {
        const company = approvableCompanies[nextCompanyIndex];
        nextCompanyIndex += 1;

        try {
          await companyOnboardingApi.approve({ reviewId: company.key });
          results.push({ company, status: 'approved' });
        } catch (error) {
          results.push({
            company,
            status: 'failed',
            errorMessage: getSafeCompanyOnboardingAuditErrorMessage(error, '审核失败，请稍后重试'),
          });
        }
      }
    };

    await Promise.all(
      Array.from(
        { length: Math.min(BATCH_APPROVE_CONCURRENCY, approvableCompanies.length) },
        () => runWorker(),
      ),
    );

    setSelectedRowKeys([]);
    await reloadRows();

    return results;
  };

  const rejectCompany = async (reason: string) => {
    if (!rejectingCompany) {
      return null;
    }

    const result = await companyOnboardingApi.reject({
      reviewId: rejectingCompany.key,
      reason,
    });

    await reloadRows();
    setSelectedRowKeys((keys) => keys.filter((key) => key !== rejectingCompany.key));
    setRejectingCompany(null);

    return { ...rejectingCompany, status: result.status, rejectReason: result.rejectReason };
  };

  return {
    listData,
    selectedRowKeys,
    setSelectedRowKeys,
    rejectingCompany,
    setRejectingCompany,
    selectedLogDetail,
    logErrorMessage,
    isLogDrawerOpen,
    selectedApprovableCount,
    isLoading,
    isLogLoading,
    loadRows,
    reloadRows,
    viewCompanyLogs,
    changeLogPage,
    closeLogDrawer,
    approveCompany,
    batchApproveCompanies,
    rejectCompany,
  };
}
