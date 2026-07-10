# ADMIN-E06-PLATFORM-OVERRIDE-STATUS-UI-01

## 任务状态

已完成平台端线索池和面试记录池客服代录状态 UI 收口。

## 改动范围

- `apps/admin-web/src/features/platform-pages/leads/lead-pool-meta.ts`：待分配线索也开放“代录状态”动作，确保投递线索详情各主状态都有代录入口。
- `apps/admin-web/src/features/platform-pages/leads/lead-pool-action-renderer.tsx`：分配动作旁展示“代录状态”，不新增线索池页面或批量操作。
- `apps/admin-web/src/features/platform-pages/leads/lead-pool-action-dialogs.tsx`：代录状态表单改为“代录原因 / 跟进内容”必填，提交仍走现有 `override-status` adapter。
- `apps/admin-web/src/features/platform-pages/interviews/interviews-page.tsx`：面试记录池状态动作文案改为“代录状态 / 代录面试状态”，目标状态保留待面试、通过、未通过、已拒绝、已取消、已超时，并要求填写代录原因 / 跟进内容。

## 未触碰范围

- 未改 API、shared-kernel、企业端、小程序端、官网端。
- 未新增一级菜单、批量代录、外呼系统、复杂权限配置或本地成功回写。

## 验证

- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。
- `curl -I --connect-timeout 5 http://127.0.0.1:3003/leads`：HTTP 200。
- `curl -I --connect-timeout 5 http://127.0.0.1:3003/leads/interviews`：HTTP 200。
- `curl --connect-timeout 3 -sS http://127.0.0.1:3001/api/v1/health`：3001 未启动，连接失败。

## Stop Line / 风险

- 本轮只做平台端 UI/adapter 消费收口；3001 未启动，未做真实 API 写入 smoke。
- 线索代录状态继续依赖 `POST /api/v1/admin/application-leads/:leadId/override-status` 返回最新详情。
- 面试代录状态继续依赖 `POST /api/v1/admin/interviews/:interviewId/set-status` 成功后详情读回。

## Git 状态

- 分支：`feat/admin-e06-platform-override-status-ui`
- 本轮提交范围仅包含 `apps/admin-web` 相关页面组件和平台 handoff。
