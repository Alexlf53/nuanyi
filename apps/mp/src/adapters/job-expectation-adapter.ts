import { expectations } from './mp-fixture';

export interface JobExpectationFormField {
  id: string;
  label: string;
  value: string;
  required: boolean;
  placeholder: string;
}

export interface JobExpectationStatusOption {
  id: string;
  label: string;
}

export interface JobExpectationEditorViewModel {
  title: string;
  description: string;
  countText: string;
  selectedExpectationId: string;
  jobSeekingStatus: {
    label: string;
    selected: string;
    options: JobExpectationStatusOption[];
  };
  expectations: Array<{
    id: string;
    title: string;
    workCity: string;
    salaryRange: string;
    industry: string;
    otherCities: string[];
    isCurrent: boolean;
  }>;
  formFields: JobExpectationFormField[];
  guidance: string[];
  saveAction: {
    text: string;
    disabled: boolean;
    unavailableText: string;
  };
  publicFoundationGaps: string[];
}

const jobSeekingStatusOptions: JobExpectationStatusOption[] = [
  { id: 'available-now', label: '离职-随时到岗' },
  { id: 'available-within-month', label: '在职-月内到岗' },
  { id: 'considering', label: '在职-考虑机会' },
  { id: 'not-considering', label: '在职-暂不考虑' }
];

export function createJobExpectationEditorViewModel(): JobExpectationEditorViewModel {
  const selectedExpectation = expectations.find((item) => item.isCurrent) ?? expectations[0];

  return {
    title: '求职期望',
    description: '管理期望职位、城市、薪资和行业，后续用于职位筛选与投递前确认。',
    countText: `已添加 ${expectations.length}/3 项，至少保留 1 项`,
    selectedExpectationId: selectedExpectation.id,
    jobSeekingStatus: {
      label: '当前求职状态',
      selected: '离职-随时到岗',
      options: jobSeekingStatusOptions
    },
    expectations: expectations.map((item, index) => ({
      ...item,
      otherCities: index === 0 ? ['上海', '苏州'] : []
    })),
    formFields: [
      {
        id: 'work-city',
        label: '工作城市',
        value: selectedExpectation.workCity,
        required: true,
        placeholder: '请选择工作城市'
      },
      {
        id: 'job-title',
        label: '期望职位',
        value: selectedExpectation.title,
        required: true,
        placeholder: '请输入期望职位'
      },
      {
        id: 'interested-cities',
        label: '其他感兴趣城市',
        value: '上海、苏州',
        required: false,
        placeholder: '可填写多个城市'
      },
      {
        id: 'salary-range',
        label: '薪资要求',
        value: selectedExpectation.salaryRange,
        required: true,
        placeholder: '请输入期望薪资或面议'
      },
      {
        id: 'industry',
        label: '期望行业',
        value: selectedExpectation.industry,
        required: false,
        placeholder: '可填写不限'
      }
    ],
    guidance: [
      '当前页面先保留资料整理入口，保存能力接入后再写入账号资料。',
      '就业支持与无障碍偏好需等待统一字段来源，本页暂不新增本地字典。'
    ],
    saveAction: {
      text: '保存期望',
      disabled: true,
      unavailableText: '保存能力正在接入，当前不会改动账号资料'
    },
    publicFoundationGaps: [
      '求职状态选项需要公共底座统一字典来源。',
      '薪资面议、行业和城市选择需要稳定跨端字段契约。',
      '就业支持与无障碍偏好字段需要后续产品/API 契约确认。'
    ]
  };
}
