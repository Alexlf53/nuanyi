# 2026-07-09 ENTERPRISE-INTERVIEW-REAL-READBACK-CLOSEOUT-01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-new-feedback-pass-20260709` 完成“企业端面试真实读回验收收口”。

本轮主题：确认 `/applications -> /interviews` 主链路优先走真实 API，保留必要 fallback 边界

真实 API 读写点：

1. `/applications` 发起邀约在 API 模式下走 `prepareEnterpriseDeliveryAction(...) -> POST /enterprise/applications/:deliveryId/actions/invite-interview`。
2. `/interviews` 列表在 API 模式下走 `listInterviewRecordsFromApi(...) -> GET /enterprise/interviews`。
3. `/interviews` 详情在 API 模式下走 `getInterviewDetailFromApi(...) -> GET /enterprise/interviews/:interviewId`。
4. `/interviews` 记录结果主路径在 API 模式下走 `mark-passed / mark-not-passed`，成功后继续刷新列表与详情。

fallback 保留点：

1. applications invite：仅当 `NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE !== 'api'` 或动作开关未开时，才保留 mock / 准备态。
2. interviews read：仅当 `NEXT_PUBLIC_ENTERPRISE_INTERVIEW_API_SOURCE === 'mock'` 时，才读取 mock 列表与详情。
3. interviews result：仅当 interview 读源不是 API 或动作开关未开时，才保留 mock / 准备态；失败只提示中文，不伪成功。

结论：

1. 企业端当前主链路已经优先按真实 API 读写组织，mock 只作为显式 source/env fallback，不再冒充真实主路径。
2. 当前仍不能宣称“真实 API 全链路完全闭环”，因为 invite 写后面试列表/详情是否稳定读回同一条记录，仍依赖 API 持续保证读写一致。
