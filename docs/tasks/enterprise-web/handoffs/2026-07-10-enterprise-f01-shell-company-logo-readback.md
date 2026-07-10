# ENTERPRISE-F01-SHELL-COMPANY-LOGO-READBACK-02

日期：2026-07-10

## 任务

让企业端壳层 Logo 复用企业资料 API 的真实 Logo 元数据读回；有图展示真实图片，无图或读取失败时继续展示企业名称文字头像。

## 改动范围

- `apps/enterprise-web/src/features/enterprise-shell/protected-page.tsx`
  - 在受保护页服务端复用现有企业资料 adapter 读取公司资料。
  - 将壳层 `companyLogoUrl` 控制在页面保护层传入；接口失败时自然回退为 `undefined`，不阻断页面。
- `apps/enterprise-web/src/features/enterprise-shell/enterprise-shell.tsx`
  - 企业壳侧栏头像接收 `companyLogoUrl`，继续复用现有 `CompanyLogoAvatar` 渲染真实图片或文字兜底。
- `apps/enterprise-web/src/features/enterprise-pages/company/company-onboarding-api-adapter.ts`
  - 补一个壳层可复用的 `getCompanyProfileLogoUrl` 读取 helper，不复制 DTO 或新增本地文件状态机。

## 验证

- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过。
- `git diff --check`：通过。
- `curl --connect-timeout 5 http://127.0.0.1:3001/api/v1/health`：API 健康可用。
- `curl --connect-timeout 5 -H 'x-enterprise-session-company-id: company-1' -H 'x-enterprise-session-account-id: account-admin' http://127.0.0.1:3001/api/v1/enterprise/company/profile`：真实返回 `logoFile: null`。
- `curl --connect-timeout 5 -I http://127.0.0.1:3102/dashboard`：HTTP 200。
- `curl --connect-timeout 5 -I http://127.0.0.1:3102/company`：HTTP 200。
- 带 `nuanyi_enterprise_mock_role=admin` 登录态请求 `/dashboard`、`/company`，服务端输出均为企业壳，且 `companyLogoUrl` 为 `undefined`，验证到真实读空后的文字头像 fallback 路径。

## 服务

- API dev：`http://127.0.0.1:3001`
- 企业端 dev：`http://127.0.0.1:3102`

## 风险 / 未完成

- 当前本地 dev API 的企业资料 fixture 没有 Logo，故本轮运行时验收到的是“真实读空 -> 文字头像兜底”路径；真实图片分支依赖后续 fixture 或真实资料补齐。
- 壳层仍通过企业资料 adapter 间接读取 Logo，未向 session、shared-kernel 或页面内散落文件字段。

STATUS: needs-review
FILES: protected-page.tsx, enterprise-shell.tsx, company-onboarding-api-adapter.ts, task-handoff.md
TEST: typecheck/build/diff check passed; API health OK; `/dashboard` `/company` on 3102 returned HTTP 200 with admin cookie
NEXT: 若需要验证真实图片分支，补一份带 logoFile 的企业资料 fixture 后回归壳层展示
RISK: 当前 dev API 只验证到 logo 读空 fallback，尚未覆盖真实图片展示分支
