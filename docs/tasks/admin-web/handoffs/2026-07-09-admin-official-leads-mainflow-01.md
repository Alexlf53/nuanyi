# 2026-07-09 admin-official-leads-mainflow-01

## 主题
官网线索平台管理主链路首轮落地。

## 改动点
- `/leads/company-onboarding` 从占位页改成真实企业入驻线索列表、详情、分配、跟进、完单主链路。
- `/leads/disability-registration` 从占位页改成真实残障注册线索列表、详情、分配、跟进、完单主链路。
- 官网线索单独建 contract/api/mock/page，不复用简历匹配线索的数据字段；状态动作只复用现有 leads 页面模式。

## 验证
- `pnpm --filter @nuanyi/admin-web lint`
- `pnpm --filter @nuanyi/admin-web typecheck`
- `pnpm --filter @nuanyi/admin-web build`
- `git diff --check`

## 风险
- API admin endpoint 还未在本轮主仓确认，当前 adapter 先走本地 mock 双态，待 API 小习 handoff 对齐后切到同源 `/api/...`。
