# API handoff：miniapp applications input boundary closeout

更新日期：2026-07-08

## 主题

`miniapp applications 的 jobId 输入与 4xx 边界一致性`

## 改动范围

1. `POST /api/v1/miniapp/applications/precheck`
2. `POST /api/v1/miniapp/applications`

## 本轮改动

1. `jobId` 为空串或纯空白时，`precheck` 统一返回 `400` + `MINIAPP_APPLICATION_JOB_ID_REQUIRED`。
2. `jobId` 为空串或纯空白时，`create` 同样统一返回 `400` + `MINIAPP_APPLICATION_JOB_ID_REQUIRED`。
3. 明确本轮只收 `jobId` 输入边界，不扩 record 或其他 resume-lead 子流程。

## 未改范围

1. 不扩 shared-kernel，不新增状态或权限码。
2. 不顺手改 miniapp jobs、admin 审核或其他应用链路。

## 验证

```bash
pnpm --filter @nuanyi/api exec tsx test/resume-lead-miniapp-application-contract.test.ts
pnpm --filter @nuanyi/api exec tsx test/miniapp-application-http-error-shape-contract.test.ts
pnpm --filter @nuanyi/api test
pnpm --filter @nuanyi/api typecheck
pnpm --filter @nuanyi/api lint
pnpm --filter @nuanyi/api build
git diff --check
```

结果：以上命令通过。

## 风险

1. 本轮只收 `jobId` 输入边界，其他 create/precheck 输入保持现状。
2. 当前非现场验收包，本轮不强制额外重启 3001。
