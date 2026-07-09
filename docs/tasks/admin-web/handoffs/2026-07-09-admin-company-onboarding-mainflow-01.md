# 2026-07-09 admin-company-onboarding-mainflow-01

## 主题
企业审核主链路收口。

## 改动点
- 企业审核通过/批量通过文案改为强调“回到列表继续处理”，让主流程闭环更明确。
- 企业审核通过/驳回后强制刷新列表，避免处理后列表状态滞后。
- 列表失败态文案收紧为企业审核主链路，并保留重新拉取入口。

## 验证
- `pnpm --filter @nuanyi/admin-web typecheck`
- `pnpm --filter @nuanyi/admin-web lint`
- `pnpm --filter @nuanyi/admin-web build`
- `pnpm --filter @nuanyi/admin-web typecheck`
- `git diff --check`

## 风险
- 这是列表刷新与文案闭环收口，未扩展审核状态、权限码或 API 契约。
- 仍依赖现有审核接口返回与列表拉取稳定性。
