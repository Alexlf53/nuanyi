# 2026-07-09 ENTERPRISE-INTERVIEW-MAINLINE-CLOSEOUT-01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-new-feedback-pass-20260709` 完成“申请邀请面试 + 面试管理 + 结果处理”主链路首轮收口。

本轮主题：把企业端邀约表单补到当前 API 能力上限，并放开企业取消面试动作

本轮改动：

1. `/applications` 邀约面试表单新增：
   - 联系人 `contactName`
   - 联系电话 `contactMobile`
2. 邀约请求现在会把 `contactName/contactMobile` 传给现有 applications action helper；mock 回流也会把联系人信息带进 `/interviews` 详情。
3. `/interviews` 展示层补上企业取消面试动作：
   - `待确认`
   - `待面试`
   这两组现在都允许企业取消，状态仍复用现有 shared/api 契约。
4. `interviews-management-board.typecheck.ts` 补最小证明，锁住“待确认/待面试可取消”。

验证：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`
2. `pnpm --filter @nuanyi/enterprise-web build`
3. `git diff --check`

仍依赖 API 的点：

1. shared/API 邀约 DTO 当前虽然支持 `contactName`，但联系电话字段走的是 `contactMobile`，企业端这轮按现有契约透传；若后续 API 改成统一 `contactPhone`，需跟 shared/API 一起收口。
2. 取消、通过、未通过动作的真实成功与状态回流仍依赖现有 interviews action/read API；本轮不扩改期、超时任务、短信或日历。
