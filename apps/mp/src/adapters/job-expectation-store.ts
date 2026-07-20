import {
  fetchMiniappProfileJobExpectation,
  saveMiniappProfileJobExpectation,
  type MiniappCurrentJobExpectationProfileDto,
  type SaveMiniappJobExpectationSegmentRequestDto
} from './miniapp-preference-api';
import {
  MAX_EXPECTATIONS,
  type StoredJobExpectation,
  normalizeStoredExpectations,
} from './job-expectation-mapper';
import { shouldUseLocalFallback } from './job-expectation-policy';
import {
  readCurrentExpectationId,
  readStoredExpectations,
  writeCurrentExpectationId,
  writeStoredExpectations
} from './job-expectation-storage';

export interface JobExpectationFormValues {
  workCity: string;
  jobTitle: string;
  interestedCities: string;
  salaryRange: string;
  industry: string;
}

export interface JobExpectationPageViewModel {
  title: string;
  description: string;
  countText: string;
  currentSectionTitle: string;
  editorSectionTitle: string;
  statusSectionTitle: string;
  boundaryRulesTitle: string;
  modeText: string;
  addAction: {
    text: string;
    disabled: boolean;
    unavailableText: string;
  };
  saveAction: {
    text: string;
    disabled: boolean;
    unavailableText: string;
  };
  jobSeekingStatus: {
    label: string;
    selected: string;
    options: Array<{ id: string; label: string }>;
  };
  salaryMode: {
    label: string;
    selected: string;
    options: Array<{ id: string; label: string }>;
    helperText: string;
  };
  expectations: Array<StoredJobExpectation & {
    tagText: string;
    editAction: { text: string; disabled: boolean; unavailableText: string };
    deleteAction: { text: string; disabled: boolean; unavailableText: string };
    setCurrentAction: { text: string; disabled: boolean; unavailableText: string };
  }>;
  formFields: Array<{
    id: keyof JobExpectationFormValues;
    label: string;
    value: string;
    required: boolean;
    placeholder: string;
    helperText: string;
  }>;
  boundaryRules: Array<{ id: string; title: string; description: string }>;
  guidance: string[];
}

const profileJobExpectationApiSeam = {
  fetch: fetchMiniappProfileJobExpectation,
  save: saveMiniappProfileJobExpectation
};

let currentProfileStatus: {
  expectationId?: string;
  salaryMode?: 'range' | 'negotiable';
  jobSeekingStatus?: string;
} = {};

function mapProfileJobExpectationToStored(
  dto: MiniappCurrentJobExpectationProfileDto,
  currentId = readCurrentExpectationId()
): StoredJobExpectation {
  return {
    id: dto.expectationId || currentId || 'current-expectation',
    title: dto.expectedPosition,
    workCity: dto.expectedCities[0] ?? '',
    salaryRange: dto.salaryMode === 'negotiable' ? '面议' : dto.expectedSalary ?? '面议',
    industry: dto.jobSeekingStatus ?? '不限',
    isCurrent: true,
    otherCities: dto.expectedCities.slice(1)
  };
}

function createProfileJobExpectationPayload(input: JobExpectationFormValues): SaveMiniappJobExpectationSegmentRequestDto {
  const expectedSalary = input.salaryRange.trim();
  return {
    expectedPosition: input.jobTitle.trim(),
    expectedCities: [
      input.workCity.trim(),
      ...input.interestedCities.split(/[、，,]/).map((item) => item.trim()).filter(Boolean)
    ],
    expectedSalary: expectedSalary === '面议' ? undefined : expectedSalary,
    salaryMode: expectedSalary === '面议' ? 'negotiable' : 'range',
    jobSeekingStatus: currentProfileStatus.jobSeekingStatus
  };
}

function updateCurrentProfileStatus(dto: MiniappCurrentJobExpectationProfileDto) {
  currentProfileStatus = {
    expectationId: dto.expectationId,
    salaryMode: dto.salaryMode,
    jobSeekingStatus: dto.jobSeekingStatus
  };
}

function resolveJobSeekingStatusLabel(status?: string) {
  switch (status) {
    case 'available-now':
    case 'available_now':
      return '离职-随时到岗';
    case 'available-within-month':
    case 'available_within_month':
      return '在职-月内到岗';
    case 'actively_looking':
    case 'considering':
      return '在职-考虑机会';
    case 'not-considering':
    case 'not_considering':
      return '在职-暂不考虑';
    default:
      return status?.trim() || '离职-随时到岗';
  }
}

async function syncJobExpectationsFromApi(currentId = readCurrentExpectationId()) {
  const current = await profileJobExpectationApiSeam.fetch();
  updateCurrentProfileStatus(current);
  const normalized = normalizeStoredExpectations([mapProfileJobExpectationToStored(current, current.expectationId || currentId)]);
  writeStoredExpectations(normalized);
  writeCurrentExpectationId(normalized.find((item) => item.isCurrent)?.id);
  return normalized;
}

export function listStoredJobExpectations() {
  return readStoredExpectations();
}

export async function loadJobExpectations(currentId = readCurrentExpectationId()) {
  try {
    return await syncJobExpectationsFromApi(currentId);
  } catch (error) {
    if (!shouldUseLocalFallback(error)) {
      throw error;
    }
    return readStoredExpectations();
  }
}

