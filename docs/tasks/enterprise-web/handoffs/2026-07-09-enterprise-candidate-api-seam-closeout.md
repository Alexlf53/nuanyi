# 2026-07-09 ENTERPRISE-CANDIDATE-API-SEAM-CLOSEOUT-01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-new-feedback-pass-20260709` 完成“企业端人才搜索真实 API adapter 预接入”。

本轮主题：把 `/candidates` 从 mock-only 收成 API-first seam

API seam / mapper：

1. 新增 `candidate-api-client.ts`，集中定义：
   - `GET /enterprise/candidates`
   - `GET /enterprise/candidates/:candidateId`
2. 新增 `candidate-mapper.ts`，把 API list/detail DTO 统一映射为页面继续消费的 `CandidateRecord`。
3. `CandidatesManagementBoard` 仍只消费 `CandidateRecord`，页面不直接拼 API DTO。
4. CR 修复：mapper 已按 API 实际字段改读 `candidateName / maskedMobile / certificationStatus`，并把 `disabilityInfo` object、`educationSummary/workSummary` string[] 转成页面 string。

fallback 保留点：

1. 当 `NEXT_PUBLIC_ENTERPRISE_CANDIDATE_API_SOURCE !== 'api'` 时，继续读取 mock seam。
2. 当 API 请求失败时，当前仍保留 mock fallback，页面只提示中文错误，不伪造真实 API 成功。
3. mock/fallback 场景下不提供假附件 URL，下载按钮保持禁用。

仍依赖 API 的点：

1. 稳定的人才搜索列表/详情字段与真实附件下载地址。
2. 查看次数 / VIP / 收费能力仍未接入。
