# 平台端当前上下文快照

更新日期：2026-07-06

用途：小毛/平台端会话恢复时优先读本文件。完整 `task-handoff.md` 只用于追溯历史任务流水。

## 1. 当前状态

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小毛 |
| 线程 ID | `019f1ce4-b308-79d0-93c1-93fc57844c6b` |
| 长期 cwd | `/Users/hada6/.codex/worktrees/d9da/MVP` |
| 当前主线 | RBAC runtime gap 安全文案与 diagnostics guard |
| 当前任务 | `ADMIN-RBAC-RUNTIME-GAP-COPY-GUARD-01` |
| 已接 readiness | 审核中心、线索池、settings/logs/configs 页面禁止展示 runtime gap/diagnostics 工程词或直接消费诊断字段 |
| 待回收 | 正式 RBAC/data scope 仍等待 API/session 返回稳定业务字段；平台端只能在 adapter/view model 层接，不在页面散写 |

## 2. 硬规则

1. 只在平台端长期 cwd 内切新分支，不写旧平台端 cwd。
2. 页面只调用 adapter，不在 TSX 里直接 `fetch` API。
3. 涉及状态、DTO、权限、日志、流程、字段字典，先走公共底座。
4. 完成前必须更新 `docs/tasks/admin-web/task-handoff.md`。
5. 改运行时代码、路由、样式、adapter、构建配置或代理配置后，完成前必须重启或明确确认 admin-web 服务已重启到当前 worktree，并记录地址、HTTP 200、依赖 API 状态。只写 `curl 200` 不等于已重启。

## 3. 当前业务口径

1. 投递线索池主状态：待分配、待跟进、跟进中、已完单。
2. 待分配支持查看/分配；待跟进支持再次分配/跟进/查看；跟进中支持继续跟进/完单/查看；已完单只查看。
3. `已投递/企业已查看超过 2 天` 是简历匹配状态 SLA 展示规则，只标红持续时间，不改变线索主状态。
4. MVP 不自动判断联系成功/失败；平台运营/客服通过跟进记录表达。
5. 完单原因不拆成状态，后续再展示为“已完单-xxx”。

## 4. 组件统一口径

1. 时间筛选：RangePicker 统一中文占位 `开始时间/结束时间`，单 DatePicker 统一 `请选择时间`。
2. Tabs：选中态统一加粗、颜色、下划线和间距；能展示数量的业务 Tab 按“名称 + 数量”展示，数量必须来自可靠统计或 adapter 映射。
3. 表格字段多时内容区横向滚动，不撑破整页布局。
4. 搜索输入不即时过滤，回车、查询、重置或 Tab 切换才刷新。

## 5. 当前风险 / 待办

1. 页面 TSX 禁止出现 `权限未配置`、`diagnostics`、`runtimeEnforced`、`productionReady`、`gapMatrix` 等工程词。
2. 页面 TSX 禁止直接消费 `diagnostics.runtimeEnforcedCounts/gapMatrix/productionReady/permissions/roles/dataScope/internalRoleMap`。
3. Settings 角色/日志/配置页可保留业务文案和 mock 骨架，但不能把 diagnostics 当按钮可用性来源。
4. 审核中心和线索池继续走 facade/policy/helper；权限枚举只允许 facade/policy/guard 层出现。
5. 正式接 RBAC/data scope 前仍需 API/session 提供稳定业务字段、结构化权限结果和安全中文错误文案。

## 6. 恢复阅读顺序

1. `AGENTS.md`
2. `docs/lead/handoff-protocol.md`
3. `docs/tasks/admin-web/current-snapshot.md`
4. `docs/lead/web-admin-ui-quality-gate.md`
5. 如要追溯历史，再读 `docs/tasks/admin-web/task-handoff.md`
