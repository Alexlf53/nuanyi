import {
  createMiniappJobExpectation,
  deleteMiniappJobExpectation,
  fetchMiniappJobExpectations,
  updateMiniappJobExpectation,
} from './miniapp-job-expectation-api';
import {
  formatExpectationCity,
  MAX_EXPECTATIONS,
  sortStoredExpectations,
  type StoredJobExpectation,
  toDto,
  toStoredExpectation,
  type JobExpectationLocation,
} from './job-expectation-mapper';
import { readStoredExpectations, writeStoredExpectations } from './job-expectation-storage';

export interface JobExpectationFormValues {
  location: JobExpectationLocation;
  standardJobCode: string;
  standardJobName: string;
  jobCatalogPath?: [string, string, string];
  salaryMin: number;
  salaryMax: number;
  industry: string;
}

export interface JobExpectationPageViewModel {
  countText: string;
  currentSectionTitle: string;
  editorSectionTitle: string;
  addAction: { text: string; disabled: boolean; unavailableText: string };
  saveAction: { text: string; disabled: boolean; unavailableText: string };
  expectations: Array<StoredJobExpectation & {
    listTitle: string;
    listMeta: string;
    editAction: { text: string; disabled: boolean; unavailableText: string };
  }>;
  form: JobExpectationFormValues;
}

const jobExpectationsApiSeam = {
  fetch: fetchMiniappJobExpectations,
  create: createMiniappJobExpectation,
  update: updateMiniappJobExpectation,
  remove: deleteMiniappJobExpectation,
};

function syncApiItems(items: Awaited<ReturnType<typeof fetchMiniappJobExpectations>>) {
  const expectations = sortStoredExpectations(items.map(toStoredExpectation));
  writeStoredExpectations(expectations);
  return expectations;
}

function validateForm(input: JobExpectationFormValues) {
  if (!input.location.provinceCode || !input.location.cityCode || !input.standardJobCode || !input.standardJobName) {
    throw new Error('请先补齐工作城市和期望职位');
  }
  if (!Number.isInteger(input.salaryMin) || !Number.isInteger(input.salaryMax) || input.salaryMin >= input.salaryMax) {
    throw new Error('最低薪资必须小于最高薪资');
  }
}

export function listStoredJobExpectations() {
  return readStoredExpectations();
}

export async function loadJobExpectations() {
  return syncApiItems(await jobExpectationsApiSeam.fetch());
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

function createEmptyForm(): JobExpectationFormValues {
  return {
    location: { provinceCode: '', provinceName: '', cityCode: '', cityName: '' },
    standardJobCode: '',
    standardJobName: '',
    salaryMin: 5000,
    salaryMax: 8000,
    industry: '',
  };
}

function createExpectationListItem(item: StoredJobExpectation) {
  return {
    ...item,
    listTitle: `${formatExpectationCity(item.location)}｜${item.title}`,
    listMeta: `${item.salaryRange}｜${item.industry}`,
    editAction: { text: '编辑', disabled: false, unavailableText: '' },
  };
}

export function createJobExpectationPageViewModel(editingId?: string): JobExpectationPageViewModel {
  const expectations = sortStoredExpectations(readStoredExpectations());
  const selected = expectations.find((item) => item.id === editingId)
    ?? expectations.find((item) => item.isCurrent)
    ?? expectations[0];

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
    expectations: expectations.map(createExpectationListItem),
    form: selected ? {
      location: selected.location,
      standardJobCode: selected.standardJobCode,
      standardJobName: selected.title,
      jobCatalogPath: selected.jobCatalogPath,
      salaryMin: selected.salaryMin,
      salaryMax: selected.salaryMax,
      industry: selected.industry === '不限' ? '' : selected.industry,
    } : createEmptyForm(),
  };
}

export const __jobExpectationStoreTestSeams = { jobExpectationsApiSeam, validateForm, createExpectationListItem };
