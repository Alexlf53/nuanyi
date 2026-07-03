# 残疾证认证 API Dev Smoke

更新日期：2026-07-03

用途：主仓 API 3001 重启后，验证残疾证认证小程序 current、平台审核列表/详情、审核动作、日志和状态历史路径。本文只描述 dev/test smoke，不接真实对象存储、不接真实 RBAC/session。

## 前置

1. 已执行残疾证认证 Prisma migration。
2. API 使用 Prisma provider 启动，例如配置 `DATABASE_URL` 且 Prisma Client delegates 完整。
3. API 3001 已从本地 main 重启并通过 health：

```bash
curl -sS http://127.0.0.1:3001/api/v1/health
```

预期至少保留：

```json
{
  "ok": true,
  "service": "nuanyi-api",
  "sampleStatus": "submitted"
}
```

4. 明确 persistence mode。默认可使用 auto；验收真实持久化建议显式 prisma；本地纯内存联调可显式 memory：

```bash
NUNYI_API_PERSISTENCE_MODE=auto
NUNYI_API_PERSISTENCE_MODE=memory
NUNYI_API_PERSISTENCE_MODE=prisma
```

`prisma` 模式下缺 `DATABASE_URL` 或 Prisma delegates 不完整时不能静默 fallback 到 memory。`memory` 只用于 dev/test，不代表真实持久化验收。

5. 如需写入演示数据，显式设置：

```bash
NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION=1
```

该开关默认关闭；未显式设置时不会写 dev seed，避免污染生产默认逻辑。

如 smoke 需要指定非默认地址或账号，可使用：

```bash
NUNYI_API_SMOKE_BASE_URL=http://127.0.0.1:3001
NUNYI_API_SMOKE_PENDING_USER_ID=user-disability-dev-pending
NUNYI_API_SMOKE_APPROVED_USER_ID=user-disability-dev-approved
NUNYI_API_SMOKE_ADMIN_ACCOUNT_ID=admin-disability-dev
NUNYI_API_SMOKE_AUDIT_TASK_ID=disability-certification-audit-dev-pending
```

## Smoke Header

小程序 pending 用户：

```text
x-miniapp-session-user-id: user-disability-dev-pending
```

小程序 approved 用户：

```text
x-miniapp-session-user-id: user-disability-dev-approved
```

平台审核账号：

```text
x-admin-session-account-id: admin-disability-dev
```

## 请求路径

可执行 smoke helper：

```bash
pnpm --filter @nuanyi/api exec tsx scripts/disability-certification-smoke.ts
```

默认只执行只读 smoke：health、miniapp current、admin tasks、detail、logs、status-history。

如需要验证平台审核写动作，必须显式追加 `--review`：

```bash
pnpm --filter @nuanyi/api exec tsx scripts/disability-certification-smoke.ts --review
```

`--review` 会对 `NUNYI_API_SMOKE_AUDIT_TASK_ID` 指向的任务发起审核通过请求，只能用于 dev/test seed 数据。不要在生产默认数据上运行。

健康检查：

```text
GET /api/v1/health
```

小程序 current：

```text
GET /api/v1/miniapp/disability-certification/current
```

平台审核列表：

```text
GET /api/v1/admin/disability-certification-audit-tasks
```

分页边界 smoke：

```text
GET /api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=20
GET /api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=101
```

`pageSize=101` 预期返回结构化 400，错误 code 为 `DISABILITY_CERTIFICATION_INVALID_QUERY`。

平台审核详情：

```text
GET /api/v1/admin/disability-certification-audit-tasks/disability-certification-audit-dev-pending
```

平台审核通过：

```text
POST /api/v1/admin/disability-certification-audit-tasks/disability-certification-audit-dev-pending/reviews
```

请求体：

```json
{
  "result": "approved"
}
```

平台审核日志：

```text
GET /api/v1/admin/disability-certification-audit-tasks/disability-certification-audit-dev-pending/logs
```

平台状态历史：

```text
GET /api/v1/admin/disability-certification-audit-tasks/disability-certification-audit-dev-pending/status-history
```

## 预期

1. health 返回 HTTP 200，旧字段 `ok/service/sampleStatus` 保持兼容。
2. current 对 pending seed 返回 `platform_pending`，无记录用户返回 view 态 `not_submitted`。
3. admin tasks 能看到 `disability-certification-audit-dev-pending`。
4. review 只允许 pending 态；重复审核返回结构化 409。
5. logs/status-history 包含提交和审核记录。
6. 响应材料只包含展示元数据和 URL，不返回 object key、signed URL、secret、内部存储路径。
7. 平台审核列表分页必须有边界：`page/pageSize` 非整数、`<=0` 或 `pageSize>100` 返回结构化 400，不允许无界响应撑爆前端。

