# ENTERPRISE-C05-COMPANY-PROFILE-API-INTEGRATION-01

日期：2026-07-10

## 任务

企业端企业信息维护改接稳定 company profile API，完成保存后读回联调收口。

## 改动范围

- `apps/enterprise-web/src/features/enterprise-pages/company/company-onboarding-api-adapter.ts`
  - 新增 `GET /api/v1/enterprise/company/profile` 读取函数 `getCurrentCompanyProfile`。
  - 新增 `PUT /api/v1/enterprise/company/profile` 保存函数 `saveCompanyProfile`。
  - 继续复用现有 DTO mapper，把 profile API 返回的 `EnterpriseCompanyProfileDto` 映射到页面 `CompanyOnboardingState`。
- `apps/enterprise-web/src/features/enterprise-pages/company/use-company-onboarding-flow.ts`
  - `/company` 首次加载、保存成功后读回、提交成功确认刷新均优先走 profile API。
  - 保存仍通过 adapter 统一转换字段；保存成功后必须再次读取 profile，读不到则显示中文错误，不本地伪造成功。

## 验证

- `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
- `pnpm --filter @nuanyi/enterprise-web build`：通过。
- `git diff --check`：通过。

## 服务

- `curl -I --connect-timeout 5 http://127.0.0.1:3002/company`：HTTP 200。

## 风险 / 未完成

- 入驻/审核状态展示仍复用原 onboarding view model 和状态口径，未改状态机。
- 当前 profile API 为 partial merge 语义；若后续需要“清空已有 logo 文件”，API 需提供明确的清空字段或 null 删除契约，否则读回会以 API 返回为准。
