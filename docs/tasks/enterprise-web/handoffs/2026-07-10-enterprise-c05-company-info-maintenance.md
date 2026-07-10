# ENTERPRISE-C05-COMPANY-INFO-MAINTENANCE-01

日期：2026-07-10

## 任务

企业端 `/company` 企业信息维护主流程验收收口：企业资料可编辑，保存走真实 company onboarding API adapter，成功后重新读回并更新页面。

## 改动范围

- `apps/enterprise-web/src/features/enterprise-pages/company-profile-board.tsx`
  - 已认证资料进入编辑时改为“编辑企业资料”语境，不再提示用户“重新审核”。
  - 编辑态提交按钮改为“保存企业资料”，错误标题改为“保存企业资料失败”。
- `apps/enterprise-web/src/features/enterprise-pages/company/use-company-onboarding-flow.ts`
  - 保存仍走 `submitCompanyOnboarding`，成功后继续 `getCurrentCompanyOnboarding` 重新读回；读回失败不伪造成功。
  - 补 `handleLogoRemove`，删除 Logo 时同步清除 `logoUploaded/logoFileName/logoFileRef`，后续保存会把删除结果提交到 adapter。
- `apps/enterprise-web/src/features/enterprise-pages/company/basic-info-card.tsx`
  - Logo 上传提示改成用户可理解的保存语境，移除用户可见工程词。
- `apps/enterprise-web/src/features/enterprise-pages/company/company-file-client.typecheck.ts`
  - 锁住 Logo 删除后 `logoUploaded=false` 时不会继续提交旧 `logoFile`。

## 验证

- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过。
- `git diff --check`：通过。

## 服务

- `curl -I --connect-timeout 5 http://127.0.0.1:3002/company`：HTTP 200。

## 风险 / 未完成

- 当前企业端表单模型和 API DTO 未包含“企业规模”字段；本轮不在企业端硬造字段，需 API/shared-kernel 后续提供稳定字段后再接。
- 当前仍复用 `/api/v1/enterprise/company/onboarding` 作为企业资料读写主路径；若后续拆出独立资料维护接口，企业端可在 adapter 层替换，不需要页面直连 API。
