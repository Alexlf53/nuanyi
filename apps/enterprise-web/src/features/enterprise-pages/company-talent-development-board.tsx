'use client';

import { SaveOutlined } from '@ant-design/icons';
import type { CompanyTalentDevelopmentDto, UpdateCompanyTalentDevelopmentRequestDto } from '@nuanyi/shared-kernel';
import { companyTalentDevelopmentDisplayMeta } from '@nuanyi/shared-kernel';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Divider, Empty, Flex, Input, Skeleton, Space, Tag, Typography } from 'antd';

import { toEnterpriseApiErrorMessage } from '../enterprise-session/enterprise-api-error';
import { getCompanyProfileContent, updateCompanyProfileContent } from './company/company-profile-content-api-adapter';
import { PageSection } from './page-section';

const talentGroupFields = ['promotionCodes', 'incentiveCodes', 'trainingCodes'] as const;

type TalentGroupField = (typeof talentGroupFields)[number];

const emptyTalentDevelopment: CompanyTalentDevelopmentDto = {
  promotionCodes: [],
  incentiveCodes: [],
  trainingCodes: [],
};

interface CompanyTalentDevelopmentBoardProps {
  canEdit: boolean;
}

export function CompanyTalentDevelopmentBoard({ canEdit }: CompanyTalentDevelopmentBoardProps) {
  const [talentDevelopment, setTalentDevelopment] = useState<CompanyTalentDevelopmentDto>(emptyTalentDevelopment);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [savingField, setSavingField] = useState<TalentGroupField | 'moreInfo'>();

  const applyTalentDevelopment = useCallback((value: CompanyTalentDevelopmentDto | null) => {
    setTalentDevelopment(value ?? emptyTalentDevelopment);
  }, []);

  const loadTalentDevelopment = useCallback(async () => {
    setLoading(true);
    setLoadError(undefined);
    try {
      applyTalentDevelopment((await getCompanyProfileContent()).talentDevelopment);
    } catch (error) {
      setLoadError(toEnterpriseApiErrorMessage(error, '人才发展加载失败，请稍后重试。'));
    } finally {
      setLoading(false);
    }
  }, [applyTalentDevelopment]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadTalentDevelopment();
    });
  }, [loadTalentDevelopment]);

  function updateGroup(field: TalentGroupField, code: string, checked: boolean) {
    setTalentDevelopment((current) => {
      if (field === 'promotionCodes') {
        return { ...current, promotionCodes: checked ? [...current.promotionCodes, code as never] : current.promotionCodes.filter((item) => item !== code) };
      }
      if (field === 'incentiveCodes') {
        return { ...current, incentiveCodes: checked ? [...current.incentiveCodes, code as never] : current.incentiveCodes.filter((item) => item !== code) };
      }
      return { ...current, trainingCodes: checked ? [...current.trainingCodes, code as never] : current.trainingCodes.filter((item) => item !== code) };
    });
  }

  function groupInput(field: TalentGroupField): UpdateCompanyTalentDevelopmentRequestDto {
    if (field === 'promotionCodes') return { promotionCodes: talentDevelopment.promotionCodes.length ? talentDevelopment.promotionCodes : null };
    if (field === 'incentiveCodes') return { incentiveCodes: talentDevelopment.incentiveCodes.length ? talentDevelopment.incentiveCodes : null };
    return { trainingCodes: talentDevelopment.trainingCodes.length ? talentDevelopment.trainingCodes : null };
  }

  function applySavedField(field: TalentGroupField, value: CompanyTalentDevelopmentDto | null) {
    const next = value ?? emptyTalentDevelopment;
    setTalentDevelopment((current) => ({ ...current, [field]: next[field] }));
  }

  async function saveGroup(field: TalentGroupField) {
    setSavingField(field);
    setSaveError(undefined);
    try {
      const content = await updateCompanyProfileContent(
        { talentDevelopment: groupInput(field) },
        '保存人才发展失败，请稍后重试。',
      );
      applySavedField(field, content.talentDevelopment);
    } catch (error) {
      setSaveError(toEnterpriseApiErrorMessage(error, '保存人才发展失败，请稍后重试。'));
    } finally {
      setSavingField(undefined);
    }
  }

  async function saveMoreInfo() {
    const moreInfo = talentDevelopment.moreInfo?.trim() || null;
    const input: UpdateCompanyTalentDevelopmentRequestDto = { moreInfo };

    setSavingField('moreInfo');
    setSaveError(undefined);
    try {
      const content = await updateCompanyProfileContent(
        { talentDevelopment: input },
        '保存人才发展失败，请稍后重试。',
      );
      setTalentDevelopment((current) => ({ ...current, moreInfo: content.talentDevelopment?.moreInfo }));
    } catch (error) {
      setSaveError(toEnterpriseApiErrorMessage(error, '保存人才发展失败，请稍后重试。'));
    } finally {
      setSavingField(undefined);
    }
  }

  const isEmpty = talentGroupFields.every((field) => talentDevelopment[field].length === 0) && !talentDevelopment.moreInfo;

  return (
    <Space className="enterprise-page-stack" direction="vertical" size={16} style={{ width: '100%' }}>
      <PageSection title="人才发展" description="维护对求职者公开的人才发展内容。" />
      {loading ? <Card><Skeleton active paragraph={{ rows: 8 }} /></Card> : null}
      {loadError ? <Alert type="error" showIcon message="人才发展加载失败" description={loadError} action={<Button size="small" onClick={() => void loadTalentDevelopment()}>重新加载</Button>} /> : null}
      {saveError ? <Alert type="error" showIcon message="人才发展保存失败" description={saveError} /> : null}
      {!loading && !loadError ? (
        <Card title="人才发展内容">
          <Space direction="vertical" size={16} style={{ width: '100%' }}>
            {!canEdit ? <Alert type="info" showIcon message="当前账号仅可查看人才发展" /> : null}
            {isEmpty && !canEdit ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂未设置人才发展" /> : null}
            {companyTalentDevelopmentDisplayMeta.groups.map((group, index) => {
              const field = talentGroupFields[index]!;
              const selectedCodes = talentDevelopment[field] as string[];
              const selectedItems = group.items.filter((item) => selectedCodes.includes(item.code));
              return (
                <section key={group.code}>
                  <Flex align="flex-start" gap={16} justify="space-between">
                    <Space direction="vertical" size={8} style={{ flex: 1, minWidth: 0 }}>
                      <Typography.Text strong>{group.label}</Typography.Text>
                      {canEdit ? (
                        <Space wrap size={[8, 8]}>
                          {group.items.map((item) => (
                            <Tag.CheckableTag
                              key={item.code}
                              checked={selectedCodes.includes(item.code)}
                              onChange={(checked) => updateGroup(field, item.code, checked)}
                            >
                              {item.label}
                            </Tag.CheckableTag>
                          ))}
                        </Space>
                      ) : selectedItems.length > 0 ? (
                        <Space wrap size={[8, 8]}>
                          {selectedItems.map((item) => <Tag key={item.code}>{item.label}</Tag>)}
                        </Space>
                      ) : <Typography.Text type="secondary">暂未设置</Typography.Text>}
                    </Space>
                    {canEdit ? <Button type="primary" icon={<SaveOutlined />} loading={savingField === field} onClick={() => void saveGroup(field)}>保存</Button> : null}
                  </Flex>
                  <Divider style={{ margin: '16px 0' }} />
                </section>
              );
            })}
            <section>
              <Flex align="flex-start" gap={16} justify="space-between">
                <Space direction="vertical" size={8} style={{ flex: 1, minWidth: 0 }}>
                  <Typography.Text strong>更多信息</Typography.Text>
                  {canEdit ? (
                    <Input.TextArea
                      aria-label="更多信息"
                      maxLength={500}
                      rows={5}
                      showCount
                      value={talentDevelopment.moreInfo ?? ''}
                      onChange={(event) => setTalentDevelopment((current) => ({ ...current, moreInfo: event.target.value }))}
                    />
                  ) : (
                    <Typography.Paragraph style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                      {talentDevelopment.moreInfo || '暂未设置'}
                    </Typography.Paragraph>
                  )}
                </Space>
                {canEdit ? <Button type="primary" icon={<SaveOutlined />} loading={savingField === 'moreInfo'} onClick={() => void saveMoreInfo()}>保存</Button> : null}
              </Flex>
            </section>
          </Space>
        </Card>
      ) : null}
    </Space>
  );
}
