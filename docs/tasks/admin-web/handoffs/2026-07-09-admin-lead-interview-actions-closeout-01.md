# 2026-07-09 admin-lead-interview-actions-closeout-01

## 主题
平台面试记录池动作与失败态收口。

## 本轮改动
- 跟进备注、标记通过、标记未通过继续走现有真实 admin interview API seam。
- 跟进/结果动作失败时直接展示接口返回错误文案，不再统一吞成泛化提示。
- 在列表和详情里把“平台直改为已拒绝 / 已取消 / 已超时”明确做成 disabled 准备态，等待 API admin set-status endpoint。
- 结果弹窗里补了不支持项提示，避免误以为平台已能直接改异常状态。

## 关键文件
- `apps/admin-web/src/features/platform-pages/interviews/interview-admin-policy.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interview-module-api.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interviews-page.tsx`

## API 仍缺
- 平台直改为已拒绝、已取消、已超时仍缺 admin set-status endpoint。
- 其余主链路动作仍是：follow-records / mark-passed / mark-not-passed。
