# MP-CR-01 Application Record API Truth

## 目标

投递记录、投递详情和面试记录在正常运行时必须以 API 返回为唯一数据来源。API 未启用或请求失败时，不得展示 `records.fixture` 中的投递/面试记录作为当前用户数据。

## 只读范围

1. `apps/mp/src/adapters/application-adapter.ts`
2. `apps/mp/src/adapters/miniapp-application-record-store.ts`
3. `apps/mp/src/pages/records/index.vue`
4. `apps/mp/src/pages/applications/detail.vue`
5. 相关最小验证脚本与当前任务文档

不要读取或修改小程序 session、个人资料、职位、认证、消息、运行态调试面板或后续 CR 任务文件。

## 实施范围

1. 默认运行时只读取投递/面试 API；移除 API 未启用或 API 失败时把 fixture 记录回填到列表、详情或面试分组的路径。
2. API 请求失败时返回明确错误状态或空数据，使现有页面展示错误/空态和重试入口；不得用 fixture、mock 或任意其他用户记录填充。
3. API 真实创建投递成功后，可短暂保留该次创建结果用于当前页面衔接，但刷新、详情和面试状态必须以后端读回为准，不能把本地生成记录当作持久化事实。
4. 补最小验证，覆盖：默认 API 路径、API 失败不出现 fixture 记录、空 API 响应显示空态、创建后真实详情读回。
5. 不改投递前置校验、投递/面试 API DTO、session header、状态机、用户可见文案或页面布局。

## 验收

1. 默认环境的投递和面试记录只来自 API。
2. API 失败或未启用时，列表/详情不显示 fixture 的投递或面试数据，并提供现有错误/重试状态。
3. 空 API 响应正常展示空态。
4. 成功创建投递后的最终详情和状态以 API 读回为准。
5. 目标验证、小程序 typecheck/build、`git diff --check` 通过；handoff、commit 和工作树 clean。

## 产品与边界

- 本项只修投递/面试记录的数据真源，不新增投递或面试能力。
- 不能为了本地预览或网络故障展示 fixture 记录并让用户误以为是自己的历史。
- session、个人资料和运行态调试分别由 CR-02 至 CR-04 处理。
