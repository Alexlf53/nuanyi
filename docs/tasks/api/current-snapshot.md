# API 当前上下文快照

更新日期：2026-07-01

用途：小习/API 会话恢复时优先读本文件。完整 `task-handoff.md` 只用于追溯历史任务流水。

## 1. 当前状态

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小习 |
| 线程 ID | `019f1cdc-afe1-72b3-b0d1-0bbfebb03cac` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/8cb4/MVP` |
| 当前有效提交 | `fdd568c docs(api): define resume field dictionary sync rule` 已合入本地 `main` |
| 当前主线 | 简历、投递、线索池 API 契约底座 |

## 2. 硬规则

1. 只在 API 长期 cwd 内切新分支，不写旧 API cwd。
2. 涉及共享状态、DTO、权限、日志、流程、字段字典，先走公共底座。
3. 完成前必须更新 `docs/tasks/api/task-handoff.md`。
4. 改 API 运行时代码、DTO、mapper、controller、domain、环境变量或配置后，集成/验收前必须重启 API 并验证 `/api/v1/health` 或目标接口。
5. 不改企业端、平台端、小程序页面代码，除非老梁明确派工。

## 3. 当前字段字典口径

1. 简历最高学历源头：
   `初中及以下`、`中专/中技`、`高中`、`大专`、`本科`、`硕士`、`博士`。
2. 简历工作年限源头：
   `应届生`、`1年以内`、`1-3年`、`3-5年`、`5-10年`、`10年以上`。
3. shared-kernel 导出：
   `resumeEducationOptions`、`ResumeEducation`、`resumeWorkYearsOptions`、`ResumeWorkYears`、`resumeFieldLabels`。
4. `全部` 只能是空 query/清空选择/UI 占位；`不限` 不属于求职者简历学历或工作年限枚举。
5. 字段字典同步协议：`docs/lead/field-dictionary-sync-protocol.md`。

## 4. 投递线索池口径

1. 新投递/后续企业邀约线索初始状态：`pending_assignment` 待分配。
2. 主状态固定为：`pending_assignment`、`pending_follow`、`following`、`completed`。
3. 分配/再次分配进入 `pending_follow`；跟进进入 `following`；多次跟进状态不变；完单进入 `completed` 并记录 `completionReason`。
4. SLA 超时只用于展示：`applicationStatus in submitted/viewed && statusDurationDays > 2` 时前端标红，不写回状态。
5. 完单原因独立存储，后续再做“已完单-xxx”展示拼接。

## 5. 当前风险 / 待办

1. API 仍大量使用 in-memory/dev repository；Prisma 持久化、事务、状态历史、日志和权限仍需后续任务。
2. session/RBAC 仍有临时 header 形态，生产前要接真实 session store 和权限。
3. 简历保存和筛选 query 还缺结构化枚举 4xx 校验，可后续做 `API-ENUM-VALIDATION-01`。
4. 企业端动作 `availableActions` 和合适/不合适/邀约真实写接口尚未正式收口到 shared-kernel/API。

## 6. 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/api/current-snapshot.md`
4. 如要追溯历史，再读 `docs/tasks/api/task-handoff.md`
