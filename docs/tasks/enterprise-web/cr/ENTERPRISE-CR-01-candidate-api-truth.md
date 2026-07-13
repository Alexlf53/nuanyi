# ENTERPRISE-CR-01 Candidate API Truth

## 目标

候选人管理页在正常运行时必须以 API 返回为唯一数据来源。API 不可用、请求失败或响应异常时，页面展示明确的错误或空状态，不得静默改用 mock 数据伪造真实读回。

## 只读范围

1. `apps/enterprise-web/src/features/enterprise-pages/candidates/candidate-api-client.ts`
2. `apps/enterprise-web/src/features/enterprise-pages/candidates/candidate-management-adapter.ts`
3. 候选人页面的调用入口、已有候选人测试或验证脚本
4. `docs/tasks/enterprise-web/current-task.json`

不要读取或修改 session、RBAC、账号管理、通用 HTTP client、筛选组件或后续 CR 任务文件。

## 实施范围

1. 正常运行时默认请求候选人 API；删除“请求失败后返回 mock”的路径。
2. mock 只能作为显式开发数据源：必须通过已有或新增的明确开发环境开关启用，生产默认值不得为 mock。
3. API 失败时保留请求错误，使页面走既有错误状态；API 返回空列表时正常展示空状态，不能混入本地候选人。
4. 补最小验证，覆盖：默认 API 路径、API 失败不回退 mock、显式 mock 开关可用（如现有开发验收仍需要）。
5. 不修改候选人 API 契约、列表筛选语义、session/RBAC header 逻辑或其他页面。

## 验收

1. 默认环境下候选人列表只使用 API 响应。
2. API 请求失败时，候选人页面不会显示 mock 记录；错误状态可被调用方消费。
3. 空 API 响应显示空状态，不显示本地候选人。
4. 如保留 mock，只有显式开发开关开启时才可用，且相关入口有最小测试。
5. 目标验证、企业端 typecheck/build、`git diff --check` 通过；handoff、commit 和工作树 clean。

## 产品与边界

- 本项只修数据真源，不补候选人业务能力。
- 不能为了页面可演示而吞掉 API 错误或降级成 mock。
- 后续 session 信任边界、持久化权限、账号 CRUD 分别由 CR-02 至 CR-04 处理。
