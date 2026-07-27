import type { MiniappJobExpectationDto } from '@nuanyi/shared-kernel';
import {
  createMiniappJobExpectation,
  deleteMiniappJobExpectation,
  fetchMiniappJobExpectations,
  updateMiniappJobExpectation,
} from './miniapp-preference-api';
import {
  formatJobExpectationSalaryRange,
  MAX_EXPECTATIONS,
  parseJobExpectationSalaryRange,
  sortStoredExpectations,
  type StoredJobExpectation,
  toDto,
  toStoredExpectation,
} from './job-expectation-mapper';
import { readStoredExpectations, writeStoredExpectations } from './job-expectation-storage';

export interface JobExpectationFormValues {
  workCity: string;
  jobTitle: string;
  salaryMin: string;
  salaryMax: string;
  industry: string;
}

export interface JobExpectationPageViewModel {
  countText: string;
  currentSectionTitle: string;
  editorSectionTitle: string;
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
  }>;
}

const jobExpectationsApiSeam = {
  fetch: fetchMiniappJobExpectations,
  create: createMiniappJobExpectation,
  update: updateMiniappJobExpectation,
  remove: deleteMiniappJobExpectation,
};

function syncApiItems(items: MiniappJobExpectationDto[]) {
  const expectations = sortStoredExpectations(items.map(toStoredExpectation));
  writeStoredExpectations(expectations);
  return expectations;
}

async function syncJobExpectationsFromApi() {
  return syncApiItems(await jobExpectationsApiSeam.fetch());
}

function validateForm(input: JobExpectationFormValues) {
  if (!input.workCity.trim() || !input.jobTitle.trim()) {
    throw new Error('请先补齐工作城市和期望职位');
  }

  formatJobExpectationSalaryRange(input);
}

export function listStoredJobExpectations() {
  return readStoredExpectations();
}

export async function loadJobExpectations() {
  return syncJobExpectationsFromApi();
}

export async function saveStoredJobExpectation(input: JobExpectationFormValues, editingId: string | undefined, allowedIndustries: string[]) {
  validateForm(input);
  if (input.industry && !allowedIndustries.includes(input.industry)) {
    throw new Error('请选择有效的期望行业');
  }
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
  const expectations = sortStoredExpectations(readStoredExpectations());
  const selected = expectations.find((item) => item.id === editingId)
    ?? expectations.find((item) => item.isCurrent)
    ?? expectations[0];
  const salaryRange = parseJobExpectationSalaryRange(selected?.salaryRange);

  return {
    countText: `${expectations.length}/${MAX_EXPECTATIONS}`,
    currentSectionTitle: '期望列表',
    editorSectionTitle: editingId ? '编辑期望' : '新增期望',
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
      { id: 'workCity', label: '工作城市', value: selected?.workCity ?? '', required: true, placeholder: '请选择工作城市' },
      { id: 'jobTitle', label: '期望职位', value: selected?.title ?? '', required: true, placeholder: '请输入期望职位' },
      { id: 'salaryMin', label: '最低薪资', value: salaryRange.salaryMin, required: true, placeholder: '请选择最低薪资' },
      { id: 'salaryMax', label: '最高薪资', value: salaryRange.salaryMax, required: true, placeholder: '请选择最高薪资' },
      { id: 'industry', label: '期望行业', value: selected?.industry ?? '', required: false, placeholder: '如 不限' },
    ],
  };
}

export const __jobExpectationStoreTestSeams = { jobExpectationsApiSeam };
