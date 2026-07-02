# 企业端简历 / 面试 Adapter 拆分规格

更新日期：2026-07-02

任务编号：`ENTERPRISE-RESUME-ADAPTER-CR-FIX-01`

负责人：小蒋（企业端）

## 1. 背景

当前企业端两个核心 adapter 已超 1000 行：

1. `apps/enterprise-web/src/features/enterprise-pages/applications/delivery-management-adapter.ts`
2. `apps/enterprise-web/src/features/enterprise-pages/interviews/interview-management-adapter.ts`

短期内不做大拆分，避免和正在推进的业务联调主线互相打架；但若继续把 mock、contract、mapper、API client、actions、policy、read fallback 都堆在单文件里，后续 CR 和回归成本会继续上升。

本规格只定义后续拆分目标边界与迁移顺序，不在本刀直接重构。

## 2. 拆分目标

后续拆分要达到的效果：

1. 页面仍只依赖一个 facade 入口，不让 TSX 直接感知底层文件分裂。
2. mock、contract、mapper、API client、actions、policy 各自独立，减少跨模块相互污染。
3. legacy 兼容状态仅保留在 mapper / guard，不再混入当前 mock 当前态。
4. source guard / typecheck 能按模块职责精确卡口，而不是继续依赖超大单文件全文搜索。

## 3. 建议目录边界

### 3.1 简历 / 收到的简历 adapter

建议目标目录：

1. `apps/enterprise-web/src/features/enterprise-pages/applications/`

建议拆分文件：

1. `delivery-contract.ts`
   - 职责：
     - `DeliveryRecord`、`DeliveryListQuery`、`DeliveryListResult`
     - `DeliveryActionType`、`DeliveryActionFeedback`
     - 仅保留企业端本地 view model / facade contract
   - 禁止项：
     - 不写 fetch
     - 不写 mock 数据
     - 不写状态迁移动作逻辑
2. `delivery-mock.ts`
   - 职责：
     - `mockDeliveryRecords`
     - mock 查询 / detail fallback 所需只读数据
   - 禁止项：
     - 不出现 `ApplicationStatus.ContinueProcessing` 作为当前 mock row 状态
     - 不承载 legacy mapper 兼容逻辑
3. `delivery-api-client.ts`
   - 职责：
     - `requestEnterpriseDeliveryApi`
     - API URL 拼接、session header、错误消息归一化
   - 禁止项：
     - 不直接暴露给 TSX
     - 不夹带业务映射
4. `delivery-mapper.ts`
   - 职责：
     - DTO -> `DeliveryRecord`
     - 历史兼容状态归一化
     - 教育/工作年限旧值归一化
   - 禁止项：
     - 不写真实请求
     - 不写页面 toast 文案
5. `delivery-actions.ts`
   - 职责：
     - `buildDeliveryActionRequest`
     - `prepareEnterpriseDeliveryAction`
     - action 开关、成功/失败消息
   - 禁止项：
     - 不写列表 mock
     - 不写筛选 option 常量
6. `delivery-policy.ts`
   - 职责：
     - 状态展示 meta
     - `getVisibleDeliveryStatuses`
     - `getDeliveryActionAvailability`
     - 字段 label / option 常量
   - 禁止项：
     - 不写 fetch
     - 不写 DTO mapper
7. `delivery-management-adapter.ts`
   - 职责：
     - 作为 facade 重新导出页面所需 API
   - 禁止项：
     - 不再继续堆叠大块实现细节

### 3.2 面试 adapter

建议目标目录：

1. `apps/enterprise-web/src/features/enterprise-pages/interviews/`

建议拆分文件：

1. `interview-contract.ts`
   - `InterviewRecord`、`InterviewDetail`、`InterviewListQuery`
   - `InterviewActionDescriptor`、`InterviewActionFeedback`
2. `interview-mock.ts`
   - mock interview detail / list / timeline seed
3. `interview-api-client.ts`
   - read / action 请求封装
   - 安全错误映射
4. `interview-mapper.ts`
   - API DTO -> view model
   - read fallback 字段兜底
5. `interview-actions.ts`
   - request body/path 构造
   - action 执行
   - reinvite 最小兼容边界
6. `interview-policy.ts`
   - 九态展示 meta
   - action descriptor
   - gap policy / reinvite policy
7. `interview-management-adapter.ts`
   - facade re-export

## 4. 文件职责总原则

所有拆分文件共同遵守：

1. TSX 页面不得直接 `fetch`。
2. TSX 页面不得直接拼真实 endpoint。
3. 当前业务 mock 不得承载 legacy 状态兼容逻辑。
4. 历史状态兼容只能进入 mapper / guard。
5. policy 层只负责“可见规则/展示规则”，不负责真实请求。
6. API client 层只负责 transport / error normalize，不负责业务状态判断。

## 5. 禁止项

后续拆分时明确禁止：

1. 把 `continue_processing` 继续留在当前 mock row 或当前筛选主状态里。
2. 在新拆分文件里重复维护同一套状态 label / option 常量。
3. 在页面里绕过 facade 直接依赖 `api-client`、`mock` 或 `mapper`。
4. 借拆分顺手改 API/shared-kernel 契约。
5. 在一次拆分里同时改页面行为、adapter 结构和接口契约。

## 6. 迁移顺序

建议按最小风险顺序推进：

1. 第一步：抽 `contract` + `policy`
   - 先把纯类型、纯展示常量从大文件抽走
2. 第二步：抽 `mock`
   - 让当前 mock 数据独立成文件
3. 第三步：抽 `api-client`
   - 收拢 transport、baseURL、header、错误消息
4. 第四步：抽 `mapper`
   - 收拢 DTO 归一化与 legacy 映射
5. 第五步：抽 `actions`
   - 收拢 request path/body 和 action execute
6. 第六步：保留薄 facade
   - 页面仍只改 import，不改行为

## 7. 本刀不做的事

1. 不改 API。
2. 不改 shared-kernel。
3. 不做大规模 adapter 文件拆分。
4. 不调整页面行为。
5. 不新增或删除状态枚举。

## 8. 交付结论

本规格的作用是给后续 CR 修复和组件化/adapter 清理提供明确边界：

1. 当前 mock 当前态先收口，避免 `ContinueProcessing` 回流。
2. 后续大文件拆分有明确职责线，不再边拆边猜。
3. legacy 状态兼容继续保留，但只允许存在于 mapper / guard。
