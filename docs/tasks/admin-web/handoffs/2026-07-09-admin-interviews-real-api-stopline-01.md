# 2026-07-09 admin-interviews-real-api-stopline-01

## 主题
平台端面试真实 API 对接 stop line。

## 结论
- 已确认主仓 API 现有面试动作接口只开放给小程序和企业端。
- 当前未发现 admin/platform interview 专属列表、详情、跟进备注、结果记录接口。
- 平台端本轮不复用企业端或小程序端写接口，继续保留本地 adapter/mock fallback，避免跨端伪成功。

## 影响
- `/interviews` 继续保留已完成的 5-tab、详情、跟进备注、结果记录 fallback 主链路。
- 后续要切真实 API，需先补 admin interview read/write endpoint 或 admin interview aggregation seam。

## 验证
- `pnpm --filter @nuanyi/admin-web lint`
- `pnpm --filter @nuanyi/admin-web typecheck`
- `pnpm --filter @nuanyi/admin-web build`
- `git diff --check`
