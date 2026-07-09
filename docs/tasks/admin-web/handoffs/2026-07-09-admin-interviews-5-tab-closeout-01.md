# 2026-07-09 admin-interviews-5-tab-closeout-01

## 主题
平台端面试管理 5-tab 收口。

## 改动点
- 平台面试 tab 和面试状态筛选统一收口为：待确认、待面试、通过、未通过、异常。
- `accepted`、`pending_interview`、`completed` 在展示层统一压到待面试，不再单独展示已接受/已完成。
- `rejected`、`cancelled`、`expired` 在展示层统一聚合为异常，不改底层 API 状态值。

## 验证
- `pnpm --filter @nuanyi/admin-web lint`
- `pnpm --filter @nuanyi/admin-web typecheck`
- `pnpm --filter @nuanyi/admin-web build`
- `git diff --check`

## 风险
- 当前仍是平台端 adapter/view model 展示口径收口，真实 API 返回 accepted/completed 时仍依赖前端映射压平。
