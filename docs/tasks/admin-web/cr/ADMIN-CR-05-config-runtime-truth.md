# ADMIN-CR-05 配置运行时真源

## 目标

平台配置页在没有正式 API 契约时保持明确的未接入边界，不把静态配置骨架、mock 或本地 fallback 当成真实配置中心。

## 范围

- `apps/admin-web/src/features/platform-pages/settings`
- `apps/admin-web/src/adapters`
- 相关 source guard、测试和 handoff

## 验收

1. 没有正式 API 契约时不伪造配置读写成功。
2. 页面不使用 mock/local fallback 冒充真实配置。
3. 真实 401/403 和 API 错误显示正式错误态。
4. 不修改 API、shared-kernel 或业务状态。

## 验证

- admin config runtime truth source guard
- `pnpm exec tsc --noEmit`
- `pnpm exec next build`
- `git diff --check`
