# 企业端当前上下文快照

更新日期：2026-07-03

用途：小蒋/企业端会话恢复时优先读本文件。完整 `task-handoff.md` 只用于追溯历史任务流水。

## 1. 当前状态

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小蒋 |
| 线程 ID | `019f1cf0-64f2-7372-bbf9-1fa55134a429` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/dcf0/MVP` |
| 当前主线 | 企业端 breadcrumb / 搜索区 / 发布认证链路收口 |
| 待集成提交 | `ENTERPRISE-BREADCRUMB-SEARCH-GLOBAL-CLOSEOUT-01` 与本轮补漏守卫提交待老梁按顺序合入 |
| 服务门禁补充 | 运行时代码变更必须重启当前 worktree enterprise-web 并记录 HTTP 200 |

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

1. 企业端 breadcrumb / 搜索区 / 发布认证链路收口仍暂停 RBAC 前置，不新增权限码、不做按钮权限主功能。
2. 当前连续基线将核心业务页 breadcrumb 来源统一到导航配置：`企业资料 / 企业认证`、`职位管理 / 职位列表 / 发布职位|编辑职位`、`职位管理 / 收到的简历`、`面试管理 / 面试邀请`、`账号与管理 / 账号列表|角色列表`，父级均可点击到默认子页。
3. 简历详情和面试详情当前是 `/applications`、`/interviews` 页面内 Drawer，不新增独立详情路由或详情 breadcrumb；guard 已锁住详情 Drawer 不散写 breadcrumb/pageTitle。
4. 企业端真实简历/面试动作写接口仍待 API/shared-kernel 正式契约；动作未启用不得 mock 成功。
5. RBAC-P0 开始后，企业端账号/角色、菜单、按钮权限继续统一收敛到 shared-kernel 权限码和后端 session；页面不得补临时角色 if/else。
6. 搜索区复查结论：职位列表、收到的简历、面试邀请继续复用 `EnterpriseSearchCard` 与 `.enterprise-filter-grid`，桌面 3 列、中屏 2 列、小屏 1 列；条件不足 3 个也必须保持统一栅格和 actions 槽；状态彩点和危险操作按钮 guard 未回退。
7. 发布职位认证链路复查结论：入口、直达页面、保存草稿、提交审核继续使用 `resolveEnterpriseJobCertificationGate`；未认证统一提示 `请先完成企业认证`，不得用默认 dev session 认证态放行。

## 7. 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/enterprise-web/current-snapshot.md`
4. `docs/lead/web-admin-ui-quality-gate.md`
5. 如要追溯历史，再读 `docs/tasks/enterprise-web/task-handoff.md`
