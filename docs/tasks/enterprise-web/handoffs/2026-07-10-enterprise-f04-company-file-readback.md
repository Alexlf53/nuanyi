# ENTERPRISE-F04-COMPANY-FILE-READBACK-01

日期：2026-07-10

## 任务

收口企业 Logo 与营业执照在 A04 文件底座下的真实元数据读回、删除状态和失败态。

## 改动范围

- `apps/enterprise-web/src/features/enterprise-pages/company/company-onboarding-api-adapter.ts`
  - 文件读回按 `fileId`、`fileName`、`fileUrl` 作为边界必填元数据处理，不再把缺失值静默转换为空字符串。
  - 兼容 API 删除后的 `null` 文件值，读回后清除对应页面文件状态。
- `apps/enterprise-web/src/features/enterprise-pages/company/use-company-onboarding-flow.ts`
  - Logo 和营业执照准备接口失败时保留未上传状态并展示自然错误，不伪造成功消息或文件 URL。
- `docs/tasks/enterprise-web/task-handoff.md`
  - 更新 F04 当前摘要和最近任务索引。

## 公共底座 / API 缺口

- 企业端继续消费 A04 文件元数据，不实现 OSS、文件状态机或本地文件契约。
- 当前 API `SaveEnterpriseCompanyProfileRequestDto` 没有明确的文件清除语义；企业端删除后提交 `undefined` 会被 API `mergeCompanyProfileInput` 的 `??` 逻辑保留为旧文件。
- 当前 shared-kernel/API `FileAssetDto` 也未包含 A04 约定的 `fileSize`、`createdAt` 等完整元数据。需回派 API/公共契约补充显式清除语义（例如可区分“未修改”和“清除”的字段）及完整元数据后，才能完成删除后真实读回闭环。

## 验证

- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过。
- `git diff --check`：通过。
- 企业资料页 `/company` 已纳入企业端 build 路由产物；独立 worktree 服务 `http://127.0.0.1:3002` 探活返回 HTTP 200。

## 风险 / 未完成

- API 清除语义缺口是阻断删除后状态闭环的非前端问题，已记录并需回派 API；本轮不在企业端伪造协议。
- 真实 API 返回不完整文件元数据时，页面显示错误态而不是展示假文件。

STATUS: needs-review
FILES: company-onboarding-api-adapter.ts, use-company-onboarding-flow.ts, task-handoff.md
TEST: typecheck/build/diff check passed; `curl -I http://127.0.0.1:3002/company` returned HTTP 200
NEXT: API 补充文件清除语义和 A04 完整元数据后回归企业资料页删除读回
RISK: API 当前无法区分文件未修改与文件清除
