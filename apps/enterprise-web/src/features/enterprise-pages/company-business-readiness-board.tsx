'use client';

import { SaveOutlined } from '@ant-design/icons';
import type { EnterpriseSession } from '@nuanyi/shared-kernel';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Button, Card, Empty, Flex, Form, Input, Skeleton, Space } from 'antd';

import {
  createCompanyOnboardingSessionContext,
  getCompanyBusiness,
  saveCompanyBusiness,
} from './company/company-onboarding-api-adapter';
import { PageSection } from './page-section';

interface CompanyBusinessFormValues {
  mainBusiness: string;
}

export function CompanyBusinessBoard({ session }: { session: EnterpriseSession }) {
  const [form] = Form.useForm<CompanyBusinessFormValues>();
  const sessionContext = useMemo(() => createCompanyOnboardingSessionContext(session), [session]);
  const mainBusiness = Form.useWatch('mainBusiness', form);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const loadBusiness = useCallback(async () => {
    setLoading(true);
    setLoadError(undefined);
    try {
      form.setFieldsValue({ mainBusiness: await getCompanyBusiness(sessionContext) });
    } catch (error) {
      setLoadError(getReadableCompanyBusinessError(error, '主营业务暂不可用，请稍后重试'));
    } finally {
      setLoading(false);
    }
  }, [form, sessionContext]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadBusiness();
    });
  }, [loadBusiness]);

  async function handleSave(values: CompanyBusinessFormValues) {
    setSaving(true);
    setSaveError(undefined);
    try {
      form.setFieldsValue({
        mainBusiness: await saveCompanyBusiness(values.mainBusiness.trim(), sessionContext),
      });
    } catch (error) {
      setSaveError(getReadableCompanyBusinessError(error, '保存主营业务失败，请稍后重试'));
    } finally {
      setSaving(false);
    }
  }

  const isEmpty = !loading && !loadError && !mainBusiness?.trim();

  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageSection
        title="主营业务"
        description="维护对外展示的核心产品、服务与行业能力。"
      />
      {loading ? <Card><Skeleton active paragraph={{ rows: 6 }} /></Card> : null}
      {loadError ? (
        <Alert
          type="error"
          showIcon
          title="主营业务加载失败"
          description={loadError}
          action={<Button size="small" onClick={() => void loadBusiness()}>重新加载</Button>}
        />
      ) : null}
      {saveError ? (
        <Alert
          type="error"
          showIcon
          title="主营业务保存失败"
          description={saveError}
        />
      ) : null}
      {!loading && !loadError ? (
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Card title="主营业务">
            <Space orientation="vertical" size={16} style={{ width: '100%' }}>
              {isEmpty ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂未填写主营业务" /> : null}
              <Form.Item name="mainBusiness" style={{ marginBottom: 0 }}>
                <Input.TextArea
                  rows={10}
                  maxLength={2000}
                  showCount
                  placeholder="介绍公司的核心产品、服务与行业能力"
                />
              </Form.Item>
              <Flex justify="flex-end">
                <Button type="primary" htmlType="submit" loading={saving} icon={<SaveOutlined />}>
                  保存主营业务
                </Button>
              </Flex>
            </Space>
          </Card>
        </Form>
      ) : null}
    </Space>
  );
}

function getReadableCompanyBusinessError(error: unknown, fallback: string): string {
  return error instanceof Error && error.message.trim() ? error.message : fallback;
}
