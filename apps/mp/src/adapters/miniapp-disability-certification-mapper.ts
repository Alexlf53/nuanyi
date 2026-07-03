import type { ApplicationStatusTone, DisabilityCertificationPendingViewModel } from '@/types/models';

export type MiniappDisabilityCertificationStatus =
  | 'submitted'
  | 'third_party_pending'
  | 'third_party_passed'
  | 'third_party_failed'
  | 'platform_pending'
  | 'approved'
  | 'rejected'
  | 'risk_review'
  | 'contract_pending';

export interface MiniappDisabilityCertificationMaterialDto {
  id: string;
  label: string;
  description?: string;
  stateText?: string;
}

export interface MiniappDisabilityCertificationDto {
  certificationId?: string;
  status?: MiniappDisabilityCertificationStatus;
  statusLabel?: string;
  statusDescription?: string;
  disabilityType?: string;
  disabilityLevel?: string;
  submittedAt?: string;
  reviewedAt?: string;
  rejectReason?: string;
  materials?: MiniappDisabilityCertificationMaterialDto[];
}

export interface MiniappDisabilityCertificationResponse {
  success?: boolean;
  data?: MiniappDisabilityCertificationDto;
}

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
}> = [
  {
    id: 'not_submitted',
    title: '未提交',
    label: '资料待提交',
    fallbackDescription: '真实提交入口待平台接口接入，当前不能上传材料。',
    tone: 'muted',
    statuses: ['contract_pending']
  },
  {
    id: 'pending_review',
    title: '待审核',
    label: '等待审核结果',
    fallbackDescription: '提交后的审核进展将以 API 返回为准，小程序不本地生成审核进度。',
    tone: 'warning',
    statuses: ['submitted', 'third_party_pending', 'third_party_passed', 'platform_pending', 'risk_review']
  },
  {
    id: 'approved',
    title: '已通过',
    label: '认证通过',
    fallbackDescription: '通过状态必须来自 API/shared-kernel 契约，小程序不伪造成功状态。',
    tone: 'success',
    statuses: ['approved']
  },
  {
    id: 'rejected',
    title: '已驳回',
    label: '认证未通过',
    fallbackDescription: '驳回原因和重新提交规则等待 API 契约返回。',
    tone: 'error',
    statuses: ['rejected', 'third_party_failed']
  }
];

function mapStatus(status?: MiniappDisabilityCertificationStatus, dto?: MiniappDisabilityCertificationDto): StatusView {
  const normalizedStatus = status ?? 'contract_pending';

  if (dto?.statusLabel && dto?.statusDescription) {
    return {
      key: normalizedStatus,
      label: dto.statusLabel,
      tone: mapStatusTone(normalizedStatus),
      description: dto.statusDescription,
      sourceText: 'API 契约'
    };
  }

  const fallbackMap: Record<MiniappDisabilityCertificationStatus, Omit<StatusView, 'key'>> = {
    contract_pending: {
      label: '待平台接口接入',
      tone: 'warning',
      description: '认证资料提交和审核能力待平台接口接入，当前只展示准备清单。',
      sourceText: '本地待接入占位'
    },
    submitted: {
      label: '已提交',
      tone: 'info',
      description: '认证资料已提交，等待后续审核处理。',
      sourceText: 'API 契约'
    },
    third_party_pending: {
      label: '第三方认证中',
      tone: 'info',
      description: '认证资料正在等待第三方认证结果。',
      sourceText: 'API 契约'
    },
    third_party_passed: {
      label: '第三方认证通过',
      tone: 'warning',
      description: '第三方认证已通过，等待平台审核。',
      sourceText: 'API 契约'
    },
    third_party_failed: {
      label: '第三方认证失败',
      tone: 'error',
      description: '第三方认证未通过，后续处理规则以 API 返回为准。',
      sourceText: 'API 契约'
    },
    platform_pending: {
      label: '平台待审核',
      tone: 'warning',
      description: '认证资料等待平台审核。',
      sourceText: 'API 契约'
    },
    approved: {
      label: '审核通过',
      tone: 'success',
      description: '平台审核通过。',
      sourceText: 'API 契约'
    },
    rejected: {
      label: '审核驳回',
      tone: 'error',
      description: dto?.rejectReason ? `驳回原因：${dto.rejectReason}` : '平台审核驳回，驳回原因等待 API 返回。',
      sourceText: 'API 契约'
    },
    risk_review: {
      label: '风控人工复核',
      tone: 'warning',
      description: '认证资料需要进一步复核。',
      sourceText: 'API 契约'
    }
  };

  return {
    key: normalizedStatus,
    ...fallbackMap[normalizedStatus]
  };
}

function mapStatusTone(status: MiniappDisabilityCertificationStatus): ApplicationStatusTone {
  if (status === 'approved') {
    return 'success';
  }

  if (status === 'rejected' || status === 'third_party_failed') {
    return 'error';
  }

  return status === 'submitted' || status === 'third_party_pending' ? 'info' : 'warning';
}

export function mapMiniappDisabilityCertificationResponse(
  response: MiniappDisabilityCertificationResponse,
  fallback: DisabilityCertificationPendingViewModel
): DisabilityCertificationPendingViewModel {
  const dto = response.data;
  const status = mapStatus(dto?.status, dto);
  const materialById = new Map((dto?.materials ?? []).map((item) => [item.id, item]));

  return {
    ...fallback,
    status,
    statePanels: statePanelOrder.map((panel) => ({
      id: panel.id,
      title: panel.title,
      label: panel.label,
      description: panel.statuses.includes(status.key) ? status.description : panel.fallbackDescription,
      tone: panel.tone,
      active: panel.statuses.includes(status.key)
    })),
    requiredMaterials: fallback.requiredMaterials.map((item) => {
      const material = materialById.get(item.id);

      return {
        ...item,
        description: material?.description ?? item.description,
        stateText: material?.stateText ?? item.stateText
      };
    }),
    actionDisabled: true,
    submitUnavailableText: status.key === 'contract_pending' ? fallback.submitUnavailableText : '认证提交动作等待 API 契约确认'
  };
}
