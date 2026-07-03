import type { ApplicationStatusTone, DisabilityCertificationPendingViewModel } from '@/types/models';

export type MiniappDisabilityCertificationStatus = 'not_submitted' | 'platform_pending' | 'approved' | 'rejected';

export interface MiniappDisabilityCertificationStatusMetaDto {
  value: MiniappDisabilityCertificationStatus;
  label: string;
  tone: 'default' | 'info' | 'success' | 'warning' | 'danger' | 'muted';
  isTerminal: boolean;
  description: string;
}

export interface MiniappDisabilityCertificationMaterialDto {
  materialId: string;
  fileName: string;
  fileUrl: string;
  mimeType?: string;
  fileSize?: number;
  uploadedAt: string;
}

export interface MiniappDisabilityCertificationStatusHistoryDto {
  historyId: string;
  fromStatus?: Exclude<MiniappDisabilityCertificationStatus, 'not_submitted'> | null;
  toStatus: Exclude<MiniappDisabilityCertificationStatus, 'not_submitted'>;
  operatorId?: string | null;
  remark?: string | null;
  createdAt: string;
}

export interface MiniappDisabilityCertificationCurrentDto {
  status: MiniappDisabilityCertificationStatus;
  statusMeta: MiniappDisabilityCertificationStatusMetaDto;
  auditTaskId?: string | null;
  applicationId?: string | null;
  disabilityType?: string | null;
  disabilityLevel?: string | null;
  certificateNumberMasked?: string | null;
  certificateValidFrom?: string | null;
  certificateValidTo?: string | null;
  materials: MiniappDisabilityCertificationMaterialDto[];
  submittedAt?: string | null;
  reviewedAt?: string | null;
  rejectReason?: string | null;
  latestUpdatedAt?: string | null;
  statusHistory: MiniappDisabilityCertificationStatusHistoryDto[];
}

export interface SubmitMiniappDisabilityCertificationMaterialDto {
  materialId?: string;
  fileName: string;
  fileUrl: string;
  mimeType?: string;
  fileSize?: number;
}

export interface SubmitMiniappDisabilityCertificationRequestDto {
  disabilityType: string;
  disabilityLevel?: string;
  certificateNumber: string;
  certificateValidFrom?: string | null;
  certificateValidTo?: string | null;
  materials: SubmitMiniappDisabilityCertificationMaterialDto[];
}

export interface MiniappDisabilityCertificationSubmissionResultDto {
  certification: MiniappDisabilityCertificationCurrentDto;
}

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
    fallbackDescription: '尚未提交认证材料；材料上传能力接入后可从这里提交。',
    tone: 'muted',
    statuses: ['not_submitted'],
    primaryActionText: '等待上传能力',
    secondaryActionText: '查看资料清单'
  },
  {
    id: 'pending_review',
    title: '待审核',
    label: '等待审核结果',
    fallbackDescription: '提交后的审核进展以 API 返回为准，小程序不本地生成审核进度。',
    tone: 'warning',
    statuses: ['platform_pending'],
    primaryActionText: '刷新状态',
    secondaryActionText: '查看材料摘要'
  },
  {
    id: 'approved',
    title: '已通过',
    label: '认证通过',
    fallbackDescription: '通过状态来自 API/shared-kernel 契约，小程序不伪造成功状态。',
    tone: 'success',
    statuses: ['approved'],
    primaryActionText: '查看材料摘要',
    secondaryActionText: '刷新状态'
  },
  {
    id: 'rejected',
    title: '已驳回',
    label: '认证未通过',
    fallbackDescription: '驳回原因和重新提交规则以 API 返回为准。',
    tone: 'error',
    statuses: ['rejected'],
    primaryActionText: '查看驳回说明',
    secondaryActionText: '等待重新提交'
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
      description: '当前网络或登录态无法读取认证信息，请稍后重试。',
      sourceText: 'API 降级'
    };
  }

  return {
    key: dto.status,
    label: dto.statusMeta.label,
    tone: toTone(dto.statusMeta.tone),
    description: dto.rejectReason ? `${dto.statusMeta.description} 驳回原因：${dto.rejectReason}` : dto.statusMeta.description,
    sourceText: 'API 契约'
  };
}

function mapMaterialDescription(material: MiniappDisabilityCertificationMaterialDto) {
  const uploadedAt = material.uploadedAt ? `上传时间：${material.uploadedAt}` : '上传时间待同步';
  const fileSize = typeof material.fileSize === 'number' ? `，大小：${Math.round(material.fileSize / 1024)}KB` : '';

  return `${material.fileName}${fileSize}。${uploadedAt}`;
}

export function mapMiniappDisabilityCertificationResponse(
  response: MiniappDisabilityCertificationResponse,
  fallback: DisabilityCertificationPendingViewModel
): DisabilityCertificationPendingViewModel {
  const dto = unwrapCurrentResponse(response);
  const status = mapStatus(dto);
  const materialById = new Map((dto?.materials ?? []).map((item) => [item.materialId, item]));
  const hasSubmittedMaterials = (dto?.materials.length ?? 0) > 0;

  return {
    ...fallback,
    description:
      status.key === 'not_submitted'
        ? '认证资料提交能力已接入读取接口；材料上传入口完成后可提交审核。'
        : '认证资料和审核进展来自平台接口，小程序只展示求职者侧可见信息。',
    valueText: dto?.certificateNumberMasked
      ? `残疾证号：${dto.certificateNumberMasked}`
      : '后续可用于求职者身份核验、投递前置校验和平台材料核验。',
    materialHint: hasSubmittedMaterials
      ? '材料仅展示 API 返回的文件名、类型、大小和上传时间，不展示 object key、签名或平台内部备注。'
      : '待上传材料会在上传能力接入后补齐；当前只展示资料要求，不会用本地占位材料发起提交。',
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
          ? '已同步当前认证状态：尚未提交。待上传材料准备完成前，不会提交空材料或生成审核进度。'
          : status.description
    },
    requiredMaterials: fallback.requiredMaterials.map((item) => {
      const material = materialById.get(item.id);

      return {
        ...item,
        description: material ? mapMaterialDescription(material) : item.description,
        stateText: material ? '已同步' : item.stateText
      };
    }),
    contractGaps: ['材料上传入口', '小程序正式登录态', '重新提交交互', '错误码精细化提示'],
    actionDisabled: true,
    submitUnavailableText: '待上传材料'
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
