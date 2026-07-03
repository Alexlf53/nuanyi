# 残疾证认证 API Dev Smoke

更新日期：2026-07-03

用途：主仓 API 3001 重启后，验证残疾证认证小程序 current、平台审核列表/详情、审核动作、日志和状态历史路径。本文只描述 dev/test smoke，不接真实对象存储、不接真实 RBAC/session。

## 前置

1. 已执行残疾证认证 Prisma migration。
2. API 使用 Prisma provider 启动，例如配置 `DATABASE_URL` 且 Prisma Client delegates 完整。
3. 如需写入演示数据，显式设置：

```bash
NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION=1
```

该开关默认关闭；未显式设置时不会写 dev seed，避免污染生产默认逻辑。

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
