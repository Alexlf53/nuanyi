# ADMIN-CR-01 Official Leads API Truth

## 目标

企业入驻线索和残障注册线索在正常运行时必须以 API 返回为唯一数据来源。请求失败时页面展示错误状态，分配、跟进、完单不得调用本地 mock 并伪造成功。

## 只读范围

1. `apps/admin-web/src/features/platform-pages/official-leads/official-leads-api.ts`
2. `apps/admin-web/src/features/platform-pages/official-leads/official-leads-api-client.ts`
3. `apps/admin-web/src/features/platform-pages/official-leads/official-leads-page.tsx`
4. `apps/admin-web/src/features/platform-pages/official-leads/official-leads-action-dialogs.tsx`
5. 相关 mock、最小测试或验收脚本

不要读取或修改平台 session、RBAC、材料代理、系统配置、公共 HTTP client 或后续 CR 任务文件。

## 实施范围

1. 删除 API 错误后自动调用 `officialCompanyLeadMockApi`、`officialDisabilityLeadMockApi` 的运行时路径。
2. 正常环境的列表、详情、分配、跟进、完单全部只调用真实 API；失败必须向页面抛出错误。
3. 如仍需开发 mock，只允许通过明确的开发数据源开关启用；生产默认值不得为 mock，写操作不得在 API 失败后改写本地 mock。
4. 补最小验证，覆盖默认 API 路径、读取失败不回退、任一写操作失败不显示成功以及成功后详情真实读回。
5. 不改 API DTO、平台 session header、权限判断、线索状态机或页面布局。

## 验收

1. 默认环境中官网线索列表和详情只使用 API 响应。
2. API 失败时页面不显示本地线索；分配、跟进、完单不显示成功且不改变本地数据。
3. API 写成功后必须重新读回详情，展示后端状态。
4. mock 如保留，只有显式开发开关开启时可用，并有最小验证。
5. 目标验证、平台端 typecheck/build、`git diff --check` 通过；handoff、commit 和工作树 clean。

## 产品与边界

- 本项只修官网线索数据真源，不新增线索能力。
- 不能为了本地演示吞掉真实 API 错误或降级为 mock 成功。
- session 信任边界、动作权限和材料代理分别由 CR-02 至 CR-04 处理。
