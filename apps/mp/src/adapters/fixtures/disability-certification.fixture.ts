import type { DisabilityCertificationPendingViewModel } from '@/types/models';

export const disabilityCertificationPendingView: DisabilityCertificationPendingViewModel = {
  title: '残疾人认证',
  statusText: '待平台接口接入',
  description: '认证资料提交和审核能力待平台接口接入，当前只展示准备清单，不上传材料。',
  valueText: '后续可用于求职者身份核验、投递前置校验和平台材料核验。',
  materialHint: '证件号、残疾类别、等级和证件照片等材料字段需等待 API/shared-kernel 契约确认。',
  privacyHint: '真实接入后应只展示本人脱敏信息，不在页面保存材料地址或平台审核内部备注。',
  pendingNotice: {
    title: '暂不能提交认证资料',
    description: '当前版本不会提交材料、不会生成审核进度，也不会展示认证成功状态。'
  },
  requiredMaterials: [
    {
      id: 'certificate-number',
      label: '残疾证号',
      description: '等待接口确认脱敏展示、校验规则和保存字段。'
    },
    {
      id: 'disability-type',
      label: '残疾类别',
      description: '等待 shared-kernel 明确类别字典后再接入。'
    },
    {
      id: 'disability-level',
      label: '残疾等级',
      description: '等待 shared-kernel 明确等级字典后再接入。'
    },
    {
      id: 'certificate-material',
      label: '证件照片/材料',
      description: '等待材料上传、访问权限和脱敏返回契约后再开放。'
    }
  ],
  contractGaps: ['认证状态枚举', '当前认证详情 DTO', '材料上传/访问字段', '审核结果和驳回原因', '重新提交规则', '隐私脱敏和错误码'],
  actionText: '等待平台接口接入'
};
