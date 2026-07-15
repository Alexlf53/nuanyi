import type { JobExpectation } from '@/types/models';
import type { ResumeJobExpectationDto } from '@nuanyi/shared-kernel';
import {
  createMiniappJobExpectation,
  deleteMiniappJobExpectation,
  fetchMiniappJobExpectations,
  fetchMiniappProfileJobExpectation,
  saveMiniappProfileJobExpectation,
  updateMiniappJobExpectation
} from './miniapp-preference-api';
import { readMiniappSessionSubject } from './miniapp-session';

const JOB_EXPECTATION_STORAGE_KEY_PREFIX = 'ny-miniapp-job-expectations';
const CURRENT_JOB_EXPECTATION_STORAGE_KEY_PREFIX = 'ny-miniapp-current-job-expectation-id';
const MAX_EXPECTATIONS = 3;

export interface JobExpectationFormValues {
  workCity: string;
  jobTitle: string;
  interestedCities: string;
  salaryRange: string;
  industry: string;
}

export interface StoredJobExpectation extends JobExpectation {
  otherCities: string[];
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

function normalizeStoredExpectations(value: unknown): StoredJobExpectation[] {
  if (!Array.isArray(value) || value.length === 0) {
    return [];
  }

  const normalized = value
    .map((item, index) => {
      if (!item || typeof item !== 'object') {
        return undefined;
      }

      const candidate = item as Partial<StoredJobExpectation>;
      if (!candidate.title || !candidate.workCity || !candidate.salaryRange) {
        return undefined;
      }

      return {
        id: candidate.id || `exp-${index + 1}`,
        title: candidate.title,
        workCity: candidate.workCity,
        salaryRange: candidate.salaryRange,
        industry: candidate.industry || '不限',
        isCurrent: Boolean(candidate.isCurrent),
        otherCities: Array.isArray(candidate.otherCities) ? candidate.otherCities.filter(Boolean) : []
      } satisfies StoredJobExpectation;
    })
    .filter((item): item is StoredJobExpectation => Boolean(item))
    .slice(0, MAX_EXPECTATIONS);

  const currentIndex = normalized.findIndex((item) => item.isCurrent);
  return normalized.map((item, index) => ({ ...item, isCurrent: currentIndex >= 0 ? currentIndex === index : index === 0 }));
}

function getJobExpectationStorageKey() {
  const subject = readMiniappSessionSubject();
  return subject ? `${JOB_EXPECTATION_STORAGE_KEY_PREFIX}:${subject}` : undefined;
}

function getCurrentExpectationStorageKey() {
  const subject = readMiniappSessionSubject();
  return subject ? `${CURRENT_JOB_EXPECTATION_STORAGE_KEY_PREFIX}:${subject}` : undefined;
}

function readStoredExpectations() {
  const storageKey = getJobExpectationStorageKey();
  return storageKey ? normalizeStoredExpectations(uni.getStorageSync(storageKey)) : [];
}

function writeStoredExpectations(value: StoredJobExpectation[]) {
  const storageKey = getJobExpectationStorageKey();
  if (!storageKey) {
    return;
  }

  uni.setStorageSync(storageKey, value);
}

function readCurrentExpectationId() {
  const storageKey = getCurrentExpectationStorageKey();
  if (!storageKey) {
    return undefined;
  }

  const value = uni.getStorageSync(storageKey);
  return typeof value === 'string' ? value : undefined;
}

function writeCurrentExpectationId(expectationId: string | undefined) {
  const storageKey = getCurrentExpectationStorageKey();
  if (!storageKey) {
    return;
  }

  if (expectationId) {
    uni.setStorageSync(storageKey, expectationId);
    return;
  }

  uni.removeStorageSync(storageKey);
}

function shouldUseLocalFallback(error: unknown) {
  return error instanceof Error && /加载失败|保存失败|删除失败|设置失败|request/i.test(error.message);
}

function toStoredExpectation(dto: ResumeJobExpectationDto, index: number, currentId?: string): StoredJobExpectation {
  return {
    id: dto.expectationId || `exp-${index + 1}`,
    title: dto.title,
    workCity: dto.cities[0] ?? '',
    salaryRange: dto.salaryExpectation ?? '面议',
    industry: dto.industries?.[0] ?? '不限',
    isCurrent: currentId ? dto.expectationId === currentId : index === 0,
    otherCities: dto.cities.slice(1)
  };
}

function toDto(input: JobExpectationFormValues, expectationId: string): ResumeJobExpectationDto {
  return {
    expectationId,
    title: input.jobTitle.trim(),
    cities: [input.workCity.trim(), ...input.interestedCities.split(/[、，,]/).map((item) => item.trim()).filter(Boolean)],
    salaryExpectation: input.salaryRange.trim(),
    industries: input.industry.trim() ? [input.industry.trim()] : []
  };
}

function storedToDto(input: StoredJobExpectation): ResumeJobExpectationDto {
  return {
    expectationId: input.id,
    title: input.title,
    cities: [input.workCity, ...input.otherCities],
    salaryExpectation: input.salaryRange,
    industries: input.industry ? [input.industry] : []
  };
}

function findReplacementExpectation(items: StoredJobExpectation[], expectationId: string) {
  const replacement = items.find((item) => item.id !== expectationId);
  if (!replacement) {
    throw new Error('至少保留 1 条求职期望');
  }

  return replacement;
}

async function syncJobExpectationsFromApi(currentId = readCurrentExpectationId()) {
  const current = await fetchMiniappProfileJobExpectation();
  let items: ResumeJobExpectationDto[];
  try {
    items = await fetchMiniappJobExpectations();
  } catch {
    items = [current];
  }
  const merged = items.some((item) => item.expectationId === current.expectationId)
    ? items.map((item) => (item.expectationId === current.expectationId ? current : item))
    : [current, ...items];
  const normalized = merged.map((item, index) => toStoredExpectation(item, index, current.expectationId || currentId));
  writeStoredExpectations(normalized);
  writeCurrentExpectationId(normalized.find((item) => item.isCurrent)?.id);
  return normalizeStoredExpectations(normalized);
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
  if (!editingId && current.length >= MAX_EXPECTATIONS) {
    throw new Error('最多添加 3 条求职期望');
  }

  const currentId = readCurrentExpectationId() ?? current.find((item) => item.isCurrent)?.id;
  if (editingId && editingId === currentId) {
    await saveMiniappProfileJobExpectation(toDto(input, editingId));
    return syncJobExpectationsFromApi(editingId);
  }

  if (editingId) {
    await updateMiniappJobExpectation(editingId, toDto(input, editingId));
    return syncJobExpectationsFromApi(currentId);
  }

  if (!current.length) {
    const saved = await saveMiniappProfileJobExpectation(toDto(input, `exp-${Date.now()}`));
    return syncJobExpectationsFromApi(saved.expectationId);
  }

  const created = await createMiniappJobExpectation(toDto(input, `exp-${Date.now()}`));
  return syncJobExpectationsFromApi(created.expectationId === currentId ? created.expectationId : currentId);
}

export async function removeStoredJobExpectation(expectationId: string) {
  const current = readStoredExpectations();
  if (current.length <= 1) {
    throw new Error('至少保留 1 条求职期望');
  }

  const currentId = readCurrentExpectationId() ?? current.find((item) => item.isCurrent)?.id;
  const nextCurrent = findReplacementExpectation(current, expectationId);
  if (currentId === expectationId) {
    await saveMiniappProfileJobExpectation(storedToDto(nextCurrent));
    writeCurrentExpectationId(nextCurrent.id);
  }

  await deleteMiniappJobExpectation(expectationId);
  return syncJobExpectationsFromApi(currentId === expectationId ? undefined : currentId);
}

export async function markCurrentJobExpectation(expectationId: string) {
  const selected = readStoredExpectations().find((item) => item.id === expectationId);
  if (!selected) {
    throw new Error('未找到这条求职期望');
  }

  await saveMiniappProfileJobExpectation(storedToDto(selected));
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
      selected: '离职-随时到岗',
      options: [
        { id: 'available-now', label: '离职-随时到岗' },
        { id: 'available-within-month', label: '在职-月内到岗' },
        { id: 'considering', label: '在职-考虑机会' },
        { id: 'not-considering', label: '在职-暂不考虑' }
      ]
    },
    salaryMode: {
      label: '薪资方式',
      selected: selected.salaryRange.includes('面议') ? '面议' : '填写区间',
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
