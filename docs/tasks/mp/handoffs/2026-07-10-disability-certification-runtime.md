# MP-B04-DISABILITY-CERTIFICATION-RUNTIME-01

日期：2026-07-10
负责人：小邓（小程序）

## 本轮改动

1. 新增认证页面源码边界脚本，锁定服务端状态展示、提交后读回和材料安全边界。
2. 新增 API runtime 脚本，覆盖未提交、待审核、通过、驳回、重提和多材料读回。

## 验证

1. `node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-certification-auth-readback-runtime.ts`：通过。
2. `node --experimental-strip-types apps/mp/scripts/verify-miniapp-disability-certification-runtime.ts`：通过，走本地 API 3001，health 含 Prisma diagnostics；验证未提交、待审核、通过、驳回、重提、多材料读回。
3. `pnpm --filter @nuanyi/mp typecheck`：通过。
4. `pnpm --filter @nuanyi/mp build`：通过。
5. API 3001 runtime：脚本通过 current/submissions/admin review 写入并读回真实测试数据，未暴露 OSS/storage 内部字段。
6. H5 runtime：`http://127.0.0.1:5174/#/pages/certification/disability` 通过，用户 `mp-cert-runtime-ui-20260710-multi-material` 读回待审核和两份材料摘要。
7. `git diff --check`：通过。

## 范围与风险

1. 本轮只改 `apps/mp` 与 `docs/tasks/mp`，未改 API、shared-kernel、真实上传、OSS、存储 provider 或上传契约。
2. API runtime 脚本会写入以 `mp-cert-runtime-*` 为前缀的测试用户认证记录，用于本地 Prisma 读回验证。
3. H5 浏览器验收使用本机 Chrome 禁用 web security 访问本地 3001；普通浏览器直连 3001 如受 CORS 限制，可作为读失败态补充验收。

## 服务

1. API：`http://127.0.0.1:3001/api/v1/health` HTTP 200。
2. H5：`http://127.0.0.1:5174/#/pages/certification/disability` HTTP 200，已验证待审核与多材料读回。

## Git

分支：`fix/mp-disability-certification-runtime-01`
提交：主线合并提交待定。
工作树：主线集成。
