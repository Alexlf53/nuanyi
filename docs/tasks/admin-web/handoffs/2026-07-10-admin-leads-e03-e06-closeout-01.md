# 2026-07-10 admin-leads-e03-e06-closeout-01

## 主题
平台投递线索池与客服代录主链路验收收口。

## 本轮改动
- 校准 `/leads` 代录状态动作在权限 facade、动作矩阵、页面入口和 source typecheck 之间的同一口径，避免真实 API 模式下功能已接入但本地校验仍按旧矩阵拦截。
- 保持投递线索池四态主模型不变，只补 `overrideStatus` 作为动作入口，不在页面新增状态机。
- 保持列表 / 详情 / 分配 / 跟进 / 完单 / SLA 标红 / 代录入口的现有 adapter 主链，未在平台端伪造缺失字段或成功回包。

## 关键文件
- `apps/admin-web/src/features/platform-pages/shared/admin-permission-facade.ts`
- `apps/admin-web/src/features/platform-pages/leads/lead-pool-meta.ts`
- `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
- `apps/admin-web/src/features/platform-pages/leads/lead-pool-rbac-readiness.typecheck.ts`
- `apps/admin-web/src/features/platform-pages/leads/lead-write-action-consumption.typecheck.ts`
- `apps/admin-web/src/features/platform-pages/leads/lead-uow-consumption-readiness.typecheck.ts`
- `apps/admin-web/src/features/platform-pages/leads/lead-uow-smoke-audit-gap.typecheck.ts`

## 验证
- `pnpm --filter @nuanyi/admin-web build`
- `pnpm --filter @nuanyi/admin-web typecheck`
- `git diff --check`

## Stop line
- 平台端本轮未发现必须再补的 UI 假数据口子；当前 stop line 在 API 真实返回行为。
- 若 `POST /api/v1/admin/application-leads/:leadId/override-status` 最终不回最新 detail 形态，或缺少代录后状态来源 / 历史字段，需由 API 补齐，平台端不在页面硬拼。
