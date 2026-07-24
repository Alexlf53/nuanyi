import type { ApplicationStatusTone, DisabilityCertificationPendingViewModel } from '@/types/models';
import {
  createPendingDisabilityCertificationMaterialViews,
  createSafeDisabilityCertificationMaterialViews,
} from './disability-certification-upload-adapter';
import { AuditStatus } from '@nuanyi/shared-kernel';
import type {
  MiniappDisabilityCertificationCurrentDto,
  MiniappDisabilityCertificationStatus,
  MiniappDisabilityCertificationStatusMetaDto,
  MiniappDisabilityCertificationSubmissionResultDto
} from '@nuanyi/shared-kernel';

export type {
  DisabilityCertificationAuditStatusHistoryDto,
  DisabilityCertificationMaterialDto,
  DisabilityCertificationMaterialDto as MiniappDisabilityCertificationMaterialDto,
  MiniappDisabilityCertificationCurrentDto,
  MiniappDisabilityCertificationStatus,
  MiniappDisabilityCertificationStatusMetaDto,
  MiniappDisabilityCertificationSubmissionResultDto,
  MiniappDisabilityCertificationUploadPreparationDto,
  PrepareMiniappDisabilityCertificationUploadRequestDto,
  SubmitMiniappDisabilityCertificationMaterialDto,
  SubmitMiniappDisabilityCertificationRequestDto
} from '@nuanyi/shared-kernel';

export interface MiniappApiResponse<T> {
  success?: boolean;
  data?: T;
  traceId?: string;
}

export type MiniappDisabilityCertificationResponse =
  | MiniappApiResponse<MiniappDisabilityCertificationCurrentDto>
  | MiniappDisabilityCertificationCurrentDto;

export type MiniappDisabilityCertificationSubmissionResponse =
  | MiniappApiResponse<MiniappDisabilityCertificationSubmissionResultDto>
  | MiniappDisabilityCertificationSubmissionResultDto;

interface StatusView {
  key: MiniappDisabilityCertificationStatus;
  label: string;
  tone: ApplicationStatusTone;
  description: string;
  sourceText: string;
}

const statePanelOrder: Array<{
  id: 'not_submitted' | 'pending_review' | 'approved' | 'rejected';
  title: string;
  label: string;
  fallbackDescription: string;
  tone: ApplicationStatusTone;
  statuses: MiniappDisabilityCertificationStatus[];
  primaryActionText: string;
  secondaryActionText: string;
}> = [
  {
    id: 'not_submitted',
    title: '未提交',
    label: '资料待提交',
    fallbackDescription: '尚未提交认证材料。',
    tone: 'muted',
    statuses: ['not_submitted'],
    primaryActionText: '准备材料',
    secondaryActionText: '查看资料清单'
  },
  {
    id: 'pending_review',
    title: '待审核',
    label: '等待审核结果',
    fallbackDescription: '提交后等待审核结果。',
    tone: 'warning',
    statuses: [AuditStatus.PlatformPending],
    primaryActionText: '刷新状态',
    secondaryActionText: '查看材料摘要'
  },
  {
    id: 'approved',
    title: '已通过',
    label: '认证通过',
    fallbackDescription: '认证资料已通过审核。',
    tone: 'success',
    statuses: [AuditStatus.Approved],
    primaryActionText: '查看材料摘要',
    secondaryActionText: '刷新状态'
  },
  {
    id: 'rejected',
    title: '已驳回',
    label: '认证未通过',
    fallbackDescription: '请按提示补充材料后重新提交。',
    tone: 'error',
    statuses: [AuditStatus.Rejected],
    primaryActionText: '查看驳回说明',
    secondaryActionText: '查看重提说明'
  }
];

function unwrapCurrentResponse(response: MiniappDisabilityCertificationResponse): MiniappDisabilityCertificationCurrentDto {
  if ('success' in response && response.success === false) {
    throw new Error('认证信息加载失败');
  }

  if ('data' in response && response.data) {
    return response.data;
  }

  if ('data' in response) {
    throw new Error('认证信息加载失败');
  }

  return response as MiniappDisabilityCertificationCurrentDto;
}

function toTone(tone: MiniappDisabilityCertificationStatusMetaDto['tone']): ApplicationStatusTone {
  if (tone === 'danger') {
    return 'error';
  }

  if (tone === 'default') {
    return 'muted';
  }

  return tone;
}

