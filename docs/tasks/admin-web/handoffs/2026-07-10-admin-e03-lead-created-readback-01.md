# 2026-07-10 admin-e03-lead-created-readback-01

## 主题
D06 投递成功后平台待分配线索读回收口。

## 本轮改动
- 平台 lead view model 保留 API 已提供的 `applicationId`，避免小程序投递生成线索后丢失投递关联。
- `/leads` 详情增加“投递编号”和“线索来源”，继续展示求职者、职位、企业、线索状态和投递时间。
- 新投递线索仍复用 API `leadStatus` 映射，`new` / `pending_assignment` 统一展示为“待分配”；分配动作继续走现有待跟进链路。
- 列表筛选、详情刷新、分配入口和 SLA 标红逻辑未改。

## 验证
- `pnpm --filter @nuanyi/admin-web typecheck`
- `pnpm --filter @nuanyi/admin-web build`
- `git diff --check`
- `curl -I http://127.0.0.1:3003/leads` 返回 HTTP 200。

## Stop line
- 本地 `http://127.0.0.1:3001/api/v1/health` 当前不可达，无法现场执行“小程序投递创建 -> 平台列表读回 -> 详情读回”的真实跨端 smoke。
- API shared contract 已包含 `applicationId/source/candidate/company/job/leadStatus/createdAt`；若实际运行环境缺任一字段或新投递未进入 `pending_assignment`，需由 API D06 修复，平台端不生成本地假线索。
