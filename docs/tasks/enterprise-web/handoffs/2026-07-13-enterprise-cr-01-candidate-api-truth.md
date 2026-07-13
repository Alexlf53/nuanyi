# ENTERPRISE-CR-01 Candidate API Truth

## 改动

- 候选人数据源默认改为 API，只有显式设置 `NEXT_PUBLIC_ENTERPRISE_CANDIDATE_API_SOURCE=mock` 才使用开发 mock。
- 列表与详情 API 请求失败直接向页面错误状态透传，不再静默回退本地候选人。
- API 返回空列表继续返回空数组，由现有页面空状态展示。
- 新增候选人数据真源边界验收。

## 验证

- `node apps/enterprise-web/scripts/verify-enterprise-candidate-api-truth.mjs`
- `pnpm --filter @nuanyi/enterprise-web typecheck`
- `pnpm --filter @nuanyi/enterprise-web build`
- `git diff --check`
- 企业端开发服务 `http://127.0.0.1:3015/candidates` 在 5 秒内未响应；构建已生成 `/candidates` 动态路由。

## 风险与未完成事项

- 本轮未启动候选人 API 真实 smoke；集成环境需验证 API 失败时页面错误态与空列表空态。
- 本地开发服务候选人路由超时，未改路由、代理或服务配置，保留为非阻断环境风险。

## Git 状态

- 分支：`fix/enterprise-cr-candidate-api-truth-20260713`
- 已提交候选人修复：`00b0698c fix: default candidate reads to API`。
- 工作树：clean。

STATUS: done
FILES: candidate API client, management adapter, API truth verification and handoff files
TEST: source boundary, typecheck, build, diff check
NEXT: none
RISK: candidate runtime smoke remains integration coverage; local dev route timed out
