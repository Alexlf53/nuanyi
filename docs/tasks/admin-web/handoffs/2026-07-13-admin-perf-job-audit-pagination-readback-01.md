# ADMIN-PERF Job Audit Pagination Readback

## 任务

执行 `ADMIN-PERF-JOB-AUDIT-PAGINATION-READBACK-01`：平台职位审核列表消费已有 API 分页响应，按页读取并安全处理筛选、空页和失败状态。

## 改动

- `job-audit-api.ts` 的列表 adapter 请求始终带 `page`、`pageSize`，并将 API `items/pagination` 映射为行与分页元信息。
- 列表筛选关键词随 `keyword` 查询参数与状态 tab 一起发送，页面直接渲染 API 返回当前页，不再对分页结果做本地 `filter/slice`。
- `job-audit-page.tsx` 以 API 返回的 `page/pageSize/total` 驱动列表；切换 tab、查询、重置与分页时先清空旧行，延迟响应不再覆盖最新查询。
- `job-audit-table.tsx` 使用受控分页、显示 API 总数，并在超出有效页时提供返回首页入口；既有失败重试保持不变。
- 新增 source guard 与只读 API 分页验收脚本。

## 验证

- `pnpm --filter @nuanyi/shared-kernel build`：通过（仅构建 worktree 依赖，未改共享包）。
- `pnpm --filter @nuanyi/admin-web verify:job-audit-pagination-readback`：通过。
- `ADMIN_JOB_AUDIT_API_BASE_URL=http://127.0.0.1:3014 pnpm --filter @nuanyi/admin-web acceptance:job-audit-pagination-readback`：通过；读回首个分页及空页，当前本地数据为 `total=0`。
- `pnpm --filter @nuanyi/admin-web typecheck`、`build`：通过。
- API `http://127.0.0.1:3014/api/v1/health` 与本分支平台页 `http://127.0.0.1:3015/audit/job-postings`：均为 HTTP 200。

## 风险与未完成事项

- 非阻断：本地 API 的既有 `start` 脚本引用 `apps/api/dist/main.js`，与构建实际产物路径不一致；本轮以 `tsx src/main.ts` 在 3014 完成 API smoke，未修改 API 配置（超出范围）。
- API 当前 controller 未声明服务端关键词筛选字段；平台已透传 `keyword` 并记录该契约缺口，未在前端恢复本地过滤或修改 API。

## Git

- 分支：`feat/admin-job-audit-pagination-readback-20260713`
- 工作树：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/admin-job-audit-pagination-readback-20260713`
- 运行时代码提交：`bd738b48 fix: read back job audit pagination filters`。
- 文档修正：本段修正单独提交；提交后工作树 clean。
