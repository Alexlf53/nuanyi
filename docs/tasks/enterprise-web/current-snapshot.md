# 企业端当前上下文快照

更新日期：2026-07-06

用途：小蒋/企业端会话恢复时优先读本文件。完整 `task-handoff.md` 只用于追溯历史任务流水。

## 1. 当前状态

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小蒋 |
| 线程 ID | `019f1cf0-64f2-7372-bbf9-1fa55134a429` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/dcf0/MVP` |
| 当前主线 | 企业端 UOW action refresh readiness guard |
| 待集成提交 | `ENTERPRISE-UOW-ACTION-REFRESH-READINESS-01` 当前分支提交待老梁合入 |
| 服务门禁补充 | 本轮只改 source guard/docs，不改 runtime；无需重启当前 worktree 服务 |

## 2. 硬规则

1. 只在企业端长期 cwd 内切新分支，不写旧企业端 cwd。
2. 页面只调用 adapter，不在 TSX 里直接 `fetch` API。
3. 涉及状态、DTO、权限、日志、流程、字段字典，先走公共底座。
4. 完成前必须更新 `docs/tasks/enterprise-web/task-handoff.md`。
5. 改运行时代码、路由、样式、adapter、构建配置或代理配置后，完成前必须重启或明确确认 enterprise-web 服务已重启到当前 worktree，并记录地址、HTTP 200、依赖 API 状态。只写 `curl 200` 不等于已重启。

## 3. 当前简历/投递口径

1. 企业端 `/applications` 目前是页面/adapter/action seam 切片，不得表述为“投递模块已完整收口”或“生产闭环”。
2. 企业端 `/interviews` 目前是页面/adapter/action seam 切片，不得表述为“面试模块已完整收口”或“生产闭环”。
3. 企业端“收到的简历”只展示企业可见简历匹配状态：
   `submitted`、`viewed`、`suitable_pending_invite`、`not_suitable`、`cancelled`、`interview_invited`。
4. 平台线索池状态 `待分配/待跟进/跟进中/已完单` 不进入企业端状态机或用户可见说明。
5. 邀约之后的待确认、已接受、已拒绝、已取消、已超时、待面试、已完成、面试通过、暂未通过属于面试状态，不混进 `applications.status`。
6. 合适/不合适/邀约、再次邀约、取消、转待面试、完成、通过/暂未通过只有在 action helper 消费真实 API result 并返回 `actionExecuted: true` 时才能展示成功提示；准备态、未启用、disabledReason、pending 只能提示，不得伪成功。

## 4. 字段字典口径

1. 求职者字段中文名统一为“最高学历 / 工作年限”。
2. 简历最高学历枚举：`初中及以下`、`中专/中技`、`高中`、`大专`、`本科`、`硕士`、`博士`。
3. 求职者筛选不把 `不限` 混进选项，使用 `allowClear + placeholder + query 空值` 表达全部。
4. 旧值兼容只能在 adapter 内归一化，不允许页面自己猜。
5. 职位“学历要求/经验要求”和简历“最高学历/工作年限”不是同一枚举上下文。

## 5. 组件统一口径

1. 时间筛选：企业端当前暂无落地 DatePicker/RangePicker 页面，但已立统一入口和守卫；后续新增必须使用统一组件/配置。
2. Tabs：职位管理页已接 `EnterpriseCountTabs`，选中态加粗、颜色、下划线、间距和数量徽标统一。
3. 当前企业端除职位管理页外暂无业务 Tabs，不允许为了显示数量硬造假 Tab 或假统计。

## 6. 当前风险 / 待办

1. `/applications` 写动作消费位：`mark_suitable`、`mark_not_suitable`、`invite_interview` 已有 action helper 与真实 API result seam；非 API 模式、动作开关未启用或 `disabledReason` 均保持 `actionExecuted: false`。
2. `/applications` 刷新策略：只有 `actionExecuted: true` 才 success toast 并刷新列表；详情打开时用 action result detail 或重新读取详情，刷新失败必须展示安全中文错误。
3. `/interviews` 写动作消费位：`cancel_invitation`、`mark_pending_interview`、`mark_completed`、`mark_passed`、`mark_not_passed`、`reinvite` 已有 action helper 与真实 API result seam；非 API 模式、动作开关未启用或 `disabledReason` 均保持 `actionExecuted: false`。
4. `/interviews` 刷新策略：只有真实成功后才 success toast 并刷新列表/当前详情；详情刷新失败必须展示安全中文错误，不允许写成功后页面旧数据装作完成。
5. 页面权限与错误边界：业务页面不得散写 `session.permissions`、`permissions.includes`、`EnterprisePermissionCode.*`、`scopedRead/reviewerDataScope/diagnostics/gapMatrix/runtimeEnforced/dataScope/statusCode/401/403`。
6. 后续仍等待 API UOW、真实 session/RBAC 和稳定 action result；字段稳定后只替换 adapter/facade/action helper 输入，页面不得直接判断 `statusCode/401/403/session.permissions` 或驱动平台线索池状态。
7. 服务判断：本轮只改 source guard/docs，不改 runtime、路由、状态机、payload、adapter 请求或构建配置；无需重启当前 worktree 服务。

## 7. 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/enterprise-web/current-snapshot.md`
4. `docs/lead/web-admin-ui-quality-gate.md`
5. 如要追溯历史，再读 `docs/tasks/enterprise-web/task-handoff.md`
