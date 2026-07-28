'use client';

import { SaveOutlined } from '@ant-design/icons';
import type { CompanyIntroductionDto, UpdateCompanyIntroductionRequestDto } from '@nuanyi/shared-kernel';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Divider, Flex, Input, message, Skeleton, Space, Typography } from 'antd';

import { toEnterpriseApiErrorMessage } from '../enterprise-session/enterprise-api-error';
import { notifyCompanyContentCompletionChanged } from './company/company-content-completion-events';
import { EnterpriseErrorToast } from '../enterprise-shell/enterprise-error-toast';
import { getCompanyProfileContent, updateCompanyProfileContent } from './company/company-profile-content-api-adapter';

const introductionFields = [
  { key: 'tagline', label: '宣传语', maxLength: 20, rows: 2 },
  { key: 'overview', label: '公司简介', maxLength: 1000, rows: 6 },
  { key: 'history', label: '发展历程', maxLength: 800, rows: 5 },
  { key: 'honors', label: '荣誉资质', maxLength: 500, rows: 4 },
  { key: 'culture', label: '企业文化', maxLength: 500, rows: 4 },
] as const satisfies ReadonlyArray<{
  key: keyof CompanyIntroductionDto;
  label: string;
  maxLength: number;
  rows: number;
}>;

type IntroductionFieldKey = (typeof introductionFields)[number]['key'];

interface CompanyIntroductionStructureBoardProps {
  canEdit: boolean;
}

export function CompanyIntroductionStructureBoard({ canEdit }: CompanyIntroductionStructureBoardProps) {
  const [messageApi, messageContextHolder] = message.useMessage();
  const [introduction, setIntroduction] = useState<CompanyIntroductionDto>({});
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const applyIntroduction = useCallback((value: CompanyIntroductionDto | null) => {
    setIntroduction(value ?? {});
  }, []);

  const loadIntroduction = useCallback(async () => {
    setLoading(true);
    setLoadError(undefined);
    try {
      const content = await getCompanyProfileContent();
      applyIntroduction(content.introduction);
      setAddress(content.address ?? '');
    } catch (error) {
      setLoadError(toEnterpriseApiErrorMessage(error, '公司介绍加载失败，请稍后重试。'));
    } finally {
      setLoading(false);
    }
  }, [applyIntroduction]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadIntroduction();
    });
  }, [loadIntroduction]);

  function updateField(field: IntroductionFieldKey, value: string) {
    setIntroduction((current) => ({ ...current, [field]: value }));
  }

  async function saveIntroduction() {
    const input: UpdateCompanyIntroductionRequestDto = {
      tagline: introduction.tagline?.trim() || null,
      overview: introduction.overview?.trim() || null,
      history: introduction.history?.trim() || null,
      honors: introduction.honors?.trim() || null,
      culture: introduction.culture?.trim() || null,
    };

    setSaving(true);
    setSaveError(undefined);
    try {
      const content = await updateCompanyProfileContent(
        { address: address.trim(), introduction: input },
        '保存公司介绍失败，请稍后重试。',
      );
      applyIntroduction(content.introduction);
      setAddress(content.address ?? '');
      notifyCompanyContentCompletionChanged('introduction');
      messageApi.success('公司介绍已保存。');
    } catch (error) {
      setSaveError(toEnterpriseApiErrorMessage(error, '保存公司介绍失败，请稍后重试。'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Space className="enterprise-page-stack enterprise-company-content-stack" direction="vertical" size={16} style={{ width: '100%' }}>
      {messageContextHolder}
      {loading ? <Card><Skeleton active paragraph={{ rows: 8 }} /></Card> : null}
      <EnterpriseErrorToast content={loadError ?? saveError} />
      {!loading ? (
        <Card className="enterprise-company-content-card" title="介绍内容">
          <div className="enterprise-company-content-scroll">
            <Space direction="vertical" size={16} style={{ width: '100%' }}>
              {!canEdit ? <Alert type="info" showIcon message="当前账号仅可查看公司介绍" /> : null}
              <section>
                <Flex align="flex-start" gap={16} justify="space-between">
                  <Space direction="vertical" size={8} style={{ flex: 1, minWidth: 0 }}>
                    <Typography.Text strong>详细地址</Typography.Text>
                    {canEdit ? (
                      <Input
                        aria-label="详细地址"
                        placeholder="请输入小程序公开展示的详细地址"
                        value={address}
                        onChange={(event) => setAddress(event.target.value)}
                      />
                    ) : (
                      <Typography.Paragraph style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                        {address || '暂未设置'}
                      </Typography.Paragraph>
                    )}
                  </Space>
                </Flex>
                <Divider style={{ margin: '16px 0' }} />
              </section>
              {introductionFields.map((field, index) => (
                <section key={field.key}>
                  <Flex align="flex-start" gap={16} justify="space-between">
                    <Space direction="vertical" size={8} style={{ flex: 1, minWidth: 0 }}>
                      <Typography.Text strong>{field.label}</Typography.Text>
                      {canEdit ? (
                        <Input.TextArea
                          aria-label={field.label}
                          maxLength={field.maxLength}
                          rows={field.rows}
                          showCount
                          value={introduction[field.key] ?? ''}
                          onChange={(event) => updateField(field.key, event.target.value)}
                        />
                      ) : (
                        <Typography.Paragraph style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                          {introduction[field.key] || '暂未设置'}
                        </Typography.Paragraph>
                      )}
                    </Space>
                  </Flex>
                  {index < introductionFields.length - 1 ? <Divider style={{ margin: '16px 0' }} /> : null}
                </section>
              ))}
            </Space>
          </div>
          {canEdit ? <div className="enterprise-company-action-footer"><Flex justify="flex-end"><Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={() => void saveIntroduction()}>保存</Button></Flex></div> : null}
        </Card>
      ) : null}
    </Space>
  );
}
