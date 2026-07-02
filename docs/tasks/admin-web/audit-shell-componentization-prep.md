# 平台端审核壳组件化准备

日期：2026-07-02

任务编号：`ADMIN-AUDIT-SHELL-COMPONENTIZATION-PREP-01`

状态：Prep for incremental extraction

## 范围

本文只沉淀平台端审核/认证页面的壳复用边界和候选组件配置，不接真实残疾人认证 API，不新增或修改审核状态、权限码、DTO、日志契约或材料访问契约。

当前对照页面：

1. `/audit/company-onboarding`：企业入驻审核，已有真实/adapter 审核动作、批量通过、驳回表单和审核日志。
2. `/audit/disability-certifications`：残疾人认证审核页面壳，当前为 `mock_shell` + pending contract，仅验证页面结构复用，不代表真实审核数据。

## 可复用边界

| 边界 | 当前复用入口 | 可复用规则 | 验收标准 |
| --- | --- | --- | --- |
| 状态展示 | `AdminStatusBadge` | 状态 Badge 外观、dot/tag 变体可复用；文案/颜色 meta 优先来自 shared-kernel 或 adapter 已映射 meta。 | 页面不得手写状态圆点或局部颜色表。 |
| 详情字段展示 | `ReviewDetailSections`、`ReviewDetailText`、`ReviewDetailLinkStack` | 标题、字段、空值、长文本、材料字段布局可复用；字段配置由页面或 adapter 传入。 | 页面不得手写 `admin-detail-field-grid` 结构。 |
| 日志 Drawer | `ReviewLogDrawer` | Drawer 标题、loading、错误空态、profile 区、日志列表、分页可复用。 | 企业入驻/职位/残疾人认证日志入口继续消费共享 Drawer。 |
| 时间筛选 | `AdminTimeRangeFilter` | 时间范围占位、宽度、样式统一。 | 不出现英文 placeholder 或页面局部 RangePicker 硬编码。 |
| Tabs | `AdminStatusTabs` / `buildAdminTabItems` | 选中态、数量展示样式统一；数量必须来自可靠统计或 adapter 映射。 | 审核类页面不各自拼不一致 Tab 文案/样式。 |
| 错误态/空态 | 端内安全错误 helper + AntD `Empty` | 短中文错误、空日志、空详情、待 API 接入提示可复用；不透出 URL/header/token/后端原始错误。 | 失败 toast 和空态文案不泄露内部实现。 |

## 不可复用或暂缓复用边界

| 边界 | 原因 | 当前处理 |
| --- | --- | --- |
| 审核类型 | 残疾人认证真实审核类型是否走通用审核任务仍待 API/shared-kernel 决定。 | 平台端只保留 pending contract，不写真实 endpoint。 |
| 审核状态/DTO | 企业入驻已有状态和 view model；残疾人认证真实状态、DTO、材料字段未落契约。 | 不新增状态，不把 mock 状态当稳定契约。 |
| 权限/RBAC | 菜单、详情、日志、审核动作权限码未定。 | 不在页面写临时权限码或 `canApprove/canReject`。 |
| 审核动作区 | 企业入驻有真实通过/驳回/批量通过；残疾人认证动作必须保持禁用。 | 可复用按钮布局或禁用态，但不抽真实 action contract。 |
| 材料访问 | 私有材料 URL、下载 token、文件 id、脱敏规则需 API 契约。 | 残疾人认证只显示待 API 接入占位，不展示 mock 链接。 |
| 日志契约 | 日志 DTO、分页来源和权限未定。 | 可复用 Drawer 外观，真实日志数据等 API/shared-kernel。 |

## 推荐后续拆分

1. `ADMIN-AUDIT-SHELL-LIST-LAYOUT-01`
   - 抽审核列表页公共布局：`Card`、toolbar、Tab、筛选区、表格空态。
   - 只接企业入驻与残疾人认证壳，不改业务状态或 action。
2. `ADMIN-AUDIT-SHELL-DETAIL-DRAWER-01`
   - 抽审核详情 Drawer 容器：标题、状态 extra、loading/empty、底部操作区插槽。
   - 字段仍由页面侧 `ReviewDetailSection[]` 配置。
3. `ADMIN-AUDIT-SHELL-PENDING-CONTRACT-GUARD-01`
   - 将 pending API/RBAC/material/log contract guard 固化为共享守卫，避免认证页面误接假接口。
4. `FOUNDATION-DISABILITY-CERT-AUDIT-CONTRACT-01`
   - API/shared-kernel 收口残疾人认证审核类型、状态、DTO、RBAC、日志、材料访问和错误语义。
5. `ADMIN-DISABILITY-CERT-AUDIT-API-INTEGRATION-01`
   - 在契约落地后替换平台端 adapter，接真实 list/detail/logs/review API。

## 本轮守卫

本轮新增平台端源守卫：

1. `apps/admin-web/src/features/platform-pages/shared/audit-shell-componentization-boundary.ts`
   - 记录审核壳候选页面、可复用边界和不可复用规则。
2. `apps/admin-web/src/features/platform-pages/shared/audit-shell-componentization-boundary.typecheck.ts`
   - 守卫企业入驻审核继续消费 shared tab/status/log 入口。
   - 守卫残疾人认证继续消费 `ReviewDetailSections`、`ReviewDetailText`、`ReviewLogDrawer`、`AdminStatusBadge`。
   - 守卫残疾人认证仍是 `mock_shell` / pending contract，不出现真实 endpoint、权限码、材料 URL 或 fake success。

## 风险

1. 直接抽通用页面壳仍需谨慎：企业入驻有真实 action 和批量操作，残疾人认证仍是 pending shell，过早抽 action 可能制造假契约。
2. 当前准备只约束平台端；企业端同类审核/认证壳后续需要单独任务同步规则。
3. 真实残疾人认证接入必须等待 API/shared-kernel 契约，不应继续在平台端 mock 壳里扩大业务逻辑。
