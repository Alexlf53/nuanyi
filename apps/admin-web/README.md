# 暖益平台端

## 本地开发

```bash
pnpm --filter @nuanyi/admin-web dev
```

默认地址为 `http://127.0.0.1:3003`。平台页面调用 API 前，先完成登录并使用实际 session；不要用环境变量或 fixture 伪造高权限数据。

## 默认验证

先运行不依赖本地服务或数据库的验证：

```bash
pnpm --filter @nuanyi/admin-web verify:source-guards
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web build
```

`verify:source-guards` 默认执行 config/risk/accounts stop-line、session trust boundary 和 fail-closed action permission guards。缺任一默认 guard 会直接失败；不会静默跳过。

若 fresh worktree 尚未完成依赖安装，runner 会明确报 root `tsx` 缺失。仅在本机复用已安装依赖排障时，可显式设置 `NUNYI_TSX_EXECUTABLE` 指向该 `tsx`；该覆盖不改变 guard 范围，也不能把缺依赖标记为通过。

需要复扫全部历史与 focused guards 时运行：

```bash
pnpm --filter @nuanyi/admin-web verify:source-guards:all
```

## Acceptance 前置

Acceptance 脚本读取真实 API，不属于 source guard。推荐顺序：先完成默认验证，再完成完整 guard，然后启动目标 API 与数据库，最后运行对应 acceptance。

| 命令 | 服务与数据前置 | 写入行为 |
| --- | --- | --- |
| `acceptance:lead-readback` | API 默认 `3001`；数据库已 migrate/seed，`ADMIN_LEAD_READBACK_TOKEN` 为有线索读取权限的 Bearer token。可用 `ADMIN_LEAD_READBACK_API_BASE_URL` 覆盖。 | 只读 |
| `acceptance:lead-action-e2e` | API 默认 `3001`；数据库已 migrate/seed，存在 `ADMIN_LEAD_E2E_JOB_ID`（默认 `job-demo-1`），`ADMIN_LEAD_E2E_ADMIN_TOKEN` 为有线索写权限的 Bearer token，且 miniapp session 前置可用。 | 创建简历、投递、线索并推进状态 |
| `acceptance:admin-auth-api-consumption` | API 默认 `3011`；数据库已 migrate/seed，存在 `admin-demo-1`、手机号 `13912345678`、默认密码 `123456` 和可用 SMS 开发通道。可用 `ADMIN_AUTH_API_BASE_URL` 覆盖。 | 重置后再恢复该账号密码 |
| `acceptance:rbac-role-permission-readback` | API 默认 `3010`；数据库已 migrate/seed，`ADMIN_RBAC_READBACK_TOKEN` 为有角色写权限的 Bearer token，`ADMIN_RBAC_READBACK_ROLE_ID` 存在。可用 `ADMIN_RBAC_READBACK_API_BASE_URL` 覆盖。 | 修改指定角色权限；仅在隔离开发库执行 |
| `acceptance:job-audit-pagination-readback` | API 默认 `3014`；数据库已 migrate/seed，`ADMIN_JOB_AUDIT_TOKEN` 为有审核读取权限的 Bearer token。可用 `ADMIN_JOB_AUDIT_API_BASE_URL` 覆盖。 | 只读 |
| `acceptance:admin-interview-detail-fanout` | 无网络、数据库或 seed 依赖。 | 只读源码 |

示例：

```bash
ADMIN_RBAC_READBACK_TOKEN='token-value' \
pnpm --filter @nuanyi/admin-web acceptance:rbac-role-permission-readback
```

## 失败归类

- `ADMIN_RBAC_READBACK_TOKEN is required`、`ECONNREFUSED`、端口无响应、找不到 seed 账号/职位/角色：环境前置未满足，不能标记 acceptance 通过。
- 已满足端口、token、migrate/seed 后，脚本报告 HTTP 错误、响应 envelope/DTO 不匹配、读回断言失败：真实 API 或源码合同失败，按缺陷处理。
- source guard、typecheck、build 失败：与本地 API/数据库无关，属于源码或构建失败，不能通过更换环境掩盖。

执行 acceptance 前确认目标为隔离开发数据库；其中 lead action 和 RBAC readback 会写入业务或权限数据。
