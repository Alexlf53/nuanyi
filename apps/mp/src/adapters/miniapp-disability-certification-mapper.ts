import type { ApplicationStatusTone, DisabilityCertificationPendingViewModel } from '@/types/models';
import { createSafeDisabilityCertificationMaterialViews } from './disability-certification-upload-adapter';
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
    fallbackDescription: '尚未提交认证材料；材料上传功能开放后可从这里提交。',
    tone: 'muted',
    statuses: ['not_submitted'],
    primaryActionText: '等待上传能力',
    secondaryActionText: '查看资料清单'
  },
  {
    id: 'pending_review',
    title: '待审核',
    label: '等待审核结果',
    fallbackDescription: '提交后的审核进展以平台同步结果为准，小程序不本地生成审核进度。',
    tone: 'warning',
    statuses: [AuditStatus.PlatformPending],
    primaryActionText: '刷新状态',
    secondaryActionText: '查看材料摘要'
  },
  {
    id: 'approved',
    title: '已通过',
    label: '认证通过',
    fallbackDescription: '通过状态来自平台同步结果，小程序不伪造成功状态。',
    tone: 'success',
    statuses: [AuditStatus.Approved],
    primaryActionText: '查看材料摘要',
    secondaryActionText: '刷新状态'
  },
  {
    id: 'rejected',
    title: '已驳回',
    label: '认证未通过',
    fallbackDescription: '驳回原因和重新提交规则以平台同步结果为准。',
    tone: 'error',
    statuses: [AuditStatus.Rejected],
    primaryActionText: '查看驳回说明',
    secondaryActionText: '查看重提说明'
  }
];

function unwrapCurrentResponse(response: MiniappDisabilityCertificationResponse): MiniappDisabilityCertificationCurrentDto | undefined {
  if ('success' in response && response.success === false) {
    return undefined;
  }

  if ('data' in response && response.data) {
    return response.data;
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

function mapStatus(dto: MiniappDisabilityCertificationCurrentDto | undefined): StatusView {
  if (!dto) {
    return {
      key: 'not_submitted',
      label: '暂未同步',
      tone: 'warning',
      description: '当前网络或账号状态无法读取认证信息，请稍后重试。',
      sourceText: '暂未同步'
    };
  }

  return {
    key: dto.status,
    label: dto.statusMeta.label,
    tone: toTone(dto.statusMeta.tone),
    description: dto.rejectReason ? `${dto.statusMeta.description} 驳回原因：${dto.rejectReason}` : dto.statusMeta.description,
    sourceText: '平台同步'
  };
}

export function mapMiniappDisabilityCertificationResponse(
  response: MiniappDisabilityCertificationResponse,
  fallback: DisabilityCertificationPendingViewModel
): DisabilityCertificationPendingViewModel {
  const dto = unwrapCurrentResponse(response);
  const status = mapStatus(dto);
  const hasSubmittedMaterials = (dto?.materials.length ?? 0) > 0;
  const canResubmit = Boolean(dto?.canResubmit);
  const resubmitMessage = dto?.resubmitMessage?.trim() || '认证未通过时，可按页面提示补充材料后重新提交。';

  return {
    ...fallback,
    description:
      status.key === 'not_submitted'
        ? '认证资料读取功能已可用；材料上传入口完成后可提交审核。'
        : '认证资料和审核进展来自平台同步，小程序只展示求职者侧可见信息。',
    valueText: dto?.certificateNumberMasked
      ? `残疾证号：${dto.certificateNumberMasked}`
      : '后续可用于求职者身份核验、投递前置校验和平台材料核验。',
    materialHint: hasSubmittedMaterials
      ? '材料仅展示文件名、类型、大小和上传时间，不展示平台内部材料信息。'
      : '待上传材料会在上传功能开放后补齐；当前只展示资料要求，不会用本地准备材料发起提交。',
    status,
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
          ? '已同步当前认证状态：尚未提交。材料准备完成前，不会提交空材料或生成审核进度。'
          : status.description
    },
    requiredMaterials: createSafeDisabilityCertificationMaterialViews(dto?.materials),
    resubmit: {
      available: canResubmit,
      message: resubmitMessage
    },
    contractGaps: ['真实上传接入', '安全材料查看', '重新提交结果同步'],
    actionDisabled: status.key !== 'not_submitted' && !canResubmit,
    actionText: canResubmit ? '重新提交认证资料' : fallback.actionText,
    submitUnavailableText: canResubmit ? '待补齐材料' : hasSubmittedMaterials ? '等待平台同步' : '待上传材料'
  };
}

export function mapMiniappDisabilityCertificationSubmissionResponse(
  response: MiniappDisabilityCertificationSubmissionResponse,
  fallback: DisabilityCertificationPendingViewModel
): DisabilityCertificationPendingViewModel {
  const dto = 'data' in response && response.data
    ? response.data.certification
    : (response as MiniappDisabilityCertificationSubmissionResultDto).certification;

  return mapMiniappDisabilityCertificationResponse(dto, fallback);
}
