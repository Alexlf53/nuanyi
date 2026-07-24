'use client';

import { SaveOutlined } from '@ant-design/icons';
import type {
  CompanyIncentiveCode,
  CompanyPromotionCode,
  CompanyTalentDevelopmentDisplayMetaDto,
  CompanyTalentDevelopmentDto,
  CompanyTrainingCode,
  UpdateCompanyTalentDevelopmentRequestDto,
} from '@nuanyi/shared-kernel';
import { companyTalentDevelopmentDisplayMeta } from '@nuanyi/shared-kernel';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Divider, Flex, Input, message, Skeleton, Space, Tag, Typography } from 'antd';

import { toEnterpriseApiErrorMessage } from '../enterprise-session/enterprise-api-error';
import { notifyCompanyContentCompletionChanged } from './company/company-content-completion-events';
import { getCompanyProfileContent, updateCompanyProfileContent } from './company/company-profile-content-api-adapter';

type TalentGroup = CompanyTalentDevelopmentDisplayMetaDto['groups'][number];

const emptyTalentDevelopment: CompanyTalentDevelopmentDto = {
  promotionCodes: [],
  incentiveCodes: [],
  trainingCodes: [],
};

interface CompanyTalentDevelopmentBoardProps {
  canEdit: boolean;
}

interface TalentGroupSectionProps<TCode extends string> {
  group: { code: string; label: string; items: ReadonlyArray<{ code: TCode; label: string }> };
  selectedCodes: TCode[];
  canEdit: boolean;
  onChange: (code: TCode, checked: boolean) => void;
}

function TalentGroupSection<TCode extends string>({ group, selectedCodes, canEdit, onChange }: TalentGroupSectionProps<TCode>) {
  const selectedItems = group.items.filter((item) => selectedCodes.includes(item.code));
  return (
    <section key={group.code}>
      <Flex align="flex-start" gap={16} justify="space-between">
        <Space direction="vertical" size={8} style={{ flex: 1, minWidth: 0 }}>
          <Typography.Text className="enterprise-company-choice-heading">{group.label}</Typography.Text>
          {canEdit ? (
            <Space wrap size={[12, 12]}>
              {group.items.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  className={`enterprise-company-choice${selectedCodes.includes(item.code) ? ' is-selected' : ''}`}
                  aria-pressed={selectedCodes.includes(item.code)}
                  onClick={() => onChange(item.code, !selectedCodes.includes(item.code))}
                >
                  {item.label}
                </button>
              ))}
            </Space>
          ) : selectedItems.length > 0 ? (
            <Space wrap size={[8, 8]}>{selectedItems.map((item) => <Tag className="enterprise-company-option-tag" key={item.code}>{item.label}</Tag>)}</Space>
          ) : <Typography.Text type="secondary">暂未设置</Typography.Text>}
        </Space>
      </Flex>
      <Divider className="enterprise-company-choice-divider" />
    </section>
  );
}

export function CompanyTalentDevelopmentBoard({ canEdit }: CompanyTalentDevelopmentBoardProps) {
  const [messageApi, messageContextHolder] = message.useMessage();
  const [talentDevelopment, setTalentDevelopment] = useState<CompanyTalentDevelopmentDto>(emptyTalentDevelopment);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();
  const [saveError, setSaveError] = useState<string>();
  const [saving, setSaving] = useState(false);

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

  function updatePromotionCodes(code: CompanyPromotionCode, checked: boolean) {
    setTalentDevelopment((current) => ({ ...current, promotionCodes: checked ? [...current.promotionCodes, code] : current.promotionCodes.filter((item) => item !== code) }));
  }

  function updateIncentiveCodes(code: CompanyIncentiveCode, checked: boolean) {
    setTalentDevelopment((current) => ({ ...current, incentiveCodes: checked ? [...current.incentiveCodes, code] : current.incentiveCodes.filter((item) => item !== code) }));
  }

  function updateTrainingCodes(code: CompanyTrainingCode, checked: boolean) {
    setTalentDevelopment((current) => ({ ...current, trainingCodes: checked ? [...current.trainingCodes, code] : current.trainingCodes.filter((item) => item !== code) }));
  }

  async function saveTalentDevelopment() {
    const input: UpdateCompanyTalentDevelopmentRequestDto = {
      promotionCodes: talentDevelopment.promotionCodes.length ? talentDevelopment.promotionCodes : null,
      incentiveCodes: talentDevelopment.incentiveCodes.length ? talentDevelopment.incentiveCodes : null,
      trainingCodes: talentDevelopment.trainingCodes.length ? talentDevelopment.trainingCodes : null,
      moreInfo: talentDevelopment.moreInfo?.trim() || null,
    };

    setSaving(true);
    setSaveError(undefined);
    try {
      const content = await updateCompanyProfileContent(
        { talentDevelopment: input },
        '保存人才发展失败，请稍后重试。',
      );
      applyTalentDevelopment(content.talentDevelopment);
      notifyCompanyContentCompletionChanged('talent-development');
      messageApi.success('人才发展已保存。');
    } catch (error) {
      setSaveError(toEnterpriseApiErrorMessage(error, '保存人才发展失败，请稍后重试。'));
    } finally {
      setSaving(false);
    }
  }

  function renderGroup(group: TalentGroup) {
    if (group.field === 'promotionCodes') {
      return <TalentGroupSection group={group} selectedCodes={talentDevelopment.promotionCodes} canEdit={canEdit} onChange={updatePromotionCodes} />;
    }
    if (group.field === 'incentiveCodes') {
      return <TalentGroupSection group={group} selectedCodes={talentDevelopment.incentiveCodes} canEdit={canEdit} onChange={updateIncentiveCodes} />;
    }
    return <TalentGroupSection group={group} selectedCodes={talentDevelopment.trainingCodes} canEdit={canEdit} onChange={updateTrainingCodes} />;
  }

  return (
    <Space className="enterprise-page-stack enterprise-company-content-stack" direction="vertical" size={16} style={{ width: '100%' }}>
      {messageContextHolder}
      {loading ? <Card><Skeleton active paragraph={{ rows: 8 }} /></Card> : null}
      {loadError ? <Alert type="error" showIcon message="人才发展加载失败" description={loadError} action={<Button size="small" onClick={() => void loadTalentDevelopment()}>重新加载</Button>} /> : null}
      {saveError ? <Alert type="error" showIcon message="人才发展保存失败" description={saveError} /> : null}
      {!loading && !loadError ? (
        <Card className="enterprise-company-content-card" title="人才发展内容">
          <div className="enterprise-company-content-scroll">
            <Space direction="vertical" size={16} style={{ width: '100%' }}>
              {!canEdit ? <Alert type="info" showIcon message="当前账号仅可查看人才发展" /> : null}
              {companyTalentDevelopmentDisplayMeta.groups.map(renderGroup)}
              <section>
                <Flex align="flex-start" gap={16}>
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
                </Flex>
              </section>
            </Space>
          </div>
          {canEdit ? <div className="enterprise-company-action-footer"><Flex justify="flex-end" gap={12}><Button onClick={() => setTalentDevelopment((current) => ({ ...current, promotionCodes: [], incentiveCodes: [], trainingCodes: [] }))} disabled={talentDevelopment.promotionCodes.length === 0 && talentDevelopment.incentiveCodes.length === 0 && talentDevelopment.trainingCodes.length === 0}>清空</Button><Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={() => void saveTalentDevelopment()}>保存</Button></Flex></div> : null}
        </Card>
      ) : null}
    </Space>
  );
}
