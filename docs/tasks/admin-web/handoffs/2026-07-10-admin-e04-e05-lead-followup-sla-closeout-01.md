# ADMIN-E04-E05-LEAD-FOLLOWUP-SLA-CLOSEOUT-01

## 任务状态

已完成平台端投递线索池 E04/E05 跟进记录与 SLA 收口。

## 改动范围

- `apps/admin-web/src/features/platform-pages/leads/lead-pool-contract.ts`：补齐跟进记录 DTO，并在列表查询中加入 SLA 提醒筛选字段。
- `apps/admin-web/src/features/platform-pages/leads/lead-pool-mapper.ts`：将 API 返回的多条跟进记录映射到详情时间线，覆盖沟通对象、结果、备注、下次跟进时间和需求标签。
- `apps/admin-web/src/features/platform-pages/leads/lead-pool-page-config.tsx`、`leads-page.tsx`：新增 SLA 提醒筛选项，可筛出超过 2 天未推进的投递线索。
- `apps/admin-web/src/features/platform-pages/leads/lead-pool-action-dialogs.tsx`：跟进表单展示固定沟通结果“已记录”，完单备注文案去掉工程提示。
- `apps/admin-web/src/features/platform-pages/leads/lead-pool-mock.ts`：清理用户可见工程词。
- `apps/admin-web/src/features/platform-pages/leads/*.typecheck.ts`：同步最小源码检查口径。

## 未触碰范围

- 未改 API、shared-kernel、企业端、小程序端、官网端。
- 未新增菜单、批量操作、复杂权限或端内状态机。

## 验证

- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。
- 3003 已重启到当前 worktree，`curl -I --connect-timeout 5 http://127.0.0.1:3003/leads`：HTTP 200。
- `curl --connect-timeout 3 -sS http://127.0.0.1:3001/api/v1/health`：3001 不可达。

## Stop Line / 风险

- 当前 API 跟进提交只接收 `contactTarget`、`note`、`demandTags?`、`nextFollowAt?`，领域层 `contactResult` 固定为 `follow_recorded`。平台端只展示“已记录”，不本地伪造可编辑沟通结果枚举。
- 真实多条跟进读回、待跟进到跟进中、完单状态回流仍需依赖本地 API/数据库联调环境验证；本轮未硬造历史数据。

## Git 状态

- 分支：`feat/admin-e04-e05-lead-followup-sla`
- 当前包提交前包含运行时代码、最小 typecheck 和本 handoff。
