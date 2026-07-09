# 2026-07-09 ENTERPRISE-INTERVIEWS-FOLLOWUP-MAINLINE-CLOSEOUT-01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-new-feedback-pass-20260709` 完成“企业端面试管理后续处理主链路”最小可用收口。

本轮主题：查看面试安排 -> 记录面试结果 -> 回列表与详情看到结果回流

本轮实际改动：

1. `/interviews` 为“面试通过 / 暂未通过”接入最小结果录入弹窗，只补一项备注，避免把结果记录继续卡在准备态。
2. 企业端 interview action seam 现在会把 `remark` 带入 `mark_completed / mark_passed / mark_not_passed` 请求体；不扩状态机、不新增 DTO。
3. mock 模式补齐结果回写：记录结果后会同步更新面试状态、最近动态、详情备注和历史时间线，列表与详情能立即看到回流结果。

验证与结果：

1. `pnpm --filter @nuanyi/enterprise-web typecheck`
2. `pnpm --filter @nuanyi/enterprise-web build`
3. `git diff --check`

服务状态：

1. 本轮改了 `/interviews` 运行时代码。
2. 本轮未重启企业端 3002；当前不是马上验收任务。

API 仍缺什么：

1. 当前只复用 shared-kernel 已有 `InterviewActionRequestDto.remark`；没有扩复杂结果表单、评分、通知或日程系统。
2. 若后端真实面试写接口仍未全量可用，企业端继续保留 API/mock 双态；handoff 不把 mock 回流表述成 API 已全部完成。
