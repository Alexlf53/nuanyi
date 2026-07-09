# 2026-07-09 admin-disability-audit-mainflow-01

## 主题
残疾人认证审核主链路收口。

## 改动点
- 审核通过改成确认后再提交，避免列表里误触直接改状态。
- 审核驳回补上必填原因弹窗，避免空白驳回直接落库。
- 通过/驳回成功后统一刷新列表与详情相关状态，并关闭当前详情，回到列表继续处理下一条。

## 验证
- `pnpm --filter @nuanyi/admin-web typecheck`
- `pnpm --filter @nuanyi/admin-web lint`
- `pnpm --filter @nuanyi/admin-web build`
- `curl -I http://127.0.0.1:3003/audit/disability-certifications`
- `git diff --check`

## 风险
- 这轮只收审核动作回流，不扩审核状态、权限码、API 契约。
- 驳回原因依赖现有接口接受 `rejectReason` 字段。
