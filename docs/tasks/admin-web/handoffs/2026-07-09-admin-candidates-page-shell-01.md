# 2026-07-09 admin-candidates-page-shell-01

## 主题
平台端人才搜索/候选人池页面壳首轮。

## 本轮改动
- 新增平台候选人池入口：`/candidates`。
- 新增独立候选人池 adapter seam，不复用投递线索池或官网线索模型。
- 列表先落最小字段：姓名、手机号脱敏、城市、残障认证状态、求职意向、简历完整度、附件状态、最近更新时间、来源。
- 详情先落最小字段：基础信息、求职期望、教育/工作经历摘要、残障认证摘要、附件状态、来源记录。
- API 未就绪时只回退 fallback 页面壳，不伪造附件下载。

## 关键文件
- `apps/admin-web/src/app/candidates/page.tsx`
- `apps/admin-web/src/features/platform-pages/candidates/candidate-pool-api.ts`
- `apps/admin-web/src/features/platform-pages/candidates/candidates-page.tsx`

## adapter seam
- list: `GET /api/v1/admin/candidates`
- detail: `GET /api/v1/admin/candidates/:candidateId`
- 当前只做读取 seam，不做分配/跟进/完单动作。

## 风险
- 当前 admin candidates API 还未确认落地，页面主链先靠 fallback 保底。
- 详情里的教育/工作/附件来源记录字段仍需后续 API 给出稳定 DTO。