## 简历/线索关键合同

残疾证验收不能回退简历 MVP 状态口径。合入前可运行：

```bash
pnpm --filter @nuanyi/api exec tsx test/resume-mvp-freeze-boundary-guard.test.ts
pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts
```

关键合同：

- `DeliveryLeadStatus.PendingAssignment`
- `DeliveryLeadStatus.PendingFollow`
- `DeliveryLeadStatus.Following`
- `DeliveryLeadStatus.Completed`

平台投递线索池主状态仍只允许上述四态。`continue_processing` 仅历史兼容，不是当前写目标；`no_show/爽约` 不进入面试状态机；平台线索池状态不得进入小程序/企业端用户态。

## 后续真实上传/RBAC/OSS 模块拆分

以下任务可并行开独立分支，避免混进残疾证 smoke 或列表 contract：

1. `API-RBAC-SESSION-SEAM-01`
   - 输入：现有 miniapp/admin 临时 header、`AdminSessionService`、shared-kernel 权限占位。
   - 输出：平台 admin session、求职者 session 与权限码接入；保留明确 dev/test fallback。
   - 验证：残疾证 miniapp/admin contract、错误 shape、API test/typecheck/lint/build。
   - 文件范围：`apps/api/src/modules/foundation/auth/*`、残疾证 miniapp/admin app service、shared-kernel 权限说明、API handoff。
2. `API-OSS-SAFE-MATERIAL-URL-SEAM-01`
   - 输入：当前 material DTO、fileUrl 占位、Prisma 私有存储字段。
   - 输出：真实对象存储安全 URL seam；DTO 仍禁止 object key、签名参数、secret、内部路径泄露。
   - 验证：材料 DTO 安全 contract、production guard、smoke runner、API test/typecheck/lint/build。
   - 文件范围：`apps/api/src/modules/foundation/files/*` 或等价 file seam、残疾证 material mapper/repository、API handoff。
3. `API-FOUNDATION-AUDIT-LOG-SEAM-01`
   - 输入：现有 statusHistory/operationLogs、`actor/action/from/to/reason/source`。
   - 输出：审核动作写入 foundation audit-log；平台详情日志/状态历史 DTO 兼容。
   - 验证：审核通过/驳回 contract、日志/状态历史顺序、foundation diagnostics/health、API test/typecheck/lint/build。
   - 文件范围：`apps/api/src/modules/foundation/audit-log/*` 或等价 audit seam、残疾证 review/submit 写路径、API handoff。
4. `API-DISABILITY-CERTIFICATION-PRISMA-COUNT-01`
   - 输入：当前 list 过滤口径、repository port、Prisma application/material/history/log schema。
   - 输出：平台 tasks 列表 where/skip/take/count/groupBy 下推；`statusCounts` 仍按 keyword/type/level/date 后统计，items 再应用 status + pagination。
   - 验证：audit contract、Prisma runtime contract、production guard、API test/typecheck/lint/build、Prisma validate。

## 常见排查

### 400 Bad Request

常见原因：

- 小程序提交材料缺 `fileName/fileUrl`。
- 材料 URL 携带 `objectKey/signature/secret` 等敏感 query。
- 平台列表传入不支持的审核状态，例如 `third_party_pending`。
- 平台列表 `page/pageSize` 非整数、`<=0` 或 `pageSize>100`。
- 驳回审核缺少 `rejectReason` 或原因超过 100 字。

预期错误 shape：

```json
{
  "success": false,
  "error": {
    "code": "DISABILITY_CERTIFICATION_INVALID_SUBMISSION",
    "message": "残疾证证明材料不合法"
  }
}
```

### 404 Not Found

常见原因：

- `NUNYI_API_SMOKE_AUDIT_TASK_ID` 指向的审核任务不存在。
- 未开启 dev seed，却使用默认 `disability-certification-audit-dev-pending`。

预期错误 code：`DISABILITY_CERTIFICATION_AUDIT_TASK_NOT_FOUND`。

### 409 Conflict

常见原因：

- 对已通过或已驳回任务重复审核。
- 对非驳回状态的小程序认证重复提交。

预期错误 code：

- `DISABILITY_CERTIFICATION_TERMINAL_AUDIT_TASK`
- `DISABILITY_CERTIFICATION_SUBMISSION_CONFLICT`

### Seed 不可见

确认：

1. `NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION=1` 已在 API 进程启动前设置。
2. API 使用 Prisma provider，而不是 memory fallback。
3. 已重启 API 3001。

### Review smoke 失败

`--review` 会修改审核任务状态。若上一次已审核通过，再次运行会返回 409。需要重新准备 pending seed 数据，或改用新的 `NUNYI_API_SMOKE_AUDIT_TASK_ID`。
