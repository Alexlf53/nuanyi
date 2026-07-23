import type { MiniappJobExpectationDto } from '@nuanyi/shared-kernel';
import {
  createMiniappJobExpectation,
  deleteMiniappJobExpectation,
  fetchMiniappJobExpectations,
  setCurrentMiniappJobExpectation,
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
  title: string;
  description: string;
  countText: string;
  currentSectionTitle: string;
  editorSectionTitle: string;
  boundaryRulesTitle: string;
  modeText: string;
  addAction: { text: string; disabled: boolean; unavailableText: string };
  saveAction: { text: string; disabled: boolean; unavailableText: string };
  salaryMode: { label: string; selected: string; helperText: string };
  expectations: Array<StoredJobExpectation & {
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

const jobExpectationsApiSeam = {
  fetch: fetchMiniappJobExpectations,
  create: createMiniappJobExpectation,
  update: updateMiniappJobExpectation,
  remove: deleteMiniappJobExpectation,
  setCurrent: setCurrentMiniappJobExpectation,
};

function syncApiItems(items: MiniappJobExpectationDto[]) {
  const previous = readStoredExpectations();
  const next = items.map(toStoredExpectation);
  const nextById = new Map(next.map((item) => [item.id, item]));
  const existing = previous
    .map((item) => nextById.get(item.id))
    .filter((item): item is StoredJobExpectation => Boolean(item));
  const existingIds = new Set(existing.map((item) => item.id));
  const expectations = [...existing, ...next.filter((item) => !existingIds.has(item.id))];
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

export async function markCurrentJobExpectation(expectationId: string) {
  return syncApiItems(await jobExpectationsApiSeam.setCurrent(expectationId));
}

export function createJobExpectationPageViewModel(editingId?: string): JobExpectationPageViewModel {
  const expectations = readStoredExpectations();
  const selected = expectations.find((item) => item.id === editingId)
    ?? expectations.find((item) => item.isCurrent)
    ?? expectations[0]
    ?? { id: '', title: '', workCity: '', salaryRange: '', industry: '', isCurrent: false, otherCities: [] };

  return {
    title: '求职期望',
    description: '管理期望职位、城市、薪资和行业。保存后以平台最新读回为准。',
    countText: `${expectations.length}/${MAX_EXPECTATIONS}`,
    currentSectionTitle: '期望列表',
    editorSectionTitle: editingId ? '编辑期望' : '新增期望',
    boundaryRulesTitle: '填写边界',
    modeText: editingId ? '正在编辑所选期望' : '填写一条新的求职期望',
    addAction: {
      text: expectations.length >= MAX_EXPECTATIONS ? '已达 3 条上限' : '新增期望',
      disabled: expectations.length >= MAX_EXPECTATIONS,
      unavailableText: '最多添加 3 条求职期望',
    },
    saveAction: { text: editingId ? '保存修改' : '保存期望', disabled: false, unavailableText: '' },
    salaryMode: {
      label: '薪资方式',
      selected: selected.salaryRange === '面议' ? '面议' : '填写区间',
      helperText: '薪资信息以保存后的最新读回为准。',
    },
    expectations: expectations.map((item) => ({
      ...item,
      editAction: { text: '编辑', disabled: false, unavailableText: '' },
      deleteAction: { text: '删除', disabled: false, unavailableText: '' },
      setCurrentAction: { text: item.isCurrent ? '当前期望' : '设为当前', disabled: item.isCurrent, unavailableText: '' },
    })),
    formFields: [
      { id: 'workCity', label: '工作城市', value: selected.workCity, required: true, placeholder: '请输入工作城市', helperText: '必填，先填写主要工作城市。' },
      { id: 'jobTitle', label: '期望职位', value: selected.title, required: true, placeholder: '请输入期望职位', helperText: '必填，可写岗位名称或岗位方向。' },
      { id: 'interestedCities', label: '其他感兴趣城市', value: selected.otherCities.join('、'), required: false, placeholder: '多个城市用顿号分隔', helperText: '选填，没有可留空。' },
      { id: 'salaryRange', label: '薪资要求', value: selected.salaryRange, required: true, placeholder: '如 8k-12k 或 面议', helperText: '必填，请填写薪资或面议。' },
      { id: 'industry', label: '期望行业', value: selected.industry, required: false, placeholder: '如 不限', helperText: '选填，不填默认不限。' },
    ],
    boundaryRules: [
      { id: 'maximum', title: '最多 3 条', description: '达到上限后不能继续新增。' },
      { id: 'required', title: '必填项', description: '工作城市、期望职位、薪资要求必须填写。' },
    ],
    guidance: ['保存、删除和设为当前后，页面会展示服务端最新读回。'],
  };
}

export const __jobExpectationStoreTestSeams = { jobExpectationsApiSeam };
