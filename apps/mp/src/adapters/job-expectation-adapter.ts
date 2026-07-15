import { expectations } from './mp-fixture';

export interface JobExpectationFormField {
  id: string;
  label: string;
  value: string;
  required: boolean;
  placeholder: string;
  helperText: string;
}

export interface JobExpectationStatusOption {
  id: string;
  label: string;
}

export interface JobExpectationBoundaryRule {
  id: string;
  title: string;
  description: string;
}

export interface JobExpectationEditAction {
  text: string;
  disabled: boolean;
  unavailableText: string;
}

export interface JobExpectationEditorViewModel {
  title: string;
  description: string;
  countText: string;
  selectedExpectationId: string;
  currentSectionTitle: string;
  editorSectionTitle: string;
  statusSectionTitle: string;
  boundaryRulesTitle: string;
  modeText: string;
  addAction: JobExpectationEditAction;
  jobSeekingStatus: {
    label: string;
    selected: string;
    options: JobExpectationStatusOption[];
  };
  salaryMode: {
    label: string;
    selected: string;
    options: JobExpectationStatusOption[];
    helperText: string;
  };
  expectations: Array<{
    id: string;
    title: string;
    workCity: string;
    salaryRange: string;
    industry: string;
    otherCities: string[];
    isCurrent: boolean;
    tagText: string;
    editAction: JobExpectationEditAction;
    deleteAction: JobExpectationEditAction;
  }>;
  formFields: JobExpectationFormField[];
  boundaryRules: JobExpectationBoundaryRule[];
  guidance: string[];
  saveAction: JobExpectationEditAction;
  publicFoundationGaps: string[];
}

const jobSeekingStatusOptions: JobExpectationStatusOption[] = [
  { id: 'available-now', label: '离职-随时到岗' },
  { id: 'available-within-month', label: '在职-月内到岗' },
  { id: 'considering', label: '在职-考虑机会' },
  { id: 'not-considering', label: '在职-暂不考虑' }
];

const salaryModeOptions: JobExpectationStatusOption[] = [
  { id: 'range', label: '填写区间' },
  { id: 'negotiable', label: '面议' }
];

export function createJobExpectationEditorViewModel(): JobExpectationEditorViewModel {
  const selectedExpectation = expectations.find((item) => item.isCurrent) ?? expectations[0];
  const hasReachedLimit = expectations.length >= 3;
  const addAction: JobExpectationEditAction = {
    text: '新增期望',
    disabled: true,
    unavailableText: hasReachedLimit ? '已达 3 条上限，新增能力接入后再开放' : '新增能力正在接入，当前先展示已有求职期望'
  };

  return {
    title: '求职期望',
    description: '管理期望职位、城市、薪资和行业，后续用于职位筛选与投递前确认。',
    countText: `已添加 ${expectations.length}/3 项，至少保留 1 项`,
    selectedExpectationId: selectedExpectation.id,
    currentSectionTitle: '当前期望',
    editorSectionTitle: '编辑期望',
    statusSectionTitle: '求职状态',
    boundaryRulesTitle: '填写边界',
    modeText: '编辑当前期望',
    addAction,
    jobSeekingStatus: {
      label: '当前求职状态',
      selected: '离职-随时到岗',
      options: jobSeekingStatusOptions
    },
    salaryMode: {
      label: '薪资方式',
      selected: '填写区间',
      options: salaryModeOptions,
      helperText: '选择面议时请补充薪资说明。'
    },
    expectations: expectations.map((item, index) => {
      const isLastExpectation = expectations.length <= 1;

      return {
        ...item,
        otherCities: index === 0 ? ['上海', '苏州'] : [],
        tagText: item.isCurrent ? '当前使用' : '可编辑',
        editAction: {
          text: '编辑',
          disabled: true,
          unavailableText: '编辑保存暂不可用'
        },
        deleteAction: {
          text: '删除',
          disabled: true,
      unavailableText: isLastExpectation ? '至少保留 1 条求职期望' : '删除暂不可用'
        }
      };
    }),
    formFields: [
      {
        id: 'work-city',
        label: '工作城市',
        value: selectedExpectation.workCity,
        required: true,
        placeholder: '请选择工作城市',
        helperText: '必填，可先填写主要工作城市。'
      },
      {
        id: 'job-title',
        label: '期望职位',
        value: selectedExpectation.title,
        required: true,
        placeholder: '请输入期望职位',
        helperText: '必填，可写岗位名称或岗位方向。'
      },
      {
        id: 'interested-cities',
        label: '其他感兴趣城市',
        value: '上海、苏州',
        required: false,
        placeholder: '可填写多个城市',
        helperText: '选填，多个城市用顿号分隔。'
      },
      {
        id: 'salary-range',
        label: '薪资要求',
        value: selectedExpectation.salaryRange,
        required: true,
        placeholder: '请输入期望薪资或面议',
        helperText: '必填，请填写薪资或面议。'
      },
      {
        id: 'industry',
        label: '期望行业',
        value: selectedExpectation.industry,
        required: false,
        placeholder: '可填写不限',
        helperText: '选填，默认可填写“不限”。'
      }
    ],
    boundaryRules: [
      {
        id: 'minimum',
        title: '至少 1 条',
        description: '删除最后 1 条期望时请先编辑其他期望。'
      },
      {
        id: 'maximum',
        title: hasReachedLimit ? '已达 3 条上限' : '最多 3 条',
        description: hasReachedLimit ? '新增入口暂不可用。' : '最多保留 3 条求职期望。'
      },
      {
        id: 'required',
        title: '必填项',
        description: '工作城市、期望职位、薪资要求必须有文字提示，不只靠颜色表达。'
      },
      {
        id: 'negotiable',
        title: '面议边界',
        description: '薪资面议需要补充说明。'
      }
    ],
    guidance: [
      '请完善求职期望后再保存。',
      '就业支持与无障碍偏好暂不可设置。',
      '到岗时间沿用求职状态展示，不单独新增跨端字段。'
    ],
    saveAction: {
      text: '保存期望',
      disabled: true,
      unavailableText: '保存暂不可用'
    },
    publicFoundationGaps: [
      '求职状态选项需要公共底座统一字典来源。',
      '薪资面议、行业和城市选择需要稳定跨端字段契约。',
      '就业支持与无障碍偏好暂不可设置。'
    ]
  };
}

export function cloneJobExpectationFormFields(fields: JobExpectationFormField[]) {
  return fields.map((item) => ({ ...item }));
}