function mapStatus(dto: MiniappDisabilityCertificationCurrentDto): StatusView {
  return {
    key: dto.status,
    label: dto.statusMeta.label,
    tone: toTone(dto.statusMeta.tone),
    description: dto.rejectReason ? `${dto.statusMeta.description} 驳回原因：${dto.rejectReason}` : dto.statusMeta.description,
    sourceText: '平台同步'
  };
}

export function createDisabilityCertificationReadLoadingView(): DisabilityCertificationPendingViewModel {
  return {
    title: '残疾人认证',
    description: '正在读取认证资料和审核状态。',
    valueText: '正在同步认证资料。',
    materialHint: '正在同步已上传材料。',
    privacyHint: '认证资料仅用于身份核验。',
    status: { key: 'not_submitted', label: '同步中', tone: 'info', description: '正在读取认证状态。', sourceText: '同步中' },
    disabilityType: '',
    disabilityLevel: '',
    certificateNumberMasked: '',
    statePanels: statePanelOrder.map((panel) => ({
      id: panel.id,
      title: panel.title,
      label: panel.label,
      description: panel.fallbackDescription,
      tone: panel.tone,
      active: false,
      primaryActionText: panel.primaryActionText,
      secondaryActionText: panel.secondaryActionText,
    })),
    pendingNotice: { state: 'loading', title: '正在加载认证资料', description: '正在同步认证资料和审核状态。' },
    requiredMaterials: createPendingDisabilityCertificationMaterialViews(),
    resubmit: { available: false, message: '' },
    contractGaps: [],
    actionText: '提交认证',
    actionDisabled: false,
    submitUnavailableText: '请补齐认证资料',
  };
}

export function createDisabilityCertificationReadFailureView(): DisabilityCertificationPendingViewModel {
  return {
    ...createDisabilityCertificationReadLoadingView(),
    status: { key: 'not_submitted', label: '读取失败', tone: 'error', description: '认证资料暂时没有同步成功，请稍后重试。', sourceText: '读取失败' },
    pendingNotice: { state: 'error', title: '认证资料暂时没有同步成功', description: '请检查网络或稍后再试。', actionText: '重试' },
  };
}

export function mapMiniappDisabilityCertificationResponse(
  response: MiniappDisabilityCertificationResponse,
): DisabilityCertificationPendingViewModel {
  const dto = unwrapCurrentResponse(response);
  const status = mapStatus(dto);
  const hasSubmittedMaterials = (dto?.materials.length ?? 0) > 0;
  const canResubmit = Boolean(dto?.canResubmit);
  const resubmitMessage = dto?.resubmitMessage?.trim() || '认证未通过时，可按页面提示补充材料后重新提交。';

  return {
    ...createDisabilityCertificationReadLoadingView(),
    description:
      status.key === 'not_submitted'
        ? '认证资料待提交。'
        : '认证资料和审核进展已同步。',
    valueText: dto?.certificateNumberMasked
      ? `残疾证号：${dto.certificateNumberMasked}`
      : '后续可用于求职者身份核验、投递前置校验和平台材料核验。',
    materialHint: hasSubmittedMaterials
      ? '材料：文件名、类型、大小和上传时间。'
      : '请按页面要求准备认证材料。',
    status,
    disabilityType: dto.disabilityType ?? '',
    disabilityLevel: dto.disabilityLevel ?? '',
    certificateNumberMasked: dto.certificateNumberMasked ?? '',
    statePanels: statePanelOrder.map((panel) => ({
      id: panel.id,
      title: panel.title,
      label: panel.statuses.includes(status.key) ? status.label : panel.label,
      description: panel.statuses.includes(status.key) ? status.description : panel.fallbackDescription,
      tone: panel.statuses.includes(status.key) ? status.tone : panel.tone,
      active: panel.statuses.includes(status.key),
      primaryActionText: panel.primaryActionText,
      secondaryActionText: panel.secondaryActionText
    })),
    pendingNotice: {
      state: status.key === 'not_submitted' ? 'empty' : 'loading',
      title: status.key === 'not_submitted' ? '暂不能提交认证资料' : status.label,
      actionText: '了解',
      description:
        status.key === 'not_submitted'
          ? '已同步当前认证状态：尚未提交。'
          : status.description
    },
    requiredMaterials: createSafeDisabilityCertificationMaterialViews(dto?.materials),
    resubmit: {
      available: canResubmit,
      message: resubmitMessage
    },
    contractGaps: [],
    actionDisabled: status.key !== 'not_submitted' && !canResubmit,
    actionText: canResubmit ? '重新提交认证' : '提交认证',
    submitUnavailableText: canResubmit ? '请补齐认证资料' : hasSubmittedMaterials ? '请补齐认证信息' : '请先上传认证材料'
  };
}
