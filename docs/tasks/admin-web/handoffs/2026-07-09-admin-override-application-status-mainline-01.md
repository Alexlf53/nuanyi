# 2026-07-09 admin-override-application-status-mainline-01

## 主题
平台端投递线索池补齐客服代录状态主流程。

## 本轮改动
- 在线索池详情和动作区新增“代录状态”入口，复用现有 `/leads` 详情、动作弹窗和刷新链路，不新造第二套线索池。
- lead pool adapter 增加 `overrideStatus`，默认调用 `POST /api/v1/admin/application-leads/:leadId/override-status`。
- 代录状态弹窗最小字段包含：目标状态、沟通对象、原因 / 备注；当目标状态为“已邀约面试”时，再补最小面试字段：面试状态、面试时间、面试方式、地点 / 链接。
- 动作成功后刷新列表和详情；动作失败保持自然中文错误提示，不伪造成功。

## 关键文件
- `apps/admin-web/src/features/platform-pages/leads/lead-pool-contract.ts`
- `apps/admin-web/src/features/platform-pages/leads/lead-pool-policy.ts`
- `apps/admin-web/src/features/platform-pages/leads/lead-pool-action-api.ts`
- `apps/admin-web/src/features/platform-pages/leads/lead-pool-action-dialogs.tsx`
- `apps/admin-web/src/features/platform-pages/leads/lead-pool-action-renderer.tsx`
- `apps/admin-web/src/features/platform-pages/leads/leads-page.tsx`

## 验证
- `pnpm --filter @nuanyi/admin-web typecheck`
- `pnpm --filter @nuanyi/admin-web build`
- `git diff --check`

## 风险
- 代录状态真实可用性仍依赖 `POST /api/v1/admin/application-leads/:leadId/override-status` 已在本地 API 环境可用；接口未就绪时页面只展示失败提示，不假成功。
- 当前弹窗只覆盖最小面试补充字段；更复杂的改期、取消原因模板、批量代录仍不在本轮范围。
