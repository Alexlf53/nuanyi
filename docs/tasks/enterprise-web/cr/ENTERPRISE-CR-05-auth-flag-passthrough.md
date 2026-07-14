# ENTERPRISE-CR-05 认证标记透传

## 目标

企业端完整保留 API session 返回的 `mustChangePassword` 等认证标记，确保刷新和重新读回时状态一致；本任务不决定首次登录弹窗或强制改密产品策略。

## 范围

- `apps/enterprise-web/src/features/enterprise-session`
- `apps/enterprise-web/src/features/enterprise-auth`
- 相关 source guard、测试和 handoff

## 验收

1. session adapter/model 不丢失 API 返回的认证标记。
2. 标记不由 `roleCode`、localStorage mock 或默认值推导。
3. 401/403 和 API 错误不回退 mock session。
4. 不新增弹窗、强制改密或跳过规则。

## 验证

- enterprise auth flag source guard
- `pnpm exec tsc --noEmit`
- `pnpm exec next build`
- `git diff --check`
