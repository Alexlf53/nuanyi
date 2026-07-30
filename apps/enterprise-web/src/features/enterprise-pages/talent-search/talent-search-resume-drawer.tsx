'use client';

import { Avatar, Button, Descriptions, Drawer, Empty, Space, Typography } from 'antd';
import { useEffect, useState } from 'react';

import { DeliveryDetailSection } from '../applications-management-board.config';
import { EnterpriseDetailLoading } from '../../enterprise-shell/enterprise-loading-state';
import { getTalentSearchResume, type TalentSearchResumeRecord } from './talent-search-resume-adapter';

export function TalentSearchResumeDrawer({
  candidateId,
  onClose,
}: {
  candidateId?: string;
  onClose: () => void;
}) {
  const [resume, setResume] = useState<TalentSearchResumeRecord>();
  const [errorMessage, setErrorMessage] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [reloadVersion, setReloadVersion] = useState(0);

  useEffect(() => {
    if (!candidateId) return;

    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      setLoading(true);
      setResume(undefined);
      setErrorMessage(undefined);
      void getTalentSearchResume(candidateId)
        .then((result) => {
          if (active) setResume(result);
        })
        .catch((error: Error) => {
          if (active) setErrorMessage(error.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    });

    return () => {
      active = false;
    };
  }, [candidateId, reloadVersion]);

  return (
    <Drawer
      title={<Typography.Text strong>简历详情</Typography.Text>}
      open={Boolean(candidateId)}
      width={760}
      destroyOnHidden
      onClose={onClose}
    >
      {loading ? <EnterpriseDetailLoading /> : null}
      {errorMessage ? (
        <Empty description={errorMessage}>
          <Button onClick={() => setReloadVersion((current) => current + 1)}>重试</Button>
        </Empty>
      ) : null}
      {resume ? <TalentSearchResumeContent resume={resume} /> : null}
      {!loading && !errorMessage && !resume ? <Empty description="暂无简历详情" /> : null}
    </Drawer>
  );
}

function TalentSearchResumeContent({ resume }: { resume: TalentSearchResumeRecord }) {
  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <DeliveryDetailSection title="头像">
        {resume.avatarUrl ? <Avatar size={88} src={resume.avatarUrl} alt={`${resume.candidateName ?? '候选人'}头像`} /> : '暂无头像'}
      </DeliveryDetailSection>
      <DeliveryDetailSection title="基础信息">
        <Descriptions column={2} size="small">
          <Descriptions.Item label="姓名">{resume.candidateName ?? '未填写'}</Descriptions.Item>
          <Descriptions.Item label="最高学历">{resume.highestEducation ?? '未填写'}</Descriptions.Item>
          <Descriptions.Item label="工作年限">{resume.workYears ?? '未填写'}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>
      <DeliveryDetailSection title="求职期望">
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          {resume.jobExpectations.map((expectation, index) => (
            <DeliveryDetailSection key={expectation.expectationId} title={`求职期望${index + 1}`}>
              <Descriptions column={2} size="small">
                <Descriptions.Item label="期望职位">{expectation.title}</Descriptions.Item>
                <Descriptions.Item label="期望城市">{expectation.cities.join('、')}</Descriptions.Item>
                <Descriptions.Item label="期望薪资">{expectation.salaryExpectation ?? '未填写'}</Descriptions.Item>
                <Descriptions.Item label="期望行业">{expectation.industries?.join('、') ?? '未填写'}</Descriptions.Item>
              </Descriptions>
            </DeliveryDetailSection>
          ))}
          {!resume.jobExpectations.length ? <Empty description="暂无求职期望" /> : null}
        </Space>
      </DeliveryDetailSection>
      <DeliveryDetailSection title="教育经历">
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          {resume.educationExperiences.map((experience, index) => (
            <DeliveryDetailSection key={`${experience.school}-${experience.startMonth}`} title={`教育经历${index + 1}`}>
              <Descriptions column={2} size="small">
                <Descriptions.Item label="学校名称">{experience.school}</Descriptions.Item>
                {experience.degree ? <Descriptions.Item label="学历">{experience.degree}</Descriptions.Item> : null}
                {experience.major ? <Descriptions.Item label="专业">{experience.major}</Descriptions.Item> : null}
                {experience.startMonth ? <Descriptions.Item label="入学时间">{experience.startMonth}</Descriptions.Item> : null}
                {experience.endMonth ? <Descriptions.Item label="毕业时间">{experience.endMonth}</Descriptions.Item> : null}
              </Descriptions>
            </DeliveryDetailSection>
          ))}
          {!resume.educationExperiences.length ? <Empty description="暂无教育经历" /> : null}
        </Space>
      </DeliveryDetailSection>
      <DeliveryDetailSection title="工作经历">
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          {resume.workExperiences.map((experience, index) => (
            <DeliveryDetailSection key={`${experience.company}-${experience.startMonth}`} title={`工作经历${index + 1}`}>
              <Descriptions column={2} size="small">
                <Descriptions.Item label="公司名称">{experience.company}</Descriptions.Item>
                <Descriptions.Item label="职位">{experience.title}</Descriptions.Item>
                {experience.startMonth ? (
                  <Descriptions.Item label="任职时间">
                    {experience.isCurrent
                      ? `${experience.startMonth} 至今`
                      : experience.endMonth
                        ? `${experience.startMonth} 至 ${experience.endMonth}`
                        : experience.startMonth}
                  </Descriptions.Item>
                ) : null}
                {experience.description ? <Descriptions.Item label="工作内容" span={2}>{experience.description}</Descriptions.Item> : null}
                {experience.performance ? <Descriptions.Item label="工作成果 / 业绩" span={2}>{experience.performance}</Descriptions.Item> : null}
              </Descriptions>
            </DeliveryDetailSection>
          ))}
          {!resume.workExperiences.length ? <Empty description="暂无工作经历" /> : null}
        </Space>
      </DeliveryDetailSection>
      <DeliveryDetailSection title="残障认证">
        <Descriptions column={2} size="small">
          <Descriptions.Item label="认证状态">{resume.certificationStatus?.label ?? '未填写'}</Descriptions.Item>
          <Descriptions.Item label="残障类别">{resume.disabilityInfo.disabilityType ?? '未填写'}</Descriptions.Item>
          <Descriptions.Item label="残障等级">{resume.disabilityInfo.disabilityLevel ?? '未填写'}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>
    </Space>
  );
}
