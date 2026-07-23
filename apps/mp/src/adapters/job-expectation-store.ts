import type { MiniappJobExpectationDto } from '@nuanyi/shared-kernel';
import {
  createMiniappJobExpectation,
  deleteMiniappJobExpectation,
  fetchMiniappJobExpectations,
  updateMiniappJobExpectation,
} from './miniapp-preference-api';
import {
  MAX_EXPECTATIONS,
  type StoredJobExpectation,
  toDto,
  toStoredExpectation,
} from './job-expectation-mapper';
import { readStoredExpectations, writeStoredExpectations } from './job-expectation-storage';

export interface JobExpectationFormValues {
  workCity: string;
  jobTitle: string;
  interestedCities: string;
  salaryRange: string;
  industry: string;
}

export interface JobExpectationPageViewModel {
  countText: string;
  currentSectionTitle: string;
  editorSectionTitle: string;
  modeText: string;
  addAction: { text: string; disabled: boolean; unavailableText: string };
  saveAction: { text: string; disabled: boolean; unavailableText: string };
  expectations: Array<StoredJobExpectation & {
    editAction: { text: string; disabled: boolean; unavailableText: string };
  }>;
  formFields: Array<{
    id: keyof JobExpectationFormValues;
    label: string;
    value: string;
    required: boolean;
    placeholder: string;
    helperText: string;
  }>;
}

const jobExpectationsApiSeam = {
  fetch: fetchMiniappJobExpectations,
  create: createMiniappJobExpectation,
  update: updateMiniappJobExpectation,
  remove: deleteMiniappJobExpectation,
};

function syncApiItems(items: MiniappJobExpectationDto[]) {
  const expectations = items.map(toStoredExpectation);
  writeStoredExpectations(expectations);
  return expectations;
}

async function syncJobExpectationsFromApi() {
  return syncApiItems(await jobExpectationsApiSeam.fetch());
}

function validateForm(input: JobExpectationFormValues) {
  if (!input.workCity.trim() || !input.jobTitle.trim() || !input.salaryRange.trim()) {
    throw new Error('请先补齐工作城市、期望职位和薪资要求');
  }
}

export function listStoredJobExpectations() {
  return readStoredExpectations();
}

export async function loadJobExpectations() {
  return syncJobExpectationsFromApi();
}

export async function saveStoredJobExpectation(input: JobExpectationFormValues, editingId?: string) {
  validateForm(input);
  const payload = toDto(input);
  const items = editingId
    ? await jobExpectationsApiSeam.update(editingId, payload)
    : await jobExpectationsApiSeam.create(payload);
  return syncApiItems(items);
}

export async function removeStoredJobExpectation(expectationId: string) {
  return syncApiItems(await jobExpectationsApiSeam.remove(expectationId));
}

export function createJobExpectationPageViewModel(editingId?: string): JobExpectationPageViewModel {
  const expectations = readStoredExpectations();
  const selected = expectations.find((item) => item.id === editingId)
    ?? expectations.find((item) => item.isCurrent)
    ?? expectations[0]
    ?? { id: '', title: '', workCity: '', salaryRange: '', industry: '', isCurrent: false, otherCities: [] };

  return {
    countText: `${expectations.length}/${MAX_EXPECTATIONS}`,
    currentSectionTitle: '期望列表',
    editorSectionTitle: editingId ? '编辑期望' : '新增期望',
    modeText: editingId ? '正在编辑所选期望' : '填写一条新的求职期望',
    addAction: {
      text: expectations.length >= MAX_EXPECTATIONS ? '已达 3 条上限' : '新增期望',
      disabled: expectations.length >= MAX_EXPECTATIONS,
      unavailableText: '最多添加 3 条求职期望',
    },
    saveAction: { text: editingId ? '保存修改' : '保存期望', disabled: false, unavailableText: '' },
    expectations: expectations.map((item) => ({
      ...item,
      editAction: { text: '编辑', disabled: false, unavailableText: '' },
    })),
    formFields: [
      { id: 'workCity', label: '工作城市', value: selected.workCity, required: true, placeholder: '请输入工作城市', helperText: '必填，先填写主要工作城市。' },
      { id: 'jobTitle', label: '期望职位', value: selected.title, required: true, placeholder: '请输入期望职位', helperText: '必填，可写岗位名称或岗位方向。' },
      { id: 'interestedCities', label: '其他感兴趣城市', value: selected.otherCities.join('、'), required: false, placeholder: '多个城市用顿号分隔', helperText: '选填，没有可留空。' },
      { id: 'salaryRange', label: '薪资要求', value: selected.salaryRange, required: true, placeholder: '如 8k-12k 或 面议', helperText: '必填，请填写薪资或面议。' },
      { id: 'industry', label: '期望行业', value: selected.industry, required: false, placeholder: '如 不限', helperText: '选填，不填默认不限。' },
    ],
  };
}

export const __jobExpectationStoreTestSeams = { jobExpectationsApiSeam };