export async function saveStoredJobExpectation(input: JobExpectationFormValues, editingId?: string) {
  const workCity = input.workCity.trim();
  const title = input.jobTitle.trim();
  const salaryRange = input.salaryRange.trim();

  if (!workCity || !title || !salaryRange) {
    throw new Error('请先补齐工作城市、期望职位和薪资要求');
  }

  const current = readStoredExpectations();
  const currentId = readCurrentExpectationId() ?? current.find((item) => item.isCurrent)?.id;

  if (editingId && currentId && editingId !== currentId) {
    throw new Error('当前仅支持保存当前求职期望');
  }

  if (!editingId && current.length && currentId) {
    throw new Error('当前仅支持保存当前求职期望');
  }

  await profileJobExpectationApiSeam.save(createProfileJobExpectationPayload(input));
  return syncJobExpectationsFromApi(editingId ?? currentId);
}

export async function removeStoredJobExpectation(expectationId: string) {
  void expectationId;
  throw new Error('当前仅支持维护当前求职期望');
}

export async function markCurrentJobExpectation(expectationId: string) {
  const selected = readStoredExpectations().find((item) => item.id === expectationId);
  if (!selected) {
    throw new Error('未找到这条求职期望');
  }

  if (!selected.isCurrent) {
    throw new Error('当前仅支持维护当前求职期望');
  }

  writeCurrentExpectationId(expectationId);
  return syncJobExpectationsFromApi(expectationId);
}

export function createJobExpectationPageViewModel(editingId?: string): JobExpectationPageViewModel {
  const expectations = readStoredExpectations();
  const selected = expectations.find((item) => item.id === editingId) ?? expectations.find((item) => item.isCurrent) ?? expectations[0] ?? {
    id: '',
    title: '',
    workCity: '',
    salaryRange: '',
    industry: '',
    isCurrent: true,
    otherCities: []
  };

  return {
    title: '求职期望',
    description: '管理期望职位、城市、薪资和行业，优先把当前求职目标整理清楚。',
    countText: `已添加 ${expectations.length}/${MAX_EXPECTATIONS} 项，至少保留 1 项`,
    currentSectionTitle: '期望列表',
    editorSectionTitle: editingId ? '编辑期望' : '新增/编辑期望',
    statusSectionTitle: '求职状态',
    boundaryRulesTitle: '填写边界',
    modeText: editingId ? '正在编辑当前选中期望' : '默认编辑当前期望',
    addAction: {
      text: expectations.length >= MAX_EXPECTATIONS ? '已达 3 条上限' : '新增期望',
      disabled: expectations.length >= MAX_EXPECTATIONS,
      unavailableText: '最多添加 3 条求职期望'
    },
    saveAction: {
      text: editingId ? '保存修改' : '保存期望',
      disabled: false,
      unavailableText: ''
    },
    jobSeekingStatus: {
      label: '当前求职状态',
      selected: resolveJobSeekingStatusLabel(currentProfileStatus.jobSeekingStatus),
      options: [
        { id: 'available-now', label: '离职-随时到岗' },
        { id: 'available-within-month', label: '在职-月内到岗' },
        { id: 'considering', label: '在职-考虑机会' },
        { id: 'not-considering', label: '在职-暂不考虑' }
      ]
    },
    salaryMode: {
      label: '薪资方式',
      selected: currentProfileStatus.salaryMode === 'negotiable' ? '面议' : '填写区间',
      options: [
        { id: 'range', label: '填写区间' },
        { id: 'negotiable', label: '面议' }
      ],
      helperText: '当前先用文字表达薪资范围或面议。'
    },
    expectations: expectations.map((item) => ({
      ...item,
      tagText: item.isCurrent ? '当前使用' : '备选',
      editAction: { text: '编辑', disabled: false, unavailableText: '' },
      deleteAction: { text: '删除', disabled: expectations.length <= 1, unavailableText: '至少保留 1 条求职期望' },
      setCurrentAction: { text: item.isCurrent ? '当前期望' : '设为当前', disabled: item.isCurrent, unavailableText: '' }
    })),
    formFields: [
      { id: 'workCity', label: '工作城市', value: selected.workCity, required: true, placeholder: '请输入工作城市', helperText: '必填，先填写主要工作城市。' },
      { id: 'jobTitle', label: '期望职位', value: selected.title, required: true, placeholder: '请输入期望职位', helperText: '必填，可写岗位名称或岗位方向。' },
      { id: 'interestedCities', label: '其他感兴趣城市', value: selected.otherCities.join('、'), required: false, placeholder: '多个城市用顿号分隔', helperText: '选填，没有可留空。' },
      { id: 'salaryRange', label: '薪资要求', value: selected.salaryRange, required: true, placeholder: '如 8k-12k 或 面议', helperText: '必填，请填写薪资或面议。' },
      { id: 'industry', label: '期望行业', value: selected.industry, required: false, placeholder: '如 不限', helperText: '选填，不填默认不限。' }
    ],
    boundaryRules: [
      { id: 'minimum', title: '保留当前期望', description: '已有期望时，最后 1 条不允许删除。' },
      { id: 'maximum', title: '最多 3 条', description: '超过 3 条时不再允许新增。' },
      { id: 'required', title: '必填项', description: '工作城市、期望职位、薪资要求必须填写。' }
    ],
    guidance: [
      '当前期望会优先给求职者自己查看和投递前确认。',
      '保存成功后会重新读取最新期望。'
    ]
  };
}

export const __jobExpectationStoreTestSeams = {
  profileJobExpectationApiSeam,
  mapProfileJobExpectationToStored,
  createProfileJobExpectationPayload,
  resolveJobSeekingStatusLabel
};
