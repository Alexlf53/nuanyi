# 企业端当前上下文快照

更新日期：2026-07-06

用途：小蒋/企业端会话恢复时优先读本文件。完整 `task-handoff.md` 只用于追溯历史任务流水。

## 1. 当前状态

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小蒋 |
| 线程 ID | `019f1cf0-64f2-7372-bbf9-1fa55134a429` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/dcf0/MVP` |
| 当前主线 | 企业端 no-permission / 路由守卫 readiness source guard |
| 待集成提交 | `ENTERPRISE-RBAC-NO-PERMISSION-ROUTE-GUARD-01` 当前分支提交待老梁合入 |
| 服务门禁补充 | 运行时代码变更需重启或记录服务阻断原因；本轮 3102 旧 PID 未停止，3314 替代端口被现有 dev server 拒绝 |

## 2. 硬规则

1. 只在企业端长期 cwd 内切新分支，不写旧企业端 cwd。
2. 页面只调用 adapter，不在 TSX 里直接 `fetch` API。
3. 涉及状态、DTO、权限、日志、流程、字段字典，先走公共底座。
4. 完成前必须更新 `docs/tasks/enterprise-web/task-handoff.md`。
5. 改运行时代码、路由、样式、adapter、构建配置或代理配置后，完成前必须重启或明确确认 enterprise-web 服务已重启到当前 worktree，并记录地址、HTTP 200、依赖 API 状态。只写 `curl 200` 不等于已重启。

## 3. 当前简历/投递口径

1. 企业端“收到的简历”只展示企业可见简历匹配状态：
   `submitted`、`viewed`、`suitable_pending_invite`、`not_suitable`、`cancelled`、`interview_invited`。
2. 平台线索池状态 `待分配/待跟进/跟进中/已完单` 不进入企业端状态机。
3. 邀约之后的待确认、已接受、已拒绝、已取消、已超时、待面试、已完成、面试通过、暂未通过属于面试状态，不混进 `applications.status`。
4. 企业端动作合适/不合适/邀约当前仍是准备态，不能 mock 假成功；真实写接口和 `availableActions` 后续由 API/shared-kernel 收口。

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

1. no-permission / 路由守卫 readiness：`/no-permission` 保持产品化安全中文，`ProtectedEnterprisePage` 继续统一承接路由无权限态；settings/jobs/applications/interviews 页面不散写 role/session/permissionCode/raw error。
2. shell/导航边界：导航/路由允许通过 shared-kernel permission helper 消费公共权限配置；`EnterpriseShell` 复用 `canManageEnterpriseRbac(session)`，不直接 `session.permissions.includes(...)`。
3. 动作消费落点：职位、简历、面试、settings 账号/角色动作继续落到企业端 `resolveEnterprise*ActionPermission` no-op facade；当前不接真实 session permissions，不改变 UI/业务行为。
4. 用户可见文案继续禁止工程词：`RBAC`、`session`、`permissionCode`、`backend`、`raw error`、`权限码` 等不得出现在 jobs/applications/interviews/settings/company/no-permission 页面运行态文案；账号/角色设置中的正常业务“权限”字样允许。
5. 正式 RBAC-P0 缺口控制为 4 条：`permissions` 权限码集合、`dataScope` 数据范围、动作级 `availableActions/disabledReason`、认证/公司上下文可信来源；真实简历/面试动作写接口仍待 API/shared-kernel 正式契约。
6. 服务状态：3102 当前由旧 PID `11024` 占用且本轮不再尝试停止；替代端口 3314/3315 默认启动被 `listen EPERM` 拦截，3314 本机绑定启动被 Next 判定同 worktree 已有 dev server 后退出，故本轮以 typecheck/lint/build/diff check 作为完成验证。

## 7. 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/enterprise-web/current-snapshot.md`
4. `docs/lead/web-admin-ui-quality-gate.md`
5. 如要追溯历史，再读 `docs/tasks/enterprise-web/task-handoff.md`
