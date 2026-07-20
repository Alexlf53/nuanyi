'use client';

import { SaveOutlined } from '@ant-design/icons';
import type { EnterpriseSession } from '@nuanyi/shared-kernel';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Button, Card, Empty, Flex, Form, Input, Skeleton, Space } from 'antd';

import {
  createCompanyOnboardingSessionContext,
  getCompanyIntroduction,
  saveCompanyIntroduction,
} from './company/company-onboarding-api-adapter';
import { PageSection } from './page-section';

interface CompanyIntroductionFormValues {
  companyIntroduction: string;
}

export function CompanyIntroductionBoard({ session }: { session: EnterpriseSession }) {
  const [form] = Form.useForm<CompanyIntroductionFormValues>();
  const sessionContext = useMemo(() => createCompanyOnboardingSessionContext(session), [session]);
  const companyIntroduction = Form.useWatch('companyIntroduction', form);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const loadIntroduction = useCallback(async () => {
    setLoading(true);
    setLoadError(undefined);
    try {
      form.setFieldsValue({ companyIntroduction: await getCompanyIntroduction(sessionContext) });
    } catch (error) {
      setLoadError(getReadableCompanyIntroductionError(error, '公司介绍暂不可用，请稍后重试'));
    } finally {
      setLoading(false);
    }
  }, [form, sessionContext]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadIntroduction();
    });
  }, [loadIntroduction]);

  async function handleSave(values: CompanyIntroductionFormValues) {
    setSaving(true);
    setSaveError(undefined);
    try {
      form.setFieldsValue({
        companyIntroduction: await saveCompanyIntroduction(values.companyIntroduction.trim(), sessionContext),
      });
    } catch (error) {
      setSaveError(getReadableCompanyIntroductionError(error, '保存公司介绍失败，请稍后重试'));
    } finally {
      setSaving(false);
    }
  }

  const isEmpty = !loading && !loadError && !companyIntroduction?.trim();

  return (
    <Space className="enterprise-page-stack" orientation="vertical" size={16} style={{ width: '100%' }}>
      <PageSection
        title="公司介绍"
        description="维护对外展示的公司文化、团队与发展故事。"
      />
      {loading ? <Card><Skeleton active paragraph={{ rows: 6 }} /></Card> : null}
      {loadError ? (
        <Alert
          type="error"
          showIcon
          title="公司介绍加载失败"
          description={loadError}
          action={<Button size="small" onClick={() => void loadIntroduction()}>重新加载</Button>}
        />
      ) : null}
      {saveError ? (
        <Alert
          type="error"
          showIcon
          title="公司介绍保存失败"
          description={saveError}
        />
      ) : null}
      {!loading && !loadError ? (
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Card title="公司介绍">
            <Space orientation="vertical" size={16} style={{ width: '100%' }}>
              {isEmpty ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂未填写公司介绍" /> : null}
              <Form.Item name="companyIntroduction" style={{ marginBottom: 0 }}>
                <Input.TextArea
                  rows={10}
                  maxLength={2000}
                  showCount
                  placeholder="介绍公司的文化、团队与发展故事"
                />
              </Form.Item>
              <Flex justify="flex-end">
                <Button type="primary" htmlType="submit" loading={saving} icon={<SaveOutlined />}>
                  保存介绍
                </Button>
              </Flex>
            </Space>
          </Card>
        </Form>
      ) : null}
    </Space>
  );
}

function getReadableCompanyIntroductionError(error: unknown, fallback: string): string {
  return error instanceof Error && error.message.trim() ? error.message : fallback;
}
