# MP Adapter Split Spec

更新日期：2026-07-02

## 1. 背景

当前小程序 `apps/mp/src/adapters/mp-adapter.ts` 是页面层的统一入口，但已经同时承载职位、投递、记录、面试、消息、简历和“我的”页概览。`apps/mp/src/pages/profile/index.vue` 也已经超过 700 行，普通模式和大字模式两套 UI 混在同一页面中。

本规格只收口后续拆分边界，不在本轮改页面视觉、不改业务状态、不接残疾人认证真实 API。

## 2. 拆分目标

后续把 `mp-adapter.ts` 从“所有业务入口”调整为薄 facade 或逐步移除。页面只依赖对应业务 adapter，不直接依赖 API 文件、fixture 文件或 request 工具。

建议目标文件：

| Adapter | 职责 | 不负责 |
| --- | --- | --- |
| `job-adapter.ts` | 职位首页、职位详情、职位列表查询、职位 API 失败 fallback、职位展示过滤 | 投递创建、面试、消息、认证 |
| `application-adapter.ts` | 投递前置 `precheck`、投递创建、投递记录详情入口、创建成功后的本地记录合并 | 平台线索池状态、面试动作、认证上传 |
| `interview-adapter.ts` | 面试列表/详情读取、接受/拒绝动作、动作后刷新记录/详情所需数据 | 消息已读、平台线索处理、状态机新增 |
| `message-adapter.ts` | 消息列表/浮层 view model、面试通知展示 fallback、消息跳转目标 | 真实消息已读、反向驱动投递或面试状态 |
| `profile-adapter.ts` | “我的”页账户概览、常用功能、设置、大字模式入口所需 view model | 简历读写、认证真实 API、业务状态推导 |
| `disability-certification-adapter.ts` | 未来残疾人认证入口、当前认证详情、材料上传/访问、审核结果、驳回原因、重新提交规则的 API/fixture/fallback 边界 | 直接修改 `profile/index.vue`、绕过 shared-kernel/API 契约、展示平台内部审核流 |

## 3. Adapter 层允许与禁止

允许留在 adapter 层：

1. API 调用封装：只在 `miniapp-*-api.ts` 或对应业务 adapter 内拼接路径，页面不得拼 endpoint。
2. DTO 到页面 view model 的 mapper：字段缺失时给安全中文 fallback。
3. fixture/fallback：仅用于预览、API 不可用或登录态未接通时的降级说明，必须集中在 `adapters/fixtures` 或业务 adapter。
4. source guard：守住页面不直连 `uni.request`、不展示平台线索池状态、不出现 `no_show/爽约/已爽约`、不伪造认证/投递/面试成功。
5. 轻量缓存或本地合并：例如投递创建成功后记录页刷新需要的本地合并，但不得替代 API 状态。

禁止进入页面：

1. `uni.request`、`mpRequest`、真实 endpoint 字符串。
2. DTO 字段兼容、状态映射、错误码翻译。
3. 投递、面试、审核、线索状态机。
4. 平台线索池状态：待分配、待跟进、跟进中、已完单。
5. 残疾人认证真实状态、材料 URL、上传成功、审核进度或平台审核内部字段。

## 4. 残疾人认证接入边界

残疾人认证真实接入前，必须先由 API/shared-kernel 明确：

1. 认证状态枚举和展示 meta。
2. 当前认证详情 DTO。
3. 材料上传、访问、脱敏字段。
4. 审核结果、驳回原因、重新提交规则。
5. 权限、日志、错误码和隐私边界。

小程序接入时应新建 `disability-certification-adapter.ts`，由它消费未来 `miniapp-disability-certification-api.ts` 和 mapper。`profile/index.vue` 只能消费 adapter 输出的 view model，不允许直接拼 API、不允许直接读材料 URL、不允许本地发明审核状态。

在真实契约未落地前，“我的”页和投递前置只能展示“残疾人认证待接入/材料与审核状态待平台接口支持”这类 pending 说明。

## 5. Profile 页面拆分边界

`profile/index.vue` 后续拆分顺序建议：

1. 先抽 `profile-adapter.ts`，把 `getProfileOverview` 从 `mp-adapter.ts` 迁出。
2. 再抽展示组件，不改视觉：
   - `ProfileAccountCard.vue`
   - `ProfileResumeCard.vue`
   - `ProfileCertificationEntry.vue`
   - `ProfileActionGrid.vue`
   - `ProfileSettingsList.vue`
   - `ProfileLargeModeView.vue`
3. 普通模式和大字模式共享同一份 `profile-adapter` view model；组件只负责布局和事件转发。
4. 残疾人认证真实接入时，只替换 `ProfileCertificationEntry` 的数据来源和动作入口，不把上传、审核、材料访问逻辑写进页面。

## 6. 迁移顺序

1. 本轮：落规格和 guard，不做大拆分。
2. 下一步：新增业务 adapter facade，先保持导出函数名兼容，页面可逐页迁移。
3. 再下一步：按职位、投递、面试、消息、简历、我的逐步把 `mp-adapter.ts` 内函数搬到对应 adapter。
4. Profile 后续：先拆 adapter，再拆组件；每次只迁一组视图，保留视觉和文案不变。
5. 残疾人认证真实 API 接入：在 shared-kernel/API 契约明确后，新建 `disability-certification-adapter.ts`，同时补 mapper、fixture、source guard 和 handoff。

## 7. 验收标准

后续拆分任务需要满足：

1. 页面不直接 `uni.request`，不拼真实 endpoint。
2. 页面只消费 adapter view model 和 action function。
3. `mp-adapter.ts` 不新增残疾人认证真实 API 逻辑。
4. 残疾人认证 pending 文案仍可通过现有 guard 验证。
5. 小程序 lint/typecheck 通过，涉及运行时代码时重新生成 `apps/mp/dist/build/mp-weixin`。
