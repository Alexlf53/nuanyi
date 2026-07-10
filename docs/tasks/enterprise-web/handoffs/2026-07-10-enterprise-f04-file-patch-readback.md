# ENTERPRISE-F04-COMPANY-FILE-PATCH-READBACK-02

日期：2026-07-10

## 任务

企业资料保存接入 shared-kernel `FileAssetPatchDto`，完成 Logo 与营业执照文件的新增、替换、清除和未修改读回语义。

## 改动范围

- `apps/enterprise-web/src/features/enterprise-pages/company/company-onboarding-api-adapter.ts`
  - 保存 payload 使用 `logoFilePatch` / `businessLicenseFilePatch`。
  - 新增或替换发送 `{ action: 'replace', file }`，删除发送 `{ action: 'clear' }`，前后文件 ID 未变化时不发送 patch。
  - 保留 API 返回 `null` 时的空文件状态读回。
- `apps/enterprise-web/src/features/enterprise-pages/company/use-company-onboarding-flow.ts`
  - 保存时将当前表单文件状态与读回基线传给 adapter，避免未修改文件重复提交 patch。
- `apps/enterprise-web/src/features/enterprise-pages/company/company-file-client.typecheck.ts`
  - 覆盖 replace、clear 和 unchanged 三种 patch 断言。
- `docs/tasks/enterprise-web/task-handoff.md`
  - 更新 F04 当前摘要和最近任务索引。

## 公共底座

- 复用 `@nuanyi/shared-kernel` 的 `FileAssetPatchDto`，企业端未复制文件状态机、OSS 或上传 provider 逻辑。

## 验证

- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过。
- `git diff --check`：通过。
- 独立 worktree 服务 `http://127.0.0.1:3102/company` 返回 HTTP 200。

## 风险 / 未完成

- 未执行真实 API 文件写入联调；本轮验证覆盖前端契约映射和页面路由可访问性。

STATUS: done
FILES: company-onboarding-api-adapter.ts, use-company-onboarding-flow.ts, company-file-client.typecheck.ts, task-handoff.md
TEST: typecheck/build/diff check passed; `/company` HTTP 200
NEXT: none
RISK: 真实 API 联调尚未执行
