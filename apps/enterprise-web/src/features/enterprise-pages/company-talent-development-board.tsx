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
import { Alert, Button, Card, Divider, Empty, Flex, Input, Skeleton, Space, Tag, Typography } from 'antd';

import { toEnterpriseApiErrorMessage } from '../enterprise-session/enterprise-api-error';
import { getCompanyProfileContent, updateCompanyProfileContent } from './company/company-profile-content-api-adapter';
import { PageSection } from './page-section';

type TalentGroup = CompanyTalentDevelopmentDisplayMetaDto['groups'][number];
type TalentGroupField = TalentGroup['field'];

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
  saving: boolean;
  onChange: (code: TCode, checked: boolean) => void;
  onSave: () => void;
}

function TalentGroupSection<TCode extends string>({ group, selectedCodes, canEdit, saving, onChange, onSave }: TalentGroupSectionProps<TCode>) {
  const selectedItems = group.items.filter((item) => selectedCodes.includes(item.code));
  return (
    <section key={group.code}>
      <Flex align="flex-start" gap={16} justify="space-between">
        <Space direction="vertical" size={8} style={{ flex: 1, minWidth: 0 }}>
          <Typography.Text strong>{group.label}</Typography.Text>
          {canEdit ? (
            <Space wrap size={[8, 8]}>
              {group.items.map((item) => (
                <Tag.CheckableTag key={item.code} checked={selectedCodes.includes(item.code)} onChange={(checked) => onChange(item.code, checked)}>
                  {item.label}
                </Tag.CheckableTag>
              ))}
            </Space>
          ) : selectedItems.length > 0 ? (
            <Space wrap size={[8, 8]}>{selectedItems.map((item) => <Tag key={item.code}>{item.label}</Tag>)}</Space>
          ) : <Typography.Text type="secondary">暂未设置</Typography.Text>}
        </Space>
        {canEdit ? <Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={onSave}>保存</Button> : null}
      </Flex>
      <Divider style={{ margin: '16px 0' }} />
    </section>
  );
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

  function updatePromotionCodes(code: CompanyPromotionCode, checked: boolean) {
    setTalentDevelopment((current) => ({ ...current, promotionCodes: checked ? [...current.promotionCodes, code] : current.promotionCodes.filter((item) => item !== code) }));
  }

  function updateIncentiveCodes(code: CompanyIncentiveCode, checked: boolean) {
    setTalentDevelopment((current) => ({ ...current, incentiveCodes: checked ? [...current.incentiveCodes, code] : current.incentiveCodes.filter((item) => item !== code) }));
  }

  function updateTrainingCodes(code: CompanyTrainingCode, checked: boolean) {
    setTalentDevelopment((current) => ({ ...current, trainingCodes: checked ? [...current.trainingCodes, code] : current.trainingCodes.filter((item) => item !== code) }));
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

  function renderGroup(group: TalentGroup) {
    if (group.field === 'promotionCodes') {
      return <TalentGroupSection group={group} selectedCodes={talentDevelopment.promotionCodes} canEdit={canEdit} saving={savingField === group.field} onChange={updatePromotionCodes} onSave={() => void saveGroup(group.field)} />;
    }
    if (group.field === 'incentiveCodes') {
      return <TalentGroupSection group={group} selectedCodes={talentDevelopment.incentiveCodes} canEdit={canEdit} saving={savingField === group.field} onChange={updateIncentiveCodes} onSave={() => void saveGroup(group.field)} />;
    }
    return <TalentGroupSection group={group} selectedCodes={talentDevelopment.trainingCodes} canEdit={canEdit} saving={savingField === group.field} onChange={updateTrainingCodes} onSave={() => void saveGroup(group.field)} />;
  }

  const isEmpty = talentDevelopment.promotionCodes.length === 0
    && talentDevelopment.incentiveCodes.length === 0
    && talentDevelopment.trainingCodes.length === 0
    && !talentDevelopment.moreInfo;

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
            {companyTalentDevelopmentDisplayMeta.groups.map(renderGroup)}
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
