# ADMIN-E12 Application Lead E2E

## 任务

执行 `ADMIN-E12-APPLICATION-LEAD-E2E-01`：基于集成 API `http://127.0.0.1:3010`，通过正常 API 流程生成投递线索，并完成 `/leads` 分配、跟进、完单、代录动作的列表/详情读回验收。

## 改动

- 新增 `apps/admin-web/scripts/acceptance/lead-action-e2e.mjs`。
- 新增 `acceptance:lead-action-e2e` 脚本。
- 更新平台端 `current-task.json` 与 handoff 索引。

## 验收口径

- 先 `PUT /api/v1/miniapp/resume/current` 为唯一用户准备完整简历。
- 再 `POST /api/v1/miniapp/applications` 投递 `job-demo-1` 生成 application lead。
- 依次调用真实 admin API：assign、follow-records、complete、override-status。
- 每一步动作后均执行 `GET /api/v1/admin/application-leads` 列表读回与 `GET /api/v1/admin/application-leads/:leadId` 详情读回；断言状态、分配人、跟进记录、完单原因、代录状态来源于 GET 结果，不使用 action response 覆盖详情。

## 验证

- `ADMIN_LEAD_READBACK_API_BASE_URL=http://127.0.0.1:3010 pnpm --filter @nuanyi/admin-web acceptance:lead-action-e2e`：通过，读回 `created/assigned/followed/completed/overridden`。
- `ADMIN_LEAD_READBACK_API_BASE_URL=http://127.0.0.1:3010 pnpm --filter @nuanyi/admin-web acceptance:lead-readback`：通过。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。
- API：`http://127.0.0.1:3010/api/v1/health` 返回 HTTP 200；本轮只新增验收脚本与文档，无需重启平台端服务。

## 风险

- 非阻断：验收脚本会向 3010 集成库写入唯一 runtime 数据；不手工清理数据库。
- 本轮未改页面 runtime、adapter、状态规则、DTO 或 API。

## Git

- 分支：`feat/admin-application-lead-e2e-01-20260710`
- 提交：`22ec5956 test: cover admin lead action e2e`
- 工作树：clean
