# ENTERPRISE-CR-06 API Transport Unification

## 目标

只为候选人与工作台 API 客户端抽取同一份企业端 transport，消除重复的 base URL、JSON 请求和非 2xx 错误处理。

## 只读范围

1. `apps/enterprise-web/src/features/enterprise-pages/candidates/candidate-api-client.ts`
2. `apps/enterprise-web/src/features/enterprise-pages/dashboard/workbench-api-client.ts`
3. 两者直接使用的企业端 session/client 目录
4. 本任务新增的最小验证

不要读取或修改职位、投递、面试、公司文件、RBAC 客户端及其他 CR 正文。

## 实施范围

1. 在企业端 session/client 所属目录新增一个聚焦 transport，提供 base URL 解析、JSON 请求和结构化非 2xx 错误。
2. 只迁移候选人与工作台两个客户端到该 transport。
3. 保持现有 DTO 映射、候选人显式 mock 开关及页面错误消费语义不变。

## 验收

1. 两个客户端不再各自实现 base URL 解析、`fetch` JSON 和非 2xx 错误分支。
2. 相对 `/api/v1` 与显式 `NEXT_PUBLIC_API_BASE_URL` 都能正确拼接。
3. 成功响应返回既有 DTO；非 2xx 响应向调用端抛出可消费错误，不回退 mock。
4. 不迁移其他 API 客户端。

## 最小验证

```bash
<本轮 transport 目标验证>
pnpm --filter @nuanyi/enterprise-web typecheck
pnpm --filter @nuanyi/enterprise-web build
git diff --check
```

## 收尾

更新本轮企业端 handoff 与 `task-handoff.md`，记录验证、未迁移客户端和 git clean 状态。完成后停在当前任务，等待组长 CR。
