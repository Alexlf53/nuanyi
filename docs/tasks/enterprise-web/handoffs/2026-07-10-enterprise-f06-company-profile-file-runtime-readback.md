# ENTERPRISE-F06-COMPANY-PROFILE-FILE-RUNTIME-READBACK-01

日期：2026-07-10

## 任务

以唯一企业标识验证企业资料文件的 prepare、保存 patch、刷新读回和清除后读回闭环。

## 改动范围

- 未修改 `apps/enterprise-web` 运行时代码：F04 的 `FileAssetPatchDto` 映射与当前 API 响应一致，没有发现需要修复的 adapter/view 缺陷。
- `docs/tasks/enterprise-web/current-task.json`：记录本轮 F06 任务与运行态口径。
- `docs/tasks/enterprise-web/task-handoff.md`：更新当前摘要和最近任务索引。

## 真实 API 证据

- API：`http://127.0.0.1:3001/api/v1/health` 返回 `ok: true`，诊断显示 `resumeLead.persistence.readProvider/writeProvider` 为 `prisma`。
- 测试企业：`company-f06-runtime-20260710`，账号：`account-f06-runtime-20260710`；未使用 `company-1`。
- `POST /enterprise/company/files/logo/prepare` 与 `POST /enterprise/company/files/license/prepare` 分别返回唯一文件 ID、受控 `fileUrl` 和 `fileSize`。
- `PUT /enterprise/company/profile` 使用两个 `replace` patch 成功，返回 Logo 与营业执照完整元数据。
- Logo `clear` 后的 `GET /enterprise/company/profile` 返回 `logoFile: null` 且营业执照仍存在。
- 营业执照 `clear` 后的最终 `GET /enterprise/company/profile` 返回 `logoFile: null`、`businessLicenseFile: null`。

## 展示边界

- 企业端当前 mock session 固定为 `company-1`；本轮不修改真实 session/RBAC 契约，因此 `/company` 只验证页面可用，不将固定 mock 会话伪装为 F06 测试企业。
- 文件安全 URL、二进制上传和 OSS 生命周期仍由 API 文件底座负责，企业端不新增本地文件契约。

## 验证

- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过；`/company` 为动态路由产物。
- `git diff --check`：通过。
- 企业端服务：`http://127.0.0.1:3316/company` 返回 HTTP 200，API 依赖服务 `http://127.0.0.1:3001` 已运行。

## 风险 / 未完成

- 当前真实 API 仅验证文件元数据和关联生命周期；开发态 provider 不代表真实 OSS 二进制上传完成。
- 本轮没有运行时源码改动；提交仅包含企业端任务与 handoff 记录。

## Git

- 分支：`chore/enterprise-profile-closure-audit-20260710`。
- 工作树：提交前仅包含本轮三份企业端任务记录，无历史 dirty 改动。

STATUS: needs-review
FILES: current-task.json, task-handoff.md, 2026-07-10-enterprise-f06-company-profile-file-runtime-readback.md
TEST: API prepare/replace/clear/readback passed; enterprise typecheck/build/diff check passed; `/company` HTTP 200
NEXT: 等组长审查并集成
RISK: 页面 mock session 仍固定为 company-1；F06 唯一企业仅通过真实 API 请求头验证
