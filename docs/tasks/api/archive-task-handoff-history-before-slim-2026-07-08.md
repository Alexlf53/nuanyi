# API 侧开发交接

更新日期：2026-07-08

维护说明：本文由小习按 handoff 协议刷新；只保留当前有效摘要、交接规则和最近任务索引。单包长正文改写入 `docs/tasks/api/handoffs/`。

上下文优化说明：API 会话恢复时优先读取 `docs/tasks/api/current-snapshot.md`。本文不再承载每包长正文，避免多人持续改同一大文件。

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小习 |
| 线程 ID | `019f0286-ada8-7592-aaca-054ecf4f0656` |
| 主目录 | `apps/api` |
| 当前主线 | miniapp applications input boundary closeout |
| 当前任务 | miniapp applications 再一轮模块级边界收口 |
| 任务状态 | 进行中：围绕 miniapp applications 的 input/4xx/字段边界再收 2-3 个相关切口 |

## 本轮交接：miniapp applications input boundary closeout（2026-07-08）

### 公共底座判断

本包只围绕 miniapp applications 的 `precheck/create` 公开链收口，不扩 shared-kernel，不新增状态/权限码，不扩 record 或其他 resume-lead 子流程，也不跨到 enterprise/admin 页面。

### 实际收口

- 主题
  - miniapp applications 的 `jobId` 输入与 4xx 边界一致性
- 收口子项
  - `POST /api/v1/miniapp/applications/precheck`
    - `jobId` 为空串或纯空白时不再静默透传 domain，统一返回 `400` + `MINIAPP_APPLICATION_JOB_ID_REQUIRED/职位标识不能为空`
  - `POST /api/v1/miniapp/applications`
    - `jobId` 为空串或纯空白时同样统一返回 `400` + `MINIAPP_APPLICATION_JOB_ID_REQUIRED/职位标识不能为空`
  - docs/handoff
    - 明确这轮只收 `jobId` 输入边界，不扩 record、不扩其他 resume-lead 子流程
- 形式
  - 校验留在 miniapp applications application 边界
  - 不抽新框架
  - 合同继续落在既有 miniapp application contract/http error test

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-miniapp-application-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/miniapp-application-http-error-shape-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包改了 API runtime，但当前非马上验收，本轮不强制额外重启 3001。

### 风险与下一步

- 风险：本包只收 `jobId` 输入边界，其他 create/precheck 输入仍保持现状。
- 服务状态：本包改了 API runtime，但当前非马上验收，本轮不强制额外重启 3001。

## 本轮交接：miniapp public jobs query boundary closeout（2026-07-08）

### 公共底座判断

本包只围绕 miniapp public jobs 的 list/detail 读链收口，不扩 shared-kernel，不新增状态/权限码，不扩搜索/匹配/统计，也不跨到 enterprise/admin 页面。

### 实际收口

- 主题
  - miniapp public jobs 的 query 与分页边界一致性
- 收口子项
  - `GET /api/v1/miniapp/jobs`
    - `experienceRequirement` 非法值不再静默当成空结果，统一返回 `400` + `公开职位经验要求无效`
    - `educationRequirement` 非法值不再静默当成空结果，统一返回 `400` + `公开职位学历要求无效`
    - 保留既有 `page/pageSize` 非正整数 `400` + `公开职位分页参数 {field} 不合法`
  - docs/handoff
    - 明确这轮只收 miniapp public jobs 的 query 边界，不扩 detail 字段、不扩搜索/匹配/统计
- 形式
  - 复用 shared-kernel 既有 `resumeWorkYearsOptions` / `resumeEducationOptions`
  - 校验留在 miniapp jobs application 边界
  - 合同继续落在既有 `job-posting-http-contract.test.ts`

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包改了 API runtime，但当前非马上验收，本轮不强制额外重启 3001。

### 风险与下一步

- 风险：本包只收 miniapp public jobs 的 `experienceRequirement/educationRequirement/page/pageSize`，`city/keyword` 仍保持现状。
- 服务状态：本包改了 API runtime，但当前非马上验收，本轮不强制额外重启 3001。

## 本轮交接：admin audit queries boundary closeout（2026-07-08）

### 公共底座判断

本包只围绕 admin audit queries 的 logs/list input 边界收口，不扩 shared-kernel，不新增状态/权限码，不抽公共校验框架，也不跨到 enterprise/miniapp 页面。

### 实际收口

- 主题
  - admin audit queries 的 logs/list 分页边界一致性
- 收口子项
  - `GET /api/v1/admin/job-posting-audit-tasks/:auditTaskId/logs`
    - `page/pageSize` 非正整数不再静默传给 domain，统一返回 `400` + `职位审核分页参数 {field} 不合法`
  - `GET /api/v1/admin/audit-tasks/:auditTaskId/logs`
    - `page/pageSize` 非正整数不再静默切日志数组，统一返回 `400` + `企业入驻审核分页参数 {field} 不合法`
  - docs/handoff
    - 明确这轮只收 admin audit logs/list 的分页边界，不扩详情、review 或别的模块
- 形式
  - 复用两侧已有 `normalizePositiveInteger()`
  - 不抽新 helper
  - 合同继续落在既有 HTTP contract

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/company-onboarding-http-error-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包改了 API runtime，但当前非马上验收，本轮不强制额外重启 3001。

### 风险与下一步

- 风险：本包只收 admin audit logs/list 的 `page/pageSize`，其他 admin query 仍保持现状。
- 服务状态：本包改了 API runtime，但当前非马上验收，本轮不强制额外重启 3001。

## 本轮交接：miniapp applications contract closeout（2026-07-08）

### 公共底座判断

本包只围绕 miniapp applications 的 `precheck/create` 公开 contract 收口，不扩 shared-kernel，不新增状态/权限码，不扩其他 resume-lead 子流程，也不跨到 enterprise/admin 页面。

### 实际收口

- 主题
  - miniapp applications 的 `precheck/create` 字段与错误边界一致性
- 收口子项
  - `apps/api/test/resume-lead-miniapp-application-contract.test.ts`
    - 补齐成功 `precheck -> create -> duplicate precheck` 三段核心字段一致性断言，明确 `jobId/jobTitle/companyId/companyName` 在三段公开 contract 中对齐
  - `apps/api/test/miniapp-application-http-error-shape-contract.test.ts`
    - 补齐 HTTP 层 duplicate precheck 合同，锁住 `existingApplicationId` 会与成功 create 的 `applicationId` 对齐，同时不泄露工程词
  - docs/handoff
    - 明确 miniapp applications 当前公开链只到 `precheck + create`
    - 当前没有单独的 miniapp application `record` 读 endpoint，本轮记为 stop line，不硬扩新接口
- 形式
  - 只补既有 contract/test 与 handoff
  - 不改 runtime
  - 不新增框架或额外 guard

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-miniapp-application-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/miniapp-application-http-error-shape-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包为 test/docs-only，当前 API 3001 无需额外重启。

### 风险与下一步

- 风险：本包只收 `precheck/create` 对外 contract；miniapp application 目前没有独立 `record` 读接口，本轮不扩新 endpoint。
- 服务状态：本包为 test/docs-only，当前 API 3001 无需额外重启。

## 本轮交接：miniapp public jobs boundary closeout（2026-07-08）

### 公共底座判断

本包只围绕 miniapp public jobs 的 list/detail 读链收口，不扩 shared-kernel，不扩搜索/匹配/统计，不碰 enterprise/admin 页面。

### 实际收口

- 主题
  - miniapp public jobs 的分页与公开字段边界一致性
- 收口子项
  - `GET /api/v1/miniapp/jobs`
    - `page/pageSize` 非正整数不再静默回退默认值，改为 `400` + `公开职位分页参数 {field} 不合法`
  - `GET /api/v1/miniapp/jobs` 与 `GET /api/v1/miniapp/jobs/:id`
    - 继续允许公开 `standardJobName`
    - 显式锁住不公开 `standardJobCode`
  - docs/handoff
    - 明确 miniapp public jobs 当前公开口径是 `standardJobName` 可见、`standardJobCode` 不公开
- 形式
  - 只在 miniapp jobs application 边界补本地分页校验
  - 不抽公共校验框架
  - 合同继续放在既有 `job-posting-http-contract.test.ts`

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包改了 runtime，但当前非马上验收，本轮未额外重启 3001。

### 风险与下一步

- 风险：本包只收 miniapp public jobs 的分页与公开字段边界，不扩搜索/匹配/统计。
- 服务状态：本包改了 runtime，但当前非马上验收，本轮未额外重启 3001；下次做运行时联调前再重启即可。

## 本轮交接：admin audit queries boundary closeout（2026-07-08）

### 公共底座判断

本包只围绕 admin 审核列表 query/input 做同主题收口，不扩 shared-kernel、不新增状态/权限码、不引入新框架。

### 实际收口

- 主题
  - admin audit queries 的 query 边界一致性
- 收口子项
  - `GET /api/v1/admin/job-posting-audit-tasks`
    - `auditType` 非法值不再静默退回空列表，改为 `400` + `职位审核类型无效`
    - `page/pageSize` 非正整数不再静默吞错，改为 `400` + `职位审核分页参数 {field} 不合法`
    - 保留上一轮已收好的 `status` 非法值 `400` + `职位审核状态无效`
  - `GET /api/v1/admin/audit-tasks`
    - `auditType` 非法值不再静默退回空列表，改为 `400` + `企业入驻审核类型无效`
    - `page/pageSize` 非正整数不再静默吞错，改为 `400` + `企业入驻审核分页参数 {field} 不合法`
- 形式
  - 都留在 application 边界本地 helper
  - 不抽公共校验框架
  - 新增最小 HTTP contract 锁负例

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/company-onboarding-http-error-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包改了 API runtime，但本轮不要求立即验收，未额外重启 3001。

### 风险与下一步

- 风险：本包只收 admin audit queries 的 `auditType/page/pageSize`，其他模块的 query/input 仍保持现状。
- 服务状态：本包改了 runtime，但因当前非马上验收，本轮未额外重启 3001；下次做运行时联调前再重启并验接口。

## 本轮交接：enum validation closeout 01（2026-07-08）

### 公共底座判断

本包不扩 shared-kernel、不新增状态/权限码，只在现有 controller/application 边界收一刀最小 query 枚举校验。

### 实际收口

- 选择的最小切口
  - `GET /api/v1/admin/job-posting-audit-tasks`
  - `status` query 之前传错会静默退回“不过滤”
- 最小修正
  - `AdminJobPostingApplicationService.list()` 新增本地 `normalizeStatus()`
  - 合法 `JobStatus` 继续透传
  - 非法值返回结构化 `400` + 安全中文 `职位审核状态无效`
- stop line
  - 不改 enterprise/admin/miniapp 页面
  - 不加大校验框架
  - 不扩别的枚举口

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包改了 API runtime，主仓合入后需要重启 API 3001，再验目标接口或 `/api/v1/health`。

### 风险与下一步

- 风险：本包只收 admin job audit list 的 `status` query，其他静默吞非法枚举的入口仍保持现状。
- 服务状态：本包改了 API runtime；主仓合入后需要重启 API 3001，再验目标接口或 `/api/v1/health`。

## 本轮交接：miniapp public jobs standard job name closeout（2026-07-08）

### 公共底座判断

本包只收 miniapp public jobs 这条读链，不扩 `standardJobCode`，不扩搜索、匹配、统计，也不回头改 enterprise/admin。

### 实际收口

- 盘点结论
  - miniapp public job detail 已有 `standardJobName` DTO + runtime mapping + HTTP contract
  - miniapp public job list 已有 `standardJobName` runtime 透出和 HTTP contract
- closeout 结论
  - miniapp public jobs 当前公开口径是 `standardJobName` 可见
  - `standardJobCode` 继续不公开
  - 不再新增 runtime 逻辑
- stop line
  - 不扩 `standardJobCode`
  - 不扩 search / match / statistics
  - 不扩 enterprise/admin

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包为 docs-only closeout，无 runtime 改动，当前 API 3001 无需额外重启。

### 风险与下一步

- 风险：本包只做 miniapp public jobs 的 docs/contract 收口，不新增 runtime 保护。
- 服务状态：本包为 docs-only closeout，当前 API 3001 无需额外重启。

## 本轮交接：miniapp public job list standard job name seam（2026-07-08）

### 公共底座判断

本包只补 miniapp public job list 这一条展示读链的 `standardJobName` 合同，不扩 `standardJobCode`，不扩搜索、匹配、统计，也不回头改别的端链路。

### 实际收口

- 盘点结果
  - miniapp list 与 detail 共用 `MiniappJobPostingDto` 和 `toPublicDto()`
  - 上一包补 detail 时，runtime 实际已经天然具备 list 的 `standardJobName` 透出条件
- 最小补齐
  - 不再改 runtime
  - HTTP contract 直接锁住 `/api/v1/miniapp/jobs` list item 能拿到 `standardJobName`
- stop line
  - 不补 `standardJobCode`
  - 不扩 search / match / statistics
  - 不扩 enterprise/admin/detail 以外其他链路

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包为 test/docs-only，无 runtime 改动，当前 API 3001 无需额外重启。

### 风险与下一步

- 风险：本包只补 miniapp list 的合同，不新增 runtime 保护。
- 服务状态：本包为 test/docs-only，当前 API 3001 无需额外重启。

## 本轮交接：miniapp public job detail standard job name seam（2026-07-08）

### 公共底座判断

本包只补 miniapp public job detail 这一条展示读链的 `standardJobName`，不扩 `standardJobCode`，不扩 list/search/match/statistics，也不回头改 enterprise/admin 已有链路。

### 实际收口

- 盘点结果
  - domain job record 已天然具备 `standardJobName`
  - miniapp detail 当前缺口只在 `MiniappJobPostingDto` 与 `toPublicDto()` 映射
- 最小补齐
  - miniapp job detail DTO 新增可选 `standardJobName`
  - miniapp public job detail mapping 透出 `job.standardJobName`
  - HTTP contract 直接锁住 `/api/v1/miniapp/jobs/:id` detail 能拿到 `standardJobName`
- stop line
  - 不补 `standardJobCode`
  - 不扩 miniapp list
  - 不扩 search / match / statistics

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包改了 miniapp jobs detail runtime 映射，主仓合入后需要重启 API 3001 后再验 detail 接口。

### 风险与下一步

- 风险：本包只补 miniapp detail 的展示字段，不代表 miniapp list 或后续搜索链路会带标准岗位名。
- 服务状态：本包改了 miniapp jobs detail runtime 映射；主仓合入后需要重启 API 3001 后再验 detail 接口。

## 本轮交接：miniapp application error code seam closeout（2026-07-08）

### 公共底座判断

本包只收 miniapp application create 这条 error seam，不扩到别的 resume-lead 子流程、不扩共享错误码、不改 precheck 的 `201 + success/canApply/blockReasons`。

### 实际收口

- 复核四类阻塞已齐
  - `job_not_found`
  - `job_not_published`
  - `resume_incomplete`
  - `duplicate_application`
- closeout 到“一致性已锁住”
  - `miniapp-application-http-error-shape-contract` 继续锁 HTTP 4xx shape
  - `miniapp-application-error-code-preflight` 继续锁 domain code seam 存在
  - 删掉一处已经没有新增价值的 message-literal 重复断言，保留 `error.message` fallback 边界检查
- stop line
  - 不改 runtime
  - 不扩 enterprise application
  - 不扩其他 resume-lead 子流程

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/miniapp-application-error-code-preflight.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/miniapp-application-http-error-shape-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包为 test/docs-only closeout，不改 runtime，当前 API 3001 无需额外重启。

### 风险与下一步

- 风险：本包只做 create 链 closeout，不新增运行时保护。
- 风险：未知 error 继续透传的兼容边界不变；如果后续要统一跨模块错误码，需要另开任务。
- 服务状态：本包不改 runtime，当前 API 3001 无需额外重启。

## 本轮交接：standard job field read contract second cut（2026-07-08）

### 公共底座判断

本包只补 enterprise/admin 展示读链路的 `standardJobCode` / `standardJobName` 稳定透出，不扩到 miniapp public query、搜索、匹配或统计。

### 实际收口

- enterprise 读链路显式锁定字段
  - 企业职位列表 response contract 现在直接断言 `standardJobCode` / `standardJobName`
  - 企业职位详情 response contract 现在直接断言 `standardJobCode` / `standardJobName`
- admin 审核读链路补齐字段透出
  - `JobPostingAuditTaskDto` 新增 `standardJobCode` / `standardJobName`
  - 平台职位审核列表 response contract 现在直接断言这两个字段
  - 平台职位审核详情 response contract 现在直接断言这两个字段
- stop line
  - 不扩 miniapp public query
  - 不扩搜索 / 匹配 / 统计
  - 不加 docs-only guard

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包包含 shared contract 字段扩展但不改 API runtime 业务逻辑，当前 API 3001 无需额外重启。

### 风险与下一步

- 风险：本包只覆盖 enterprise/admin 四条展示读链路，不代表 miniapp 或后续搜索/匹配链路启用标准岗位字段。
- 服务状态：本包不改 API runtime 业务逻辑，当前 API 3001 无需额外重启。

## 本轮交接：standard job code prisma readback seam 03（2026-07-08）

### 公共底座判断

本包只补 `standardJobCode` / `standardJobName` 在 jobs Prisma persistence seam 的 readback 合同，不扩到搜索、匹配、统计或 miniapp query。

### 实际收口

- 保持范围只在 jobs 主线
  - 不改 miniapp query
  - 不改匹配 / 搜索 / 统计
- Prisma persistence/readback 合同补完整
  - migration 已落 `jobs.standardJobCode` / `jobs.standardJobName`
  - mapper / repository 已接通写入与回读
  - `apps/api/test/job-posting-flow.test.ts` 现在锁 `save/findById/listByCompany/listPublished` 都能回显这两个字段
- 文档明确边界
  - 当前只代表职位 draft/detail/list/readback 主线完成
  - 不代表后续公开消费链路已启用

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-flow.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包改了 schema 与 API runtime，主仓合入后需要先执行 Prisma migration，再重启 API 3001。

### 风险与下一步

- 风险：当前只是职位 draft/detail/list/readback 主线完成，不代表后续公开消费链路已启用。
- 风险：本包不扩到匹配、搜索、统计和 miniapp query。
- 服务状态：本包改 runtime，合主仓后需要重启 API 3001。

## 本轮交接：miniapp application error code stop line 07（2026-07-08）

### 公共底座判断

本包是 docs-only stop line，只更新 miniapp application create 这条链的 handoff/snapshot，不改 shared-kernel、不改 runtime、不扩到其他模块。

### 实际收口

- 保持运行时不变
  - 不改 `apps/api/src`
  - 不改 `precheck` 的 `201 + success/canApply/blockReasons`
- 文档明确 stop line
  - miniapp application create 当前边界继续保持为“已知 code 映射 + 未知 error 透传”
  - 这条链暂不继续扩到其他 resume-lead 子流程
  - 也不再继续拆更细的 error code 收紧包，除非后续出现真实回归或跨模块公共错误码需求

### 验证

- `git diff --check`
- `git status --short --branch`

结果：docs-only 变更已通过 diff/status 自检；本包无需重启当前 API 3001。

### 风险与下一步

- 风险：本包只做 stop line 文档收口，没有新增运行时保护。
- 风险：其他 resume-lead 子流程依旧维持现状，后续若要统一错误码，需要另开任务，不沿这条 closeout 链继续叠。
- 服务状态：本包不改 runtime，无需重启当前 API 3001。

## 本轮交接：miniapp application error code test slim 06（2026-07-08）

### 公共底座判断

本包只做 miniapp application create error seam 的 test/docs-only 减法，不改 shared-kernel、不改 runtime、不扩到其他模块。

### 实际收口

- 保持运行时不变
  - 不改 `apps/api/src`
  - 不改 `precheck` 的 `201 + success/canApply/blockReasons`
- 删一处重复断言
  - `apps/api/test/miniapp-application-error-code-preflight.test.ts` 不再重复检查 `throw error;`
  - `apps/api/test/field-dictionary-source-guard.test.ts` 继续保留这条 fallback 边界断言
- 文档同步
  - 当前任务切到 `API-MINIAPP-APPLICATION-ERROR-CODE-TEST-SLIM-06`

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/miniapp-application-error-code-preflight.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/miniapp-application-http-error-shape-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包为 test/docs-only，无需重启当前 API 3001。

### 风险与下一步

- 风险：本包只删测试重复，不新增运行时保护。
- 风险：fallback 边界现在只由 source guard 保留一处断言；如后续 mapper 结构变化，需要一起更新。
- 服务状态：本包不改 runtime，无需重启当前 API 3001。

## 本轮交接：miniapp application error code closeout docs 05（2026-07-08）

### 公共底座判断

本包是 docs-only 收口，只更新 miniapp application create 这条链的 handoff/snapshot，不改 shared-kernel、不改 runtime、不扩到其他模块。

### 实际收口

- 保持运行时不变
  - 不改 `apps/api/src`
  - 不改 `precheck` 的 `201 + success/canApply/blockReasons`
- 文档明确当前 create error seam 的停点
  - 已知 `MiniappApplicationDomainError.code` 继续走结构化映射
  - 未知 error 继续 `throw error;`，作为当前兼容边界保留
  - 这条链在不引入跨模块公共错误码前，先停在这里

### 验证

- `git diff --check`
- `git status --short --branch`

结果：docs-only 变更已通过 diff/status 自检；本包无需重启当前 API 3001。

### 风险与下一步

- 风险：本包只做文档收口，没有新增运行时保护。
- 风险：其他 resume-lead 子流程仍不在 miniapp application create 这条 error seam 范围内。
- 服务状态：本包不改 runtime，无需重启当前 API 3001。

## 本轮交接：miniapp application domain error code runtime guard 04（2026-07-08）

### 公共底座判断

本包仍只围绕 miniapp application create 的 domain error code seam 做最小 closeout，不新增 shared-kernel 契约，不扩到 precheck、company onboarding 或 disability certification。

- `apps/api/test/*miniapp-application*`：补 mapper fallback 边界 guard
- `docs/tasks/api/*`：同步刷新当前主线与停手结论

本包不改前端、不改 shared-kernel、不改 Prisma、不改 API runtime。

### 实际收口

- 保持运行时不变
  - 不改 `apps/api/src`
  - 不改 `precheck` 的 `201 + success/canApply/blockReasons`
- 补 mapper runtime fallback 的最小证据
  - `apps/api/test/miniapp-application-error-code-preflight.test.ts` 现在额外锁住 `application-error.mapper.ts` 仍保留 `throw error;`
  - `apps/api/test/field-dictionary-source-guard.test.ts` 同步锁住 mapper 只对已知 domain code 做映射，未知错误继续原样抛出
- 文档收口
  - 当前任务切到 `API-MINIAPP-APPLICATION-DOMAIN-ERROR-CODE-RUNTIME-GUARD-04`
  - 结论是这条链路当前 runtime 已够窄，后续应停在这里，除非真的要引入跨模块公共错误码

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/miniapp-application-error-code-preflight.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/miniapp-application-http-error-shape-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包为 test/docs-only，无需重启当前 API 3001。

### 风险与下一步

- 风险：本包只锁住 miniapp application create 的 mapper fallback 边界；其他 resume-lead 子流程仍不在这个 seam 里。
- 风险：未知错误继续 `throw error;` 是刻意保留的兼容边界，不等于全局错误体系完成。
- 服务状态：本包不改 runtime，无需重启当前 API 3001。

## 本轮交接：miniapp application domain error code closeout 03（2026-07-08）

### 公共底座判断

本包只继续收 miniapp application create 的 domain error code seam，不新增 shared-kernel 契约，不扩到 precheck、company onboarding 或 disability certification。

- `apps/api/test/*miniapp-application*`：补一条更窄的 source guard
- `docs/tasks/api/*`：同步刷新当前任务与 closeout 结论

本包不改前端、不改 shared-kernel、不改 Prisma、不改 API runtime。

### 实际收口

- 保持运行时不变
  - 不改 `apps/api/src`
  - 不改 `precheck` 的 `201 + success/canApply/blockReasons`
- 清掉 create 相关 source guard 里的残留 message-based 假设
  - `apps/api/test/miniapp-application-error-code-preflight.test.ts` 额外锁住 `application-error.mapper.ts` 不得读取 `error.message`
  - `apps/api/test/field-dictionary-source-guard.test.ts` 同步锁住 mapper 源码不出现 `error.message`
- 文档收口
  - 当前任务切到 `API-MINIAPP-APPLICATION-DOMAIN-ERROR-CODE-CLOSEOUT-03`
  - 明确这是 closeout 续刀，不是新一轮 runtime 扩展

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/miniapp-application-error-code-preflight.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/miniapp-application-http-error-shape-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包为 test/docs-only，无需重启当前 API 3001。

### 风险与下一步

- 风险：本包仍只覆盖 miniapp application create；其他 resume-lead 子流程没有跟进 domain error code seam。
- 风险：当前 closeout 主要靠 contract/source guard 防回退，不是跨模块公共错误码方案。
- 服务状态：本包不改 runtime，无需重启当前 API 3001。

## 本轮交接：miniapp application domain error code seam 01（2026-07-08）

### 公共底座判断

本包只收 miniapp application create 的最小 `DomainError + ErrorCode` seam，不新增 shared-kernel 契约，不扩到 company onboarding、job posting、disability certification 之外的模块。

- `apps/api/src/modules/domain/applications/*`：新增 miniapp application domain error code seam
- `apps/api/src/modules/apps/miniapp/applications/*`：mapper 从 message mapping 切到 code mapping
- `apps/api/test/*miniapp-application*`：补 seam contract/source guard

本包不改 precheck 的 `201 + success/canApply/blockReasons` 口径，不改前端、不改 shared-kernel、不改 Prisma。

### 实际收口

- 新增 `apps/api/src/modules/domain/applications/resume-lead.errors.ts`
  - `MiniappApplicationErrorCode`
  - `MiniappApplicationDomainError`
- 修改 `apps/api/src/modules/domain/applications/resume-lead.application-domain-service.ts`
  - `prepareMiniappApplication()` 不再 `throw new Error(...)`
  - 改为 `throw new MiniappApplicationDomainError(...)`
  - 仅覆盖这条链路需要的 5 个 code：
    - `ScopeRequired`
    - `JobNotFound`
    - `JobNotPublished`
    - `ResumeIncomplete`
    - `DuplicateApplication`
- 修改 `apps/api/src/modules/apps/miniapp/applications/application-error.mapper.ts`
  - 从 message mapping 改为 `MiniappApplicationDomainError.code` mapping
  - 保持对外 HTTP error shape 与文案不变
- 更新测试
  - `apps/api/test/miniapp-application-error-code-preflight.test.ts` 从“缺口存在”翻成“seam 已落地”
  - `apps/api/test/field-dictionary-source-guard.test.ts` 现在锁 domain error file、domain throw 点和 mapper code mapping
  - `apps/api/test/miniapp-application-http-error-shape-contract.test.ts` 继续证明 HTTP 4xx 包络未回退

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/miniapp-application-error-code-preflight.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/miniapp-application-http-error-shape-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-miniapp-application-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包改了 API runtime，合主仓后需要重启当前 API 3001，并验证 `/api/v1/miniapp/applications` 与 `/api/v1/health`。

### 风险与下一步

- 风险：这包只收 miniapp application create 这条错误链；enterprise application 的 `Application not found` 等其他 resume-lead 子流程仍沿用旧 Error 口径，刻意未扩。
- 风险：目前 error code 仍留在 API domain 内，未提升为 shared-kernel 公共错误码；如果后续三端都要复用，再做公共契约判断。
- 服务状态：本包改 runtime，合主仓后需要重启 API 3001。

## 本轮交接：miniapp application error code stabilize preflight 01（2026-07-08）

### 公共底座判断

本包只补 miniapp application create error shape 的 preflight/test/docs，不新增共享 DTO、状态、权限或 shared-kernel 错误码，不改 runtime。

- `apps/api/test/miniapp-application-error-code-preflight.test.ts`：锁住当前仍是 message mapping，且 domain error code seam 尚未落地
- `docs/tasks/api/*`：记录下一步最小落点应在 `apps/api/src/modules/domain/applications`

当前不硬迁 domain 错误体系，避免把一刀 preflight 扩成全链路 error architecture 改造。

### 实际收口

- 保持运行时不变
  - 不改 `apps/api/src`
  - 不改 shared-kernel、Prisma、前端
- 新增 `apps/api/test/miniapp-application-error-code-preflight.test.ts`
  - 锁住当前 `resume-lead.application-domain-service.ts` 仍通过 `throw new Error(toApplicationCreateErrorMessage(blockingReason))` 抬出 create 阻塞
  - 锁住 `application-error.mapper.ts` 仍按 `Job not found / Job is not published / Resume is incomplete / Duplicate application` 英文 message 映射
  - 锁住 `apps/api/src/modules/domain/applications/resume-lead.errors.ts` 当前不存在，避免文档误报“已有 domain error code seam”
- 保留现有 `miniapp application http error shape` runtime/contract
  - `create` 继续结构化 4xx
  - `precheck` 继续 `201 + success/canApply/blockReasons`

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/miniapp-application-http-error-shape-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/miniapp-application-error-code-preflight.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包为 test/docs-only，无需重启当前 API 3001。

### 风险与下一步

- 风险：当前 `create` 错误码仍依赖英文 message 字面量；domain message 一旦漂移，HTTP error shape 仍会漂。
- 下一步最小落点：在 `apps/api/src/modules/domain/applications` 新增稳定 `DomainError + ErrorCode` seam，再让 `application-error.mapper.ts` 从 message mapping 切到 code mapping。
- 服务状态：本包不改 runtime，无需重启当前 API 3001。

## 本轮交接：miniapp application http error shape mainline reconcile 01（2026-07-08）

### 公共底座判断

本包只修正 API 主仓与 handoff/current-snapshot 的不一致：重提 miniapp application create 的 HTTP 错误映射 seam，不新增共享 DTO、状态、权限或 Prisma 口径，不改 shared-kernel。

- `apps/api/src/modules/apps/miniapp/applications/*`：补最小 create error mapper/response seam
- `apps/api/test`：补 HTTP contract 与 source guard，证明 `precheck` 继续走成功包络，`create` 已知 domain 错误不再冒 500
- `docs/tasks/api/*`：明确这是 mainline reconcile / 重提，不是继续 slim

本包不改前端、不改 shared-kernel、不改 Prisma migration、不扩 DTO/状态机/权限模型。

### 实际收口

- 重提主仓缺失的运行时文件
  - 新增 `apps/api/src/modules/apps/miniapp/applications/application-error-response.ts`
  - 新增 `apps/api/src/modules/apps/miniapp/applications/application-error.mapper.ts`
- 最小修正 `apps/api/src/modules/apps/miniapp/applications/application.application-service.ts`
  - `createWrite()` 改为 `try/catch` 包裹 `domainService.createMiniappApplication()`
  - 已知 domain 文案映射为结构化 4xx：
    - `Job not found` -> `404 MINIAPP_APPLICATION_JOB_NOT_FOUND / 职位不存在`
    - `Job is not published` -> `409 MINIAPP_APPLICATION_JOB_NOT_PUBLISHED / 职位尚未开放投递`
    - `Resume is incomplete` -> `400 MINIAPP_APPLICATION_RESUME_INCOMPLETE / 请先完善简历后再投递`
    - `Duplicate application` -> `409 MINIAPP_APPLICATION_DUPLICATE / 请勿重复投递同一职位`
    - `Candidate scope is required` -> `400 MINIAPP_APPLICATION_SCOPE_REQUIRED / 请先登录后再投递`
  - `precheck` 保持现有 `201 + success/canApply/blockReasons` 口径，不改成 HTTP 4xx
- 补测试
  - 新增 `apps/api/test/miniapp-application-http-error-shape-contract.test.ts`
  - 扩 `apps/api/test/field-dictionary-source-guard.test.ts`，锁住 create error seam、错误码映射和安全错误 body

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/miniapp-application-http-error-shape-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包改了 API runtime，合主仓后需要重启当前 API 3001 才能让小程序/验收链路拿到新的结构化错误包络。

### 风险与下一步

- 风险：当前映射仍依赖 domain 既有英文错误文案；如果后续 domain 改错误消息字符串而不改 mapper，create error shape 会漂移。更彻底的收口应在后续把这些错误提升成稳定 domain error code，而不是继续靠 message 匹配。
- 风险：本包只修 `create` 的 HTTP 错误包络；`precheck` 仍按现有成功包络表达业务阻塞，这是刻意保留的兼容口径。
- 服务状态：本包改 runtime，合主仓后需要重启 API 3001，并验证 `/api/v1/miniapp/applications` 错误响应与 `/api/v1/health`。

## 本轮交接：forbidden response helper slim 02（2026-07-08）

### 公共底座判断

本包只瘦身 API test/docs-only 的 forbidden response / 工程词泄露重复断言，不新增共享 DTO、状态或权限，不改 shared-kernel、不改 runtime。

- `apps/api/test/field-dictionary-source-guard.test.ts`：复用已有 helper 合并 miniapp application source excludes 重复断言
- `docs/tasks/api/*`：同步记录这是 test/docs-only 收口

本包不改 controller/application/domain，不扩 foundation diagnostics/material access/RBAC 行为。

### 实际收口

- 保持运行时不变
  - 不改 `apps/api/src`
  - 不改 shared-kernel、Prisma migration、其他端
- 瘦身 `apps/api/test/field-dictionary-source-guard.test.ts`
  - `assertMiniappApplicationPrecheckResponseStaysSafe()` 改为复用现有 `assertSourceExcludes()`
  - `assertMiniappApplicationCreateResponseStaysSafe()` 改为复用现有 `assertSourceExcludes()`
  - 删除两段重复的 `forbidden of ['debug', 'mock', 'fallback', 'token']` loop
  - 保留原有 miniapp application precheck/create source guard 语义不变

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包为 test/docs-only/refactor，无需重启当前 API 3001。

### 风险与下一步

- 风险：这包只收 miniapp application source guard 的一处重复禁词断言；foundation diagnostics、material access、RBAC 里的相似模式仍按原样保留。
- 服务状态：这包不改 runtime，无需重启当前 API 3001。

## 本轮交接：rbac route guard ponytail slim 01（2026-07-08）

### 公共底座判断

本包只瘦身 RBAC route/source guard contract 的重复断言，不新增共享 DTO、权限码或角色模型，不改 shared-kernel、不改 runtime。

- `apps/api/test/rbac-session-seam-contract.test.ts`：只合并重复的 forbidden response 泄露检查
- `apps/api/test` 文档：同步记录这是 test/docs-only 收口

本包不接生产权限源，不新增 guard 海，也不复制外部 RBAC user/role/menu 结构。

### 实际收口

- 保持运行时不变
  - 不改 `apps/api/src/modules/foundation/auth/*`
  - 不改 route registry、PermissionCode、RoleCode、diagnostics shape
- 瘦身 `apps/api/test/rbac-session-seam-contract.test.ts`
  - 新增 test-local helper `assertPermissionDeniedResponseDoesNotLeak()`
  - 合并 route permission guard、admin disability review、lead assign/follow/complete 等多处重复的 forbidden token loop
  - 保留原有 `AUTH_PERMISSION_DENIED` 结构化错误 shape、敏感字段禁止泄露和 route/source guard 语义

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包为 test/docs-only/refactor，无需重启当前 API 3001。

### 风险与下一步

- 风险：这包只收 RBAC forbidden response 的重复断言；foundation diagnostics 或 material access 里的相似模式暂未继续抽。
- 服务状态：这包不改 runtime，无需重启当前 API 3001。

## 本轮交接：ponytail job/application contract guard slim 03（2026-07-08）

### 公共底座判断

本包只瘦身 API test/source guard 的重复断言，不新增共享 DTO、状态或权限，不改 shared-kernel、不改 runtime。

- `apps/api/test/support`：新增 jobs/application 可共用的 test helper
- `apps/api/test`：复用 helper 替换重复的字符串泄露断言和 source includes/excludes 断言

本包不改 endpoint、不改 Prisma migration、不改 RBAC，也不改 miniapp jobs/application 的实际 contract 口径。

### 实际收口

- 保持运行时不变
  - 不改 `apps/api/src`
  - 不改 miniapp jobs/application controller/app service/domain/repository
- 收缩 `apps/api/test/support/source-test-support.ts`
  - 新增 `assertSourceExcludes()`
  - 新增 `assertSerializedExcludes()`
- 瘦身 `apps/api/test/field-dictionary-source-guard.test.ts`
  - 用 helper 合并多段 `source.includes(...) === true/false` 重复断言
  - 保留原有 standard job catalog、company dictionary、miniapp public jobs 可见性/source guard 语义
- 瘦身 `apps/api/test/resume-lead-miniapp-application-contract.test.ts`
  - 用 `assertSerializedExcludes()` 统一 precheck/create 的工程词泄露检查
  - 保留原有 precheck/create 正向/负向 contract 行为

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-miniapp-application-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；本包为 test/docs-only/refactor，无需重启当前 API 3001。

### 风险与下一步

- 风险：本包只合并 helper，不扩大测试覆盖面；如果后续某个 source guard 需要更细粒度的错误文案，仍应单独写断言，不要把所有语义都抽成黑箱 helper。
- 风险：当前只收 miniapp jobs/application 相关重复断言，其他 disability/RBAC/foundation 合同里的类似模式暂未动。
- 服务状态：这包不改 runtime，无需重启当前 API 3001。

## 本轮交接：miniapp application create contract closeout 01（2026-07-08）

### 公共底座判断

本包只收 miniapp 正式投递 create 现有共享 contract 和安全响应口径，不新增共享 DTO、状态或权限，不改 shared-kernel、不改 runtime。

- `packages/shared-kernel`：继续作为 miniapp application create result contract 唯一来源
- `apps/api`：继续使用现有 miniapp application create domain/app service 链路

本包不改 endpoint、不改 Prisma migration、不改 RBAC，也不新增状态枚举或新的公开调试字段。

### 实际收口

- 保持运行时不变
  - `MiniappApplicationApplicationService.create()` 继续委托 `createWrite()`
  - `createWrite()` 继续委托 `domainService.createMiniappApplication()`
  - 现有 domain 口径继续覆盖：
    - 职位不存在 -> 抛 `Job not found`
    - 职位未发布 -> 抛 `Job is not published`
    - 重复投递 -> 抛 `Duplicate application`
    - 成功投递 -> 返回既有 `submitted/pending_assignment` 结果
- 加强 `apps/api/test/resume-lead-miniapp-application-contract.test.ts`
  - 新增统一的 safe create shape 断言
  - 锁住 create 成功返回只包含：`applicationId/leadId/status/leadStatus/submittedAt/job/company/resumeSnapshot`
  - 确认 `applicationId/leadId` 形状、`jobGroupId/companyName/resumeSnapshotId` 一致性，且 response JSON 不包含 `debug/mock/fallback/token/dto`
- 加强 `apps/api/test/field-dictionary-source-guard.test.ts`
  - 锁住 miniapp application create 继续走 `createWrite()` seam
  - 锁住 application service 继续委托 `domainService.createMiniappApplication()`
  - 锁住 safe response mapping 只保留当前 shared-kernel 既有最小字段，不额外泄露 `debug/mock/fallback/token`

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-miniapp-application-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；当前收口目标是 test/docs-only，不需要 API 3001 重启。

### 风险与下一步

- 风险：当前 create contract 锁的是现有 success shape 和 domain 抛错文案；如果后续 create error 要升级成统一结构化包络，需要同步更新 closeout contract。
- 风险：这包不扩 precheck 新 block reason，也不改正式投递后的后续线索/面试流程。
- 服务状态：这包不改 runtime，无需重启当前 API 3001。

## 本轮交接：miniapp application precheck contract closeout 01（2026-07-08）

### 公共底座判断

本包只收 miniapp 投递 precheck 现有共享 contract 和安全响应口径，不新增共享 DTO、状态或权限，不改 shared-kernel、不改 runtime。

- `packages/shared-kernel`：继续作为 miniapp application precheck/create contract 唯一来源
- `apps/api`：继续使用现有 miniapp application precheck domain/app service 链路

本包不改 endpoint、不改 Prisma migration、不改 RBAC，也不新增前端要求提交的调试字段或额外公开字段。

### 实际收口

- 保持运行时不变
  - `MiniappApplicationApplicationService.precheck()` 继续委托 `domainService.precheckMiniappApplication()`
  - 现有 domain 口径继续覆盖：`job_not_found/job_not_published/resume_incomplete/duplicate_application/canApply=true`
- 加强 `apps/api/test/resume-lead-miniapp-application-contract.test.ts`
  - 新增统一的 safe precheck shape 断言
  - 锁住 precheck 返回只包含：`canApply/jobId/jobTitle/companyId/companyName/resumeId/resumeCompletion/blockReasons/existingApplicationId`
  - 在 `resume_incomplete/job_not_found/job_not_published/duplicate_application/可投递` 场景确认 response JSON 不包含 `debug/mock/fallback/token/dto`
- 加强 `apps/api/test/field-dictionary-source-guard.test.ts`
  - 锁住 miniapp application DTO 继续直接 re-export shared-kernel precheck/create contract
  - 锁住 application service 继续使用 `domainService.precheckMiniappApplication()`
  - 锁住 safe response mapping 只保留当前最小字段，不额外泄露 `debug/mock/fallback/token`

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-miniapp-application-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；当前收口目标是 test/docs-only，不需要 API 3001 重启。

### 风险与下一步

- 风险：当前 precheck contract 锁的是现有 `job_not_found/job_not_published/resume_incomplete/duplicate_application` 四类 block reason；如果后续要新增公开 block reason，必须同步更新 shared-kernel contract 和 closeout 测试。
- 风险：这包不扩正式投递 create contract；create 口径由后一包单独收口。
- 服务状态：这包不改 runtime，无需重启当前 API 3001。

## 本轮交接：miniapp public job detail contract closeout 01（2026-07-08）

### 公共底座判断

本包只收 miniapp 公开职位详情现有可见性和安全响应契约，不新增共享 DTO、过滤参数或状态，不改 shared-kernel、不改 runtime。

- `apps/api`：继续使用现有 miniapp public job detail 查询逻辑

本包不改 endpoint、不改职位发布 DTO、不改 Prisma migration、不改 RBAC，也不新增标准岗位/求职期望参数。

### 实际收口

- 保持运行时不变
  - `MiniappJobPostingApplicationService.get()` 仍只允许 `Approved` / `Published` 详情可见
  - `Draft` / `PendingAudit` / `Offline` 仍返回安全 404 `职位不存在`
  - 未知 id 继续返回安全 404，不返回 500
- 加强 `apps/api/test/job-posting-http-contract.test.ts`
  - 补“public job detail visibility” contract
  - 锁住：
    - 草稿详情 404
    - 待审核详情 404
    - 审核通过详情可见，且对外统一投影 `status=published`
    - 下架后详情再次 404
    - 公开详情不回显 `auditTaskId/rejectReason`
- 加强 `apps/api/test/field-dictionary-source-guard.test.ts`
  - 锁住 miniapp public job DTO 不暴露 `auditTaskId`
  - 不暴露 `rejectReason`
  - 不暴露 `debug/mock/fallback/token` 等工程词

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；当前收口目标是 test/docs-only，不需要 API 3001 重启。

### 风险与下一步

- 风险：当前公开详情 contract 锁的是现有 `Approved/Published 可见、其他状态 404` 口径；如果后续公开可见状态再扩，必须同步更新 list/detail contract。
- 风险：这包不新增标准岗位字段展示，也不新增求职期望参数。
- 服务状态：这包不改 runtime，无需重启当前 API 3001。

## 本轮交接：miniapp public job list sort contract closeout 01（2026-07-08）

### 公共底座判断

本包只收 miniapp 公开职位列表现有排序与分页契约，不新增共享 DTO、过滤参数或状态，不改 shared-kernel、不改 runtime。

- `apps/api`：继续使用现有 miniapp list query 和 domain repository 排序

本包不改 endpoint、不改职位发布 DTO、不改 Prisma migration、不改 RBAC，也不新增标准岗位/求职期望过滤。

### 实际收口

- 保持运行时不变
  - `JobPostingRepository.listPublished()` 继续走 `comparePublicJobPostingRecords()`
  - 当前排序键就是：
    - `publishedAt` 倒序
    - 同时间 `companyId` 倒序
  - miniapp application service 继续在排序完成后的公开职位集合上做分页
- 加强 `apps/api/test/job-posting-http-contract.test.ts`
  - 在现有分页 contract 上，把默认页和窄页的排序断言从前 2 条补到前 3 条
  - 明确锁住：
    - 同一 `publishedAt` 时 `company-b` 在 `company-a` 前
    - 再下一条是更早上架的 `job-19`
  - 这样把“上架时间倒序，同时间企业 id 倒序”直接钉在 HTTP contract 上
- 加强 `apps/api/test/field-dictionary-source-guard.test.ts`
  - 锁住 repository 源码仍先按 `publishedAt` 倒序比较
  - 锁住 tie-breaker 仍为 `companyId` 倒序
  - 保持 miniapp public query 不新增标准岗位或求职期望过滤项

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；当前收口目标是 test/docs-only，不需要 API 3001 重启。

### 风险与下一步

- 风险：当前 contract 锁的是现有内存/dev-file runtime 排序口径；后续若 miniapp public list 走 Prisma async path，也必须继续满足同一排序，不要偷偷换成 `latestUpdatedAt` 或 `id`。
- 风险：这包不新增标准岗位检索能力，也不新增求职期望过滤。
- 服务状态：这包不改 runtime，无需重启当前 API 3001。

## 本轮交接：standard job catalog public list visibility seam 01（2026-07-08）

### 公共底座判断

本包继续命中字典枚举、跨端共享 DTO 和公开职位列表查询契约，但只做最小 contract/source guard，不扩 miniapp query DTO、不改 runtime、不改 shared-kernel。

- `packages/shared-kernel`：继续只提供标准岗位 catalog 源
- `apps/api`：继续使用现有 miniapp 公开职位列表查询参数

本包不改 endpoint、不改职位发布 DTO、不接 Prisma migration、不改 RBAC，也不在端内新增标准岗位或求职期望过滤。

### 实际收口

- 保持运行时不变
  - `GET /api/v1/miniapp/jobs` 当前 query 仍只有：
    - `page`
    - `pageSize`
    - `keyword`
    - `city`
    - `experienceRequirement`
    - `educationRequirement`
  - 当前没有 `standardJobCode` / `category` / `expectation` 过滤参数
  - `MiniappJobPostingApplicationService.list()` 仍从 `domainService.listPublished()` 起步，只叠加现有 keyword/city/experience/education 过滤
- 加强 `apps/api/test/job-posting-http-contract.test.ts`
  - 补“public list visibility seam” contract
  - 用标准岗位 catalog 的 `name` 作为职位 `title` 创建、提审、审核通过并发布
  - 直接请求 `/api/v1/miniapp/jobs`，不带 `standardJobCode/category/expectation` 参数，也能查到该已上架职位
- 加强 `apps/api/test/field-dictionary-source-guard.test.ts`
  - 锁住 miniapp public job query DTO 没有 `standardJobCode`
  - 锁住 miniapp public job query DTO 没有 `category`
  - 锁住 miniapp public job query DTO 没有 `expectation/jobExpectation`
  - 锁住公开列表仍从 `listPublished()` 起步，而不是先按标准岗位或求职期望做隐式裁剪

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；当前收口目标是 test/docs-only，不需要 API 3001 重启。

### 风险与下一步

- 风险：当前 miniapp 公开列表仍然只认现有 keyword/city/experience/education 过滤；如果后续真要加标准岗位 code/category 或求职期望过滤，必须先做 shared-kernel/API/端侧同步契约设计，不能单端偷偷加 query。
- 风险：这包锁的是“默认可见性不被额外过滤挡掉”，不是新增标准岗位检索能力。
- 服务状态：这包不改 runtime，无需重启当前 API 3001。

## 本轮交接：standard job catalog publish payload seam 01（2026-07-08）

### 公共底座判断

本包继续命中字典枚举、跨端共享 DTO 和复用规则，先按最小公共底座边界收口，不直接把标准岗位 code 扩进职位发布 DTO。

- `packages/shared-kernel`：继续提供唯一标准岗位 catalog 源
- `apps/api`：继续接受现有职位发布 `title` 文本链路

本包不改 shared-kernel 职位 DTO、不改 API runtime、不接数据库/Prisma migration、不改企业端/平台端/小程序，也不宣称标准岗位 code 已落库。

### 实际收口

- 保持运行时不变
  - 企业职位保存草稿/提交审核现有 payload 仍只有 `title`
  - 当前没有 `standardJobCode` / `standardJobName` / `standardJob` DTO 落点
  - 因此本轮不扩 DTO，只补 contract/source guard 和文档
- 加强 `apps/api/test/job-posting-http-contract.test.ts`
  - 补“标准岗位 catalog 发布 payload seam” contract
  - 用 shared-kernel `standardJobCatalogItems` 的岗位 `name` 直接填 `title` 保存草稿
  - 即使请求里带上 `standardJobCode` / `standardJobName` / `standardJob`，当前 API 也只按现有 `title` 链路保存，不要求前端提交整份岗位对象
  - 返回 DTO 不回显岗位 code，避免误导为“已正式支持 code 落库”
- 加强 `apps/api/test/field-dictionary-source-guard.test.ts`
  - 锁住 enterprise job publish DTO 目前没有 `standardJobCode`
  - 锁住 enterprise job publish DTO 目前没有 `standardJobName`
  - 锁住 enterprise job publish DTO 目前没有嵌套 `standardJob` 对象要求
  - 锁住 application service 仍走 `title: raw.title ?? ''` 最小接缝

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；当前收口目标是 test/docs-only，不需要 API 3001 重启。

### 风险与下一步

- 风险：当前企业端仍只能把标准岗位 catalog 的 `name` 映射到职位 `title`，还没有稳定 `standardJobCode` 存储或展示链路。
- 风险：如果后续真要把 code 落库，必须同步设计 shared-kernel 职位 DTO、API request/response、enterprise adapter 与数据迁移口径，不能在单端偷偷加字段。
- 服务状态：这包不改 runtime，无需重启当前 API 3001。

## 本轮交接：standard job catalog enterprise ready seam 02（2026-07-08）

### 公共底座判断

本包继续命中字典枚举、跨端共享 DTO 和复用规则，仍按上一包公共底座落点执行：

- `packages/shared-kernel`：继续作为唯一标准岗位源
- `apps/api`：继续只暴露 enterprise 侧只读查询接口

这包不改职位发布 DTO、不接数据库、不做 Prisma migration、不做 RBAC，也不在 enterprise-web 或其他单端复制岗位数组。

### 实际收口

- 保持运行时不变
  - `GET /api/v1/enterprise/standard-job-catalog`
  - `GET /api/v1/enterprise/standard-job-catalog/:code`
  - 现有 runtime 已满足本包要求，因此本轮只补 contract/source guard 和文档
- 加强 `apps/api/test/standard-job-catalog-contract.test.ts`
  - 锁住空 `keyword` 只会 trim 后按全量 list 返回
  - 锁住中文 `keyword` 搜索与 `category=客服` 过滤
  - 锁住 list item 只包含 `code/name/category`
  - 锁住 code 查询也能命中 `keyword`
  - 锁住 detail 不存在时返回安全 404：
    - `statusCode=404`
    - `message='标准岗位不存在'`
    - `error='Not Found'`
- 加强 `apps/api/test/field-dictionary-source-guard.test.ts`
  - 保留 API application service 必须消费 `@nuanyi/shared-kernel`
  - 补企业端 source guard：当前不允许在单端 app shell 内再定义第二份 `standardJobCatalogItems` 数组

### 验证

- `pnpm --filter @nuanyi/shared-kernel typecheck`
- `pnpm --filter @nuanyi/shared-kernel lint`
- `pnpm --filter @nuanyi/shared-kernel build`
- `pnpm --filter @nuanyi/api exec tsx test/standard-job-catalog-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过；当前收口目标是 test/docs-only，不需要 API 3001 重启。

### 风险与下一步

- 风险：当前 source guard 只锁“不得复制第二份数组”的最小证据，还没把企业端真实接线 contract 一并拉进 API 仓；企业端下一刀应直接消费 `/api/v1/enterprise/standard-job-catalog` 与 `/:code`，不要自建数组。
- 风险：detail 404 目前沿用 Nest 默认错误 shape；后续若 API 统一错误包络升级，需要一起更新这个 contract，而不是在企业端吞掉 404。
- 服务状态：这包不改 runtime，无需重启当前 API 3001。

## 本轮交接：standard job catalog minimal contract 01（2026-07-08）

### 公共底座判断

本包命中字典枚举、跨端共享 DTO 和复用规则，必须走公共底座。按最小方案落点如下：

- `packages/shared-kernel`：稳定导出标准岗位 catalog 源和只读 DTO
- `apps/api`：只暴露 enterprise 侧只读查询接口

本包不改职位发布 DTO、不接数据库、不做 Prisma migration、不做 RBAC，也不在前端散落第二套岗位常量。

### 完成情况

- 更新 `packages/shared-kernel`
  - 新增 `src/enums/standard-job-catalog.ts`
  - 导出：
    - `standardJobCatalogItems`
    - `StandardJobCatalogItemDto`
    - `StandardJobCatalogListDto`
  - 首批最小覆盖 15 个大类：
    - 客服、文员、行政、人事、财务、运营、销售、仓储、物流、生产、质检、保洁、餐饮、零售、互联网基础岗位
  - 当前每条岗位只稳定提供 `code/name/category`，避免过早把 alias、searchTerms、functionCode 一次抬进运行时
- 更新 `apps/api`
  - 新增 `GET /api/v1/enterprise/standard-job-catalog`
    - 支持 `keyword`、`category`
    - 返回 `{ success: true, data: { items: [{ code, name, category }] } }`
  - 新增 `GET /api/v1/enterprise/standard-job-catalog/:code`
    - 返回单条 `{ code, name, category }`
    - 不存在时返回 404 `标准岗位不存在`
  - API application service 直接消费 `@nuanyi/shared-kernel` 导出的 `standardJobCatalogItems`，没有在 API 内复制第二份数组
- 更新测试
  - 新增 `apps/api/test/standard-job-catalog-contract.test.ts`
  - 扩展 `apps/api/test/field-dictionary-source-guard.test.ts`
  - 新增 `packages/shared-kernel/type-tests/standard-job-catalog.typecheck.ts`

### Endpoint / DTO

- `GET /api/v1/enterprise/standard-job-catalog`
  - query:
    - `keyword?: string`
    - `category?: string`
  - response:
    ```json
    {
      "success": true,
      "data": {
        "items": [
          { "code": "OCC-CS-001", "name": "售后客服专员", "category": "客服" }
        ]
      }
    }
    ```
- `GET /api/v1/enterprise/standard-job-catalog/:code`
  - response:
    ```json
    {
      "success": true,
      "data": { "code": "OCC-CS-001", "name": "售后客服专员", "category": "客服" }
    }
    ```

### 验证

- `pnpm --filter @nuanyi/shared-kernel typecheck`
- `pnpm --filter @nuanyi/shared-kernel lint`
- `pnpm --filter @nuanyi/shared-kernel build`
- `pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/standard-job-catalog-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过。

### 风险与服务状态

- 风险：当前只稳定 `code/name/category`，还没把 `occupation` 接到职位发布 DTO、职位落库或求职期望。企业端可以先用这个 catalog 做统一选择源，但提交时仍只能保留现有 `title` 文本链路。
- 风险：catalog 现在是 shared-kernel 静态受控源，不是平台可配置词典后台；后续如果要扩 alias、搜索词、functionCode，应继续在 shared-kernel/API 集中扩，不要回到前端硬编码。
- 服务状态：本包改了 API controller/module/application service，合入主仓后需要重启 API 3001，再验证新 endpoint 返回 200。

## 本轮交接：ponytail contract guard slim 02（2026-07-08）

### 公共底座判断

本包只命中 API test/script/source guard 的维护性收缩，不新增共享状态、DTO、权限、日志，也不改 shared-kernel 业务契约和 API runtime。目标是按 ponytail 原则删重复 helper、删重复源码字符串断言，保持最小可执行 contract。

### 实际收缩点

- 收缩 `apps/api/scripts/job-demo-closeout-smoke.ts`
  - 删除本地 `SmokeMethod`、`PageResponse`、`runStep()`、`unwrapSuccessData()` 重复实现
  - 改为复用现有 `apps/api/scripts/demo-smoke-support.ts`
- 收缩 `apps/api/scripts/disability-certification-smoke.ts`
  - 删除本地 `SmokeMethod`、`unwrapSuccessData()`、`assertRecord()` 重复实现
  - 改为复用 `demo-smoke-support.ts`
- 收缩 `apps/api/test/support/source-test-support.ts`
  - 新增 `assertSourceIncludes()` 和 `assertPackageScriptEntry()` 两个 test-only helper
  - 让 smoke runner contract 不再各自手写相同的源码和 package script 字符串断言
- 收缩 4 个 smoke runner contract
  - `demo-empty-reset-smoke-runner-contract.test.ts`
  - `demo-flow-after-empty-reset-smoke-runner-contract.test.ts`
  - `job-demo-closeout-smoke-runner-contract.test.ts`
  - `disability-certification-smoke-runner-contract.test.ts`

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/job-demo-closeout-smoke-runner-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/demo-empty-reset-smoke-runner-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/demo-flow-after-empty-reset-smoke-runner-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-smoke-runner-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过。

风险：本包只合并 helper 和重复断言意图，不新增新能力；`disability-certification-smoke.ts` 仍然依赖当前本地存在对应 audit task 才能单独跑到尾。

## 本轮交接：job public list pagination contract 01（2026-07-08）

### 公共底座判断

本包只锁 miniapp 公开职位列表现有 API 的分页与排序契约，不新增共享状态、DTO、权限、日志、Prisma schema/migration，也不改 shared-kernel。范围只落在 `apps/api/test/job-posting-http-contract.test.ts` 与 API handoff/current-snapshot，属于真实职位列表分页收尾，不是新的演示 smoke。

### 完成情况

- 更新 `apps/api/test/job-posting-http-contract.test.ts`
  - `createHttpContractApp()` 现在为 HTTP contract 启动隔离 fresh store
  - 新增 `runMiniappPublicListPaginationContract()`
  - 锁住 `/api/v1/miniapp/jobs` 默认 `page=1/pageSize=20`、第二页继续加载、`pageSize=5` 分页元数据稳定，以及同一 `publishedAt` 下按 `companyId desc` 排序
- 运行时未改
  - 没有改 miniapp controller/application service/domain/repository 的现有行为
  - 这包只是把“默认 20 条、可继续加载、排序稳定”收成真实 HTTP contract

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过。

风险：contract 目前通过隔离 fresh dev-file store 控制数据面；若后续 miniapp 公开列表切到 Prisma provider，需要单独补一刀确认排序继续满足 `publishedAt desc, companyId desc`。

## 本轮交接：demo flow seed free stability slim 01（2026-07-08）

### 公共底座判断

本包只命中演示 smoke 的本地稳定性，不新增共享状态、权限、DTO、Prisma schema/migration，也不改 API runtime 业务行为。目标是让 `smoke:demo-flow-after-empty-reset` 更明确证明“不依赖默认 seed”，并在失败时更快定位步骤，因此范围只落在 `apps/api/scripts`、对应 contract 和 API docs。

### 完成情况

- 更新 `apps/api/scripts/demo-flow-after-empty-reset-smoke.ts`
  - 在真正写企业认证和职位前，补了 3 个空态前置 step：
    1. `admin job audit list empty`
    2. `admin disability audit list empty`
    3. `miniapp public jobs list empty`
  - 这样 flow smoke 现在不只验证“企业认证列表为空”，还会先验证默认职位、默认残疾证和公开职位列表都为空，再继续主链路。
- 更新 `apps/api/scripts/demo-smoke-support.ts`
  - `runStep()` 现在会把步骤断言异常统一包成：
    - `<step name> assertion failed: <original message>`
  - 失败时不用反查堆栈，直接能知道卡在哪一步。
- 更新 `apps/api/test/demo-flow-after-empty-reset-smoke-runner-contract.test.ts`
  - 补步骤顺序 contract，锁住新增的 3 个空态前置 step
  - 把 `assertion failed` 哨兵改到 shared support 源码检查，和当前实现位置一致

### 为什么这包没有继续减行

- 这次不是再做抽象瘦身，而是补演示稳定性证据。
- diff 小幅增加约 57 行，主要是：
  - 3 个空态前置 step
  - 1 个共享错误包装
  - 对应 contract 更新
- 这是最短路径；如果不加这些检查，flow smoke 仍然可能在已有 seed 漂移时晚报错，或者只能从堆栈猜是哪一步失败。

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/demo-flow-after-empty-reset-smoke-runner-contract.test.ts`
- `pnpm --filter @nuanyi/api smoke:demo-flow-after-empty-reset`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过。`smoke:demo-flow-after-empty-reset` 现在输出 15 个通过步骤，先过空态，再走企业认证/职位审核/公开可见主链路。

### 风险与服务状态

- 风险：这仍是演示 smoke，不是生产 reset，不会清理旧本地数据；它只是用 fresh store + disable seed 更早验证空态。
- 风险：失败定位现在对 step 断言更友好，但 HTTP 非 2xx 仍保留原有 `failed with HTTP ...` 口径，属于有意保持简单。
- 服务状态：仅改 script/test/docs，不影响当前 API 3001 运行实例，无需重启现有验收服务。
- git：分支 `test/api-demo-flow-seed-free-stability-slim-20260708`，本轮完成后应 commit、clean、不 push。

## 本轮交接：ponytail smoke script slim 01（2026-07-08）

### 公共底座判断

本包是 `apps/api/scripts` 和 test-only contract 的维护性瘦身，不新增共享状态、权限、DTO、Prisma schema/migration，也不改 API runtime 业务语义。目标是按 ponytail 原则压低 demo smoke 脚本复杂度，因此只在 API script/test/docs 范围内做最小复用，不碰 shared-kernel、前端和运行时主链路。

### 实际收缩点

- 新增 `apps/api/scripts/demo-smoke-support.ts`
  - 合并两份隔离 smoke 里重复的最小底座：
    - `startIsolatedApiServer()`
    - `waitForHealth()`
    - `runStep()`
    - `stopServer()`
    - `buildBaseUrl()`
    - `unwrapSuccessData()`
    - `assertPageIsEmpty()`
    - `assertRecord()` / `isRecord()`
- 收缩 `apps/api/scripts/demo-empty-reset-smoke.ts`
  - 删掉脚本内重复运行器实现，改为复用 `demo-smoke-support.ts`
  - 删掉没参与断言的局部 DTO 细节类型，列表断言直接回到 `PageResponse<unknown>`
- 收缩 `apps/api/scripts/demo-flow-after-empty-reset-smoke.ts`
  - 删掉脚本内重复运行器实现，改为复用同一个 support helper
  - 收窄若干 DTO 到实际断言字段，保留步骤定义、环境变量字面量、公开 DTO 不暴露 `rejectReason` 的断言不变
- 收缩 `apps/api/test/demo-flow-after-empty-reset-smoke-runner-contract.test.ts`
  - 增加对 `createDemoFlowAfterEmptyResetSmokeSteps()` 步骤顺序的直接 contract
  - 保留最小源码字符串哨兵，继续锁住关键 env、store file 和提示文案

### 净变化

- `apps/api/scripts/demo-empty-reset-smoke.ts`：337 -> 168 行
- `apps/api/scripts/demo-flow-after-empty-reset-smoke.ts`：526 -> 367 行
- 新增 `apps/api/scripts/demo-smoke-support.ts`：145 行
- 两份原脚本合计 863 -> 680 行，净减少约 183 行

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/demo-empty-reset-smoke-runner-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/demo-flow-after-empty-reset-smoke-runner-contract.test.ts`
- `pnpm --filter @nuanyi/api smoke:demo-empty-reset`
- `pnpm --filter @nuanyi/api smoke:demo-flow-after-empty-reset`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过。两条 smoke 继续分别输出空态 6 步通过和主链路 12 步通过，命令名与行为未变化。

### 风险与服务状态

- 风险：这是脚本瘦身，不是新能力；若后续再往 support helper 塞业务步骤判断，容易把脚本重新抽胖，建议继续只放运行底座。
- 风险：runner contract 仍保留部分源码字符串哨兵，是为了继续锁住关键 env 和提示文案；本包没有再扩大 guard 面。
- 服务状态：仅改 script/test/docs，不影响 API 3001 运行实例，无需重启现有验收服务。
- git：分支 `refactor/api-ponytail-smoke-script-slim-20260708`，本轮完成后应 commit、clean、不 push。

## 本轮交接：demo flow smoke after empty reset 01（2026-07-08）

### 公共底座判断

本包命中本地演示主链路的可重放自检，但没有新增或修改共享业务状态、权限码、共享 DTO、Prisma schema/migration，也没有改 shared-kernel。任务核心是把“empty-reset 后从空态开始重放企业认证 -> 平台审核 -> 企业发职位 -> 平台审核 -> 小程序可见”做成一条一键 smoke，因此优先落在 API script/test/docs 与 package script，不改企业端、平台端、小程序或共享契约。

### 完成情况

- 新增 `apps/api/scripts/demo-flow-after-empty-reset-smoke.ts`
  - 启动隔离 API 进程，显式设置：
    - `NUNYI_API_DISABLE_DEFAULT_DEV_SEED=1`
    - `NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION=0`
    - `NUNYI_API_JOB_POSTING_RUNTIME_PROVIDER=devFile`
    - `NUNYI_API_JOB_POSTING_STORE_FILE=<tmp 临时文件>`
  - smoke 顺序覆盖：
    1. 空态 health 200
    2. 平台企业入驻审核列表为空
    3. 企业提交认证
    4. 平台企业审核列表出现待审核
    5. 平台审核通过企业认证
    6. 企业当前认证状态变为 approved
    7. 企业创建职位草稿
    8. 企业提交职位审核
    9. 平台职位审核列表出现待审核
    10. 平台审核通过职位
    11. 小程序公开职位列表可见
    12. 小程序公开职位详情可见
  - miniapp public list/detail 断言明确锁住不读取、不暴露 `rejectReason` 等审核内字段。
- 新增 `apps/api/test/demo-flow-after-empty-reset-smoke-runner-contract.test.ts`
  - 锁住新 smoke 的步骤名、关键环境变量、`smoke:demo-flow-after-empty-reset` 入口和“演示主链路 smoke，不代表生产化闭环”文案。
- 更新 `apps/api/package.json`
  - 新增 `smoke:demo-flow-after-empty-reset`
  - 将 `demo-flow-after-empty-reset-smoke-runner-contract.test.ts` 纳入 `pnpm --filter @nuanyi/api test`
- 更新 `docs/tasks/api/current-snapshot.md`
  - 记录 empty-reset 后演示主链路自检已具备。

### 预期自检口径

运行：

- `pnpm --filter @nuanyi/api smoke:demo-flow-after-empty-reset`

通过时应证明：

1. 禁默认 seed 启动后空态 200
2. 企业提交认证后平台企业审核列表出现待审核
3. 平台通过企业认证后企业当前态为 approved
4. 企业创建职位并提交审核后平台职位审核列表出现待审核
5. 平台通过职位后小程序公开职位 list/detail 可见
6. 小程序公开 DTO 不暴露审核内部字段或 `rejectReason`

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/demo-flow-after-empty-reset-smoke-runner-contract.test.ts`
- `pnpm --filter @nuanyi/api smoke:demo-flow-after-empty-reset`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过。`smoke:demo-flow-after-empty-reset` 成功输出 `API 演示主链路 smoke 自检通过 (12 steps, port=3218, jobId=job-1)`，并附带提示“注意：这是演示主链路 smoke，不代表生产化闭环。”

### 风险与服务状态

- 风险：当前 smoke 依赖本地可拉起额外隔离端口，默认 `3218`；若被占用，可用 `NUNYI_API_DEMO_FLOW_SMOKE_PORT` 覆盖。
- 风险：这是演示主链路自检，不是生产 reset、正式 DB 清理或正式环境验收。
- 服务状态：本包新增 script/test/docs；如仅使用隔离 smoke，不影响当前 API 3001 运行实例。
- git：分支 `test/api-demo-flow-smoke-after-empty-reset-20260708`，本轮完成后应 commit、clean、不 push。

## 本轮交接：demo empty reset smoke coverage 01（2026-07-07）

### 公共底座判断

本包命中本地演示起点、自检口径和 dev seed/持久化使用边界，但没有新增或修改共享业务状态、权限码、共享 DTO、Prisma schema/migration，也没有改 shared-kernel。任务重点是避免下次演示前靠人工猜“到底还有没有默认 seed / smoke 写回数据”，因此优先选择 API script/test/docs 方案：新增一个可重复的空态 smoke，自行拉起带 `NUNYI_API_DISABLE_DEFAULT_DEV_SEED=1` 的隔离 API 进程，再检查多个列表接口都为空且仍返回 200。

### 完成情况

- 新增 `apps/api/scripts/demo-empty-reset-smoke.ts`
  - 启动隔离 API 进程，显式设置：
    - `NUNYI_API_DISABLE_DEFAULT_DEV_SEED=1`
    - `NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION=0`
    - `NUNYI_API_JOB_POSTING_RUNTIME_PROVIDER=devFile`
    - `NUNYI_API_JOB_POSTING_STORE_FILE=<tmp 临时文件>`
  - smoke 启动后顺序检查：
    1. `GET /api/v1/health`
    2. `GET /api/v1/admin/audit-tasks?page=1&pageSize=20`
    3. `GET /api/v1/admin/job-posting-audit-tasks?page=1&pageSize=20`
    4. `GET /api/v1/miniapp/jobs?page=1&pageSize=20`
    5. `GET /api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=20`
    6. `GET /api/v1/enterprise/jobs?page=1&pageSize=20`
  - 锁住这些接口在空态下都必须返回 200 + 空数组/空分页，而不是 500、假数据或默认种子。
- 新增 `apps/api/test/demo-empty-reset-smoke-runner-contract.test.ts`
  - 锁住 smoke step 名称、GET-only 结构、关键环境变量和 `smoke:demo-empty-reset` 命令入口。
- 更新 `apps/api/package.json`
  - 新增 `smoke:demo-empty-reset`
- 更新 `docs/tasks/api/current-snapshot.md`
  - 记录这包的空态起点 smoke 目的和覆盖范围。

### 预期自检口径

运行：

- `pnpm --filter @nuanyi/api smoke:demo-empty-reset`

通过时应证明：

1. 平台企业入驻审核列表为空但 200
2. 平台职位审核列表为空但 200
3. 小程序公开职位列表为空但 200
4. 平台残疾证审核列表为空但 200
5. 企业职位列表为空但 200
6. 不自动写入默认职位、默认企业认证、默认残疾证 seed

### 验证

- `pnpm --filter @nuanyi/api exec tsx test/demo-empty-reset-smoke-runner-contract.test.ts`
- `pnpm --filter @nuanyi/api smoke:demo-empty-reset`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

结果：以上命令均已通过。

### 风险与服务状态

- 风险：当前 smoke 依赖本地能额外拉起一个隔离 API 端口；如果 3217 被占用，需要通过 `NUNYI_API_EMPTY_RESET_SMOKE_PORT` 覆盖。
- 风险：这包是演示前置空态自检，不是生产数据 reset，也不是正式 DB 清理能力。
- 服务状态：本包新增 script/test，若后续不改 runtime，可不要求合主仓后额外重启 API 3001；如 smoke 跑通仅影响隔离自检进程。
- git：分支 `test/api-demo-empty-reset-smoke-coverage-20260707`，待本轮 commit 后应为 clean、不 push。

## 本轮交接：demo disable default seed toggle 01（2026-07-07）

### 公共底座判断

本包命中演示数据准备和本地 dev seed 启动边界，但没有新增或修改共享状态、权限码、DTO、Prisma schema/migration、审核流程或生产数据清理能力。用户目标是演示“企业提交认证 -> 平台审核 -> 企业发布职位 -> 平台审核 -> 小程序看到职位 -> 小程序提交残疾人认证”时从空数据开始；现有 runbook 只能切换职位 store，仍会自动种 `company-1 / 产品经理` 和残疾证内存 demo seed。因此本包只补一个显式 dev 环境变量开关，不删除任何文件，不做数据库 truncate，不改变默认 seed 行为。

### 完成情况

- `apps/api/src/modules/dev/default-dev-acceptance-seed.ts`
  - 新增 `shouldSeedDefaultDevAcceptanceData(env)`。
  - 默认不设置环境变量时仍执行企业/职位默认 seed。
  - 启动时显式设置 `NUNYI_API_DISABLE_DEFAULT_DEV_SEED=1` 时跳过企业/职位默认 seed。
- `apps/api/src/modules/domain/disability-certification/disability-certification.repository.ts`
  - 新增 `DisabilityCertificationRepositoryOptions` 和 `shouldSeedDisabilityCertificationMemoryDemoRecords(env)`。
  - 默认仍种残疾证内存 demo 记录，保持既有 contract 不变。
  - 显式设置 `NUNYI_API_DISABLE_DEFAULT_DEV_SEED=1` 或构造 `{ seedDemoRecords: false }` 时不种残疾证 demo 记录。
- `apps/api/test/default-dev-acceptance-seed.test.ts`
  - 锁住默认 seed 行为不变。
  - 锁住 `NUNYI_API_DISABLE_DEFAULT_DEV_SEED=1` 会关闭默认 seed。
- `apps/api/test/disability-certification-audit-contract.test.ts`
  - 锁住残疾证 repository 可创建无 seed 空仓库。
  - 锁住同一个 env 开关关闭残疾证内存 demo seed。

### 演示前推荐启动方式

```bash
PORT=3001 \
NUNYI_API_DISABLE_DEFAULT_DEV_SEED=1 \
NUNYI_API_JOB_POSTING_STORE_FILE="$PWD/tmp/job-demo-snapshots/job-demo-fresh-$(date +%Y%m%d-%H%M%S).json" \
pnpm --filter @nuanyi/api start:dev
```

启动后预期：

1. 企业认证审核列表为空。
2. 职位审核列表为空。
3. 小程序职位列表为空，直到企业端真实创建/平台审核通过。
4. 残疾证审核列表为空，直到小程序真实提交。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/default-dev-acceptance-seed.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-audit-contract.test.ts`

待老梁合入前继续复跑：

- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

### 风险与服务状态

- 风险：这是本地/dev 演示空数据开关，不是生产清库能力。
- 风险：默认不设置开关时仍会自动生成 demo seed，避免破坏既有 smoke 和测试预期。
- 风险：本包不删除旧职位 store 或 snapshot；清理仍通过切换新的 `NUNYI_API_JOB_POSTING_STORE_FILE` 实现。
- 服务状态：本包改 API runtime seed 行为；合入主仓后必须用 `NUNYI_API_DISABLE_DEFAULT_DEV_SEED=1` 重启 API 3001，并检查 `/api/v1/health` 与四条演示列表。
- git：分支 `fix/api-demo-disable-seed-toggle-20260707`，完成后应 commit、clean、不 push。

## 本轮交接：demo data reset runbook 01（2026-07-07）

### 公共底座判断

本包命中职位演示数据准备、dev-file persistence 使用边界和验收前置自检口径，但没有新增或修改职位状态、共享 DTO、权限码、Prisma schema/migration，也没有改 shared-kernel 或 API runtime。由于任务明确禁止批量删除，且当前职位 dev persistence 已支持 `NUNYI_API_JOB_POSTING_STORE_FILE` 覆盖文件路径，因此本包选择最小且可回退的 docs/test-only 方案：通过“切换新的 store 文件路径”实现安全 reset，通过 `cp` 保留 snapshot，不写任何删除脚本。

### 完成情况

- 新增 `docs/tasks/api/job-demo-data-reset-runbook.md`
  - 写清当前默认 store：
    - `tmp/api-job-posting-store.json`
  - 写清安全 snapshot 做法：
    - `mkdir -p tmp/job-demo-snapshots`
    - `cp tmp/api-job-posting-store.json tmp/job-demo-snapshots/...`
  - 写清安全 reset 做法：
    - 启动 API 时通过 `NUNYI_API_JOB_POSTING_STORE_FILE` 指向一个新的 store 文件
    - 依靠默认 dev seed 自动生成 `company-1` 和基础职位
    - 再跑 `pnpm --filter @nuanyi/api smoke:job-demo-closeout` 补齐完整演示数据
  - 写清如何回到旧 snapshot：
    - 继续通过环境变量切回旧文件，不覆盖、不删除
  - 写清限制：
    - 这是本地单机 dev-file 演示方案，不是生产 reset/恢复方案
- 新增 `apps/api/test/job-demo-data-reset-runbook-contract.test.ts`
  - 锁住职位持久化 seam 继续支持：
    - `NUNYI_API_JOB_POSTING_STORE_FILE`
    - 默认 `tmp/api-job-posting-store.json`
  - 锁住默认 dev seed 仍在无 DB 时为 fresh store 提供可演示基础数据
  - 锁住 runbook 使用的是非破坏性 store switch / snapshot 方案，且文档中不允许出现 `rm -rf` 或 `Remove-Item -Recurse`
- 未改 `apps/api/src` 运行时代码；说明当前 seam 已足够支撑演示 reset/runbook，本包只做合同与文档收口。

### Runbook 结论

1. 安全 reset 的最小方案不是“清空文件”，而是“切到新的 store 文件路径”
2. 当前 fresh store 可用，原因是：
   - `JobPostingRepository` 已支持文件路径覆盖
   - `DefaultDevAcceptanceSeedService` 会在无 `DATABASE_URL` 时补基础演示数据
3. 演示前推荐顺序：
   - snapshot 当前 store
   - 用新的 `NUNYI_API_JOB_POSTING_STORE_FILE` 启动 API
   - 查 `/api/v1/health`
   - 跑 `pnpm --filter @nuanyi/api smoke:job-demo-closeout`
4. 回退方式：
   - 重新指向旧 snapshot 文件
   - 不做覆盖写回，不做删除清理

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/job-demo-data-reset-runbook-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

### 风险与服务状态

- 风险：本包没有提供自动删除/清空脚本；如果演示同学坚持要物理删除旧文件，必须走人工确认，不能由 agent 自动做。
- 风险：当前 runbook 依赖 `DefaultDevAcceptanceSeedService` 在无 DB 模式下生效；若后续 seed 口径改动，需同步更新 runbook 和 contract。
- 风险：这是本地演示便利性方案，不是生产数据恢复或正式环境 reset 方案。
- 服务状态：本包只改 test/docs，不改 API runtime 行为；合入主仓后无需因本包单独重启 3001。
- git：分支 `docs/api-demo-data-reset-runbook-20260707`，完成后应 commit、clean、不 push。

## 本轮交接：job reject edit resubmit demo contract 01（2026-07-07）

### 公共底座判断

本包命中职位审核状态流转与公开职位可见性，但没有新增或修改职位状态、权限码、共享 DTO、Prisma schema/migration，也没有改 shared-kernel。现有 domain/app/runtime 已支持 `draft -> pending_audit -> audit_rejected -> draft(edit) -> pending_audit -> approved -> published` 这条链路，因此本包只补 API HTTP contract 与 handoff，锁住演示行为，不改前端与运行时主链路。

### 完成情况

- `apps/api/test/job-posting-http-contract.test.ts`
  - 新增 reject/edit/resubmit/re-approve HTTP contract，覆盖：
    1. 企业创建职位草稿
    2. 企业提交审核
    3. 平台驳回并返回安全 `rejectReason`
    4. 企业读取当前职位，确认驳回原因可见
    5. 企业以同一 `jobId` 保存编辑后的草稿
    6. 企业再次提交审核，生成新的 `auditTaskId`
    7. 平台 `status=pending_audit` 能看到当前新任务
    8. 旧 `auditTaskId` 再审核会返回 404，不会误审旧任务
    9. 平台审核通过后，`status=approved` 能看到当前任务
    10. 小程序公开 list/detail 仍能看到同一职位，且读取的是编辑后的公开字段
  - contract 同时锁住：
    - 企业侧 `rejectReason` 只在企业职位详情安全返回
    - miniapp public detail 仍不暴露 `rejectReason`
    - public list/detail 继续投影 `status=published`
    - 重新提交后 current audit task 只保留最新任务
- 未改 `apps/api/src` 运行时代码；这说明现有 job domain/app 链路已经满足本包演示口径，当前只需要 test contract 固化。

### 行为契约结果

1. 驳回原因：
   - 平台驳回后，企业 `GET /api/v1/enterprise/jobs/:jobId` 可看到安全 `rejectReason`
   - 小程序公开 `GET /api/v1/miniapp/jobs/:jobId` 仍不暴露 `rejectReason`
2. 重提链路：
   - 驳回后的职位可通过 `POST /api/v1/enterprise/jobs/drafts` 携带同一 `jobId` 保存编辑稿
   - 再次 `POST /submit` 后状态回到 `pending_audit`
   - 新任务会生成新的 `auditTaskId`
   - 旧任务不再允许继续审核
3. 再通过后公开可见：
   - 平台重新审核通过后，public list/detail 仍能查到同一职位
   - public 字段以编辑后的标题、描述、福利、工作时间为准

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

### 风险与服务状态

- 风险：本包只补 HTTP contract，不补新的演示脚本；当前 reject/resubmit 链路仍主要通过 contract 证明。若后续需要组长/用户一条命令直接演示这条驳回重提链路，可在后续基于 `job-demo-closeout-smoke.ts` 再扩一个 smoke 场景。
- 风险：企业侧当前通过“保存草稿同一 `jobId`”完成驳回后编辑，不额外新增专门的 resubmit/edit endpoint；这和现有 runtime 口径一致，但前端后续若想做更显式的 UX，可再补页面层引导，不应改 API 状态语义。
- 服务状态：本包只改 test/docs，不改 API runtime 行为；合入主仓后无需因本包单独重启 3001。
- git：分支 `test/api-job-reject-resubmit-demo-contract-20260707`，完成后应 commit、clean、不 push。

## 本轮交接：job demo closeout smoke runbook 01（2026-07-07）

### 公共底座判断

本包命中跨端职位闭环演示链路，但没有新增职位状态、权限码、共享 DTO、Prisma schema/migration、shared-kernel 枚举命名或前端页面逻辑。改动限定在 API test/script/docs：复用既有职位 HTTP contract、dev-file persistence、公开 miniapp DTO 和 admin audit task list 口径，补一个可重复执行的本地演示 smoke 与 runbook，帮助组长和用户在正式验收前做 API 自检。

### 完成情况

- `apps/api/scripts/job-demo-closeout-smoke.ts`
  - 新增本地演示 smoke runner，默认打 `http://127.0.0.1:3001`。
  - 顺序覆盖：
    1. health
    2. 企业创建草稿
    3. 企业提交审核
    4. 平台审核通过
    5. 企业发布职位
    6. 平台审核任务列表 `all`
    7. 平台审核任务列表 `status=approved`
    8. 小程序公开职位列表
    9. 小程序公开职位详情
  - 成功时输出每一步 `ok` 和最终 `职位闭环演示 smoke 自检通过`，并显式声明“这是演示 smoke，不代表生产化闭环”。
  - 默认只复用 dev header/session，不接真实登录、RBAC、外部服务。
- `apps/api/test/job-demo-closeout-smoke-runner-contract.test.ts`
  - 新增 smoke runner contract，锁住 smoke 步骤名、命令入口、文案口径和 runbook 引用。
  - 明确不允许把本包表述成“生产化闭环”。
- `apps/api/package.json`
  - 新增 `smoke:job-demo-closeout` 命令。
  - `pnpm --filter @nuanyi/api test` 现在包含 `job-demo-closeout-smoke-runner-contract.test.ts`，避免后续 smoke/runbook 入口漂移。
- `docs/tasks/api/job-demo-closeout-smoke.md`
  - 新增职位闭环演示 runbook，写清：
    - 一条命令怎么跑
    - 预期检查点
    - 失败时先查哪些接口
    - 当前默认 dev session/header 假设
    - 剩余生产化债务

### Smoke / runbook 如何跑

默认命令：

- `pnpm --filter @nuanyi/api smoke:job-demo-closeout`

等价命令：

- `pnpm --filter @nuanyi/api exec tsx scripts/job-demo-closeout-smoke.ts`

默认 base URL：

- `http://127.0.0.1:3001`

默认 smoke 成功后应看到：

1. admin audit task `all` 非空并包含当前职位
2. admin audit task `status=approved` 包含同一职位
3. miniapp list 按唯一标题能查到同一 `jobId`
4. miniapp detail 返回同一 `jobId` 和公开 DTO 核心字段

### 给用户验收用的 API 检查清单

这只是验收前置自检与可复现演示包，最终结果仍待用户亲自确认。

1. 启动 API 3001：
   - `PORT=3001 pnpm --filter @nuanyi/api start:dev`
2. 运行演示 smoke：
   - `pnpm --filter @nuanyi/api smoke:job-demo-closeout`
3. 预期：
   - health 为 200
   - 平台审核任务列表 `all/approved` 均能查到本次职位
   - 小程序 list/detail 都能返回同一 `jobId`
4. 失败时优先看：
   - `/api/v1/health`
   - `/api/v1/admin/job-posting-audit-tasks?page=1&pageSize=20`
   - `/api/v1/admin/job-posting-audit-tasks?status=approved&page=1&pageSize=20`
   - `/api/v1/miniapp/jobs?keyword=<uniqueTitle>&city=杭州市`
   - `/api/v1/miniapp/jobs/:jobId`

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/job-demo-closeout-smoke-runner-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

### 风险与服务状态

- 风险：本包没有新增运行时业务能力，只是把已有职位闭环、自检命令和检查路径收口成演示 smoke/runbook。若底层职位闭环、audit task list 或 miniapp public DTO 后续被改坏，smoke 会报错，但不会自动修复底层问题。
- 风险：当前 smoke 依赖 dev header/session 和本地 API 可写状态；不适用于真实生产认证/RBAC 路径。
- 风险：本包不等于生产化完成。真实 Postgres/正式登录/RBAC/data scope/audit-log/OSS 仍是后续债务。
- 服务状态：本包只改 test/script/docs，不改 API runtime 业务语义；合入主仓后如 3001 已运行旧代码，建议按 runbook 使用当前代码启动的 API 做演示前置自检。
- git：分支 `test/api-job-demo-closeout-smoke-runbook-20260707`，完成后应 commit、clean、不 push。

## 本轮交接：miniapp job detail fields contract 01（2026-07-07）

### 公共底座判断

本包命中跨端公开职位 DTO 字段语义，但没有新增职位状态、权限码、枚举命名、Prisma schema/migration，也没有改 shared-kernel。原因是本轮所需字段 `headcount/workTime/benefits/description` 已存在于 shared `JobPostingDto` 和 API domain record；缺口只在 miniapp public DTO 投影层，所以修复限定在 `apps/api/src/modules/apps/miniapp/jobs/*` 与对应 contract 测试。

### 完成情况

- `apps/api/src/modules/apps/miniapp/jobs/job-posting.dto.ts`
  - miniapp public DTO 明确补齐：
    - `headcount`
    - `benefits`
    - `workTime`
    - `companyDescription`
  - 保持既有 `title/companyName/salary/city/address/experienceRequirement/educationRequirement/tags/accessibilityTags/description/publishedAt/status=published` 契约不变。
- `apps/api/src/modules/apps/miniapp/jobs/job-posting.application-service.ts`
  - `toPublicDto()` 现在公开透传 domain 中已存在的 `headcount`、`benefits`、`workTime`。
  - `companyDescription` 目前没有真实后端来源，明确返回安全 `null`，避免前端猜值或 API 伪造企业介绍。
  - 公开职位 list/detail 仍只返回 `approved/published` 可见职位，并继续统一投影 `status=published`；排序仍保持 canonical order，不恢复求职期望过滤。
- `apps/api/test/job-posting-flow.test.ts`
  - 新增 miniapp application-service contract，锁住公开 detail 至少带 `headcount`，默认无 `workTime/benefits/companyDescription` 时分别表现为 `null / [] / null`，且不泄露 `auditTaskId/rejectReason`。
- `apps/api/test/job-posting-http-contract.test.ts`
  - 新增 HTTP contract，锁住企业草稿/提交审核/平台审核通过/企业发布后，小程序公开 list/detail 可直接拿到：
    - `headcount`
    - `city/province/district/address`
    - `experienceRequirement/educationRequirement`
    - `tags/accessibilityTags`
    - `benefits`
    - `workTime`
    - `description`
    - `companyDescription=null`
    - `publishedAt/updatedAt`

### 字段契约结果

- 已稳定公开：
  - `title`
  - `companyId`
  - `companyName`
  - `salaryMode`
  - `salaryRange`
  - `salaryMin`
  - `salaryMax`
  - `salaryMonths`
  - `headcount`
  - `experienceRequirement`
  - `educationRequirement`
  - `tags`
  - `accessibilityTags`
  - `benefits`
  - `description`
  - `workTime`
  - `province`
  - `city`
  - `district`
  - `address`
  - `latitude`
  - `longitude`
  - `status`（继续投影为 `published`）
  - `publishedAt`
  - `updatedAt`
- 当前安全空值：
  - `companyDescription: null`
- 继续不公开：
  - `auditTaskId`
  - `rejectReason`
  - raw diagnostics/session/permission/source

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-flow.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

### 风险与服务状态

- 风险：`companyDescription` 当前仍无真实后端来源，本包只把它锁成安全 `null`。如果后续要展示企业介绍，应优先从企业资料/公司信息的真实公共底座来源接入，不应在职位接口里临时拼文案。
- 风险：本包没有改小程序端 adapter/source guard；当前前端是否立刻消费 `headcount/workTime/benefits/companyDescription` 取决于后续前端任务，但 API 契约已经锁住。
- 服务状态：本包改了 API miniapp jobs runtime DTO 投影。合入主仓后需要重启 API 3001，再由组长或小程序工位复测 `/api/v1/miniapp/jobs` 与 `/api/v1/miniapp/jobs/:jobId`。
- git：分支 `feat/api-miniapp-job-detail-fields-contract-20260707`，完成后应 commit、clean、不 push。

## 本轮交接：job audit task list approved count fix 01（2026-07-07）

### 公共底座判断

本包命中职位状态和平台审核任务共享响应语义，但没有新增职位状态、权限码、DTO、审计字段、Prisma schema/migration，也没有改 shared-kernel。修复仅落在 API job domain/admin audit task 查询口径：公开职位仍保持 `published`，平台审核任务历史继续以 `approved` 被识别，不让公开职位链路和审核任务链路的数据源错位。

### 完成情况

- `apps/api/src/modules/domain/jobs/job-posting.domain-service.ts`
  - `listAuditTasks()` 不再把 repository 中已变为 `published` 的职位审核任务直接过滤掉。
  - `status=approved` 查询现在会同时匹配内部 `approved` 与 `published` 任务。
  - admin audit task 输出对 `published` 统一投影为 `approved`，让平台端现有 tab / adapter 能继续识别为“已通过”。
- `apps/api/test/job-posting-flow.test.ts`
  - 新增 domain contract：企业提交审核 -> 平台审核通过 -> 企业发布后，`listAuditTasks({})` 和 `listAuditTasks({ status: JobStatus.Approved })` 仍包含同一条审核任务，且对外状态为 `approved`。
- `apps/api/test/job-posting-http-contract.test.ts`
  - 新增 HTTP contract：企业草稿/提交审核/平台审核通过/企业发布后，`GET /api/v1/admin/job-posting-audit-tasks` 与 `GET /api/v1/admin/job-posting-audit-tasks?status=approved` 都能查到这条任务，`auditTaskId` 与提审时一致，状态为 `approved`。
- 未改小程序公开职位 list/detail 行为；公开链路仍只返回 `status=published` 的用户态投影，并保持 canonical order。
- 未改 RBAC/session/auth/Prisma schema/shared-kernel/前端。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-flow.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

补充只读 smoke 证据：

- `curl -sS -H 'x-admin-session-account-id: admin-1' 'http://127.0.0.1:3001/api/v1/admin/job-posting-audit-tasks?page=1&pageSize=20'`
- `curl -sS -H 'x-admin-session-account-id: admin-1' 'http://127.0.0.1:3001/api/v1/admin/job-posting-audit-tasks?status=approved&page=1&pageSize=20'`

当前 3001 现网返回都包含 `job-7 / job-posting-audit-7`，`status='approved'`，说明平台“全部/已通过 0”根因确实在 API 审核任务列表口径，而不是小程序公开职位链路。

### 风险与服务状态

- 风险：本包不做历史 dev-file 数据迁移。如果旧本地 `tmp/api-job-posting-store.json` 中已有 `published` 职位但早期链路没有写 `auditTaskId`，这类旧数据仍不会凭空出现在平台审核任务列表里；当前修复覆盖的是新链路和已有 auditTask 映射的 reload 口径。
- 风险：平台端 tab 计数是否立刻恢复，取决于平台页面是否直接以 API items/pagination 统计；就 API 侧看，“全部”和 `status=approved` 已能返回任务，不需要平台端为“published 兼容 approved”再补额外逻辑。
- 服务状态：本包改了 API runtime domain query 行为。当前 worktree 尚未重启 3001；合入主仓后需要重启 API 3001，再由平台端或组长复测 `/api/v1/admin/job-posting-audit-tasks`。
- git：分支 `fix/api-job-audit-task-list-approved-count-20260707`，完成后应 commit、clean、不 push。

## 本轮交接：RBAC thin seam mainline ready 02（2026-07-07）

### 公共底座判断

本包命中公共底座 RBAC/权限组织边界，但不新增权限码、角色码、数据范围、DTO、Prisma schema/migration 或外部依赖。只在 API foundation auth 层补 NestJS 风格最薄 decorator/guard seam，继续复用 shared-kernel `PlatformPermissionCode/EnterprisePermissionCode`、现有 `route-permission-registry` 和 `AuthorizationPolicyService`。未引入 CASL/Casbin，未复制外部业务代码。

### 完成情况

- 新增 `apps/api/src/modules/foundation/auth/route-permission.decorator.ts`
  - `@RequireRoutePermission(routeKey)` 只写 route key metadata。
  - metadata key 为 `REQUIRE_ROUTE_PERMISSION_METADATA_KEY`，route key 类型来自既有 `RbacP0RouteKey`。
- 新增 `apps/api/src/modules/foundation/auth/route-permission.guard.ts`
  - `RoutePermissionGuard` 使用 Nest `Reflector` 读取 handler/class metadata。
  - 无 metadata 时放行，作为可接入 seam。
  - 有 metadata 时只读取 `request.requestContext`，委托 `AuthorizationPolicyService.assertRoutePermission(requestContext, routeKey)`。
  - 缺 `requestContext` 返回结构化 401：`AUTH_REQUEST_CONTEXT_REQUIRED` / `登录状态已失效`。
  - 不包含 raw permission 判断、role map、session raw、policy source、route registry 复制逻辑。
- `apps/api/src/modules/foundation/auth/auth.module.ts`
  - 注册并导出 `RoutePermissionGuard`，但不全局注册、不批量接 controller。
- `apps/api/test/rbac-session-seam-contract.test.ts`
  - 补 decorator/guard contract：metadata 写入、guard 委托 policy、无 metadata 放行、缺 context 401、权限不足 403 且不泄露权限码/角色/session/routeKey。
  - 补 source guard：guard 必须保持 thin seam，不含 `PermissionCode/RoleCode` raw 判断，不含 CASL/Casbin，不直接 new 401/403。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

### 风险与服务状态

- 风险：这是 thin seam，不是 RBAC production ready；真实 permission backend/config source、真实 SSO/session、完整 data scope、audit-log production writer、Postgres replay 仍未完成。
- 风险：本包未把 guard 套到任何 controller，现有 route 行为和 `runtimeEnforced` 数量不变；下一步需要 route-by-route 接入，并配套 requestContext 注入/真实 session/数据范围 contract。
- 服务状态：本包新增 auth provider/export，但未全局注册 guard、未改 controller/runtime route 行为；合入主仓后无需因用户验收路径强制重启。若后续接入 controller，则需重启 API 3001 并跑目标 route smoke。
- git：分支 `refactor/api-rbac-thin-seam-mainline-ready-20260707`，验证通过后 commit、clean、不 push。

## 本轮交接：job persistence miniapp ranking 01（2026-07-07）

### 公共底座判断

本包命中职位闭环持久化、职位状态历史和小程序公开列表排序契约。未新增职位状态、权限码、DTO、审计字段或 Prisma schema/migration；沿用公共底座既有职位状态口径：`approved/published` 对小程序公开可见，公开 DTO 仍统一投影 `status=published`。本包只把本地 dev runtime 从纯内存推进到 gitignored `tmp/` 文件持久化，并锁住 API canonical public list order；不声明生产持久化、用户验收或完整职位闭环完成。

### 完成情况

- `apps/api/src/modules/domain/jobs/job-posting.repository.ts`
  - `JobPostingRepository` 新增可选 `storageFilePath`，支持 JSON snapshot 读写。
  - 持久化覆盖 `jobs`、audit task 双向映射、audit history、`job/group/audit` sequence，避免 API 重启后企业新建/上架职位丢失和 ID 冲突。
  - 缺文件时保持空 store；坏文件不抛 500，回退空 store。
  - `listPublished()` 排序改为 API canonical order：`publishedAt` 倒序，若相同则 `companyId` 倒序。
- `apps/api/src/modules/domain/jobs/job-posting.persistence.ts` / `jobs.module.ts`
  - `JOB_POSTING_REPOSITORY` runtime provider 通过 persistence decision 创建。
  - 无 `DATABASE_URL` 的默认本地 dev runtime 改为 `devFile`，默认文件路径在 gitignored `tmp/api-job-posting-store.json`；可用 `NUNYI_API_JOB_POSTING_STORE_FILE` 覆盖，或 `NUNYI_API_JOB_POSTING_RUNTIME_PROVIDER=memory` 强制纯内存。
  - Prisma seam 仍只是可替换证据；`productionReady=false` 不变，不接真实 DB migration/事务化 UOW。
- `apps/api/src/app.diagnostics.ts`
  - `jobPosting.persistence` details 增加 `devFilePersistenceEnabled`，不输出文件路径、DB URL、权限码、route key、session raw 或 backend 细节。
  - 无 DB 默认预期：`runtimeProvider=devFile`、`devFilePersistenceEnabled=true`、`prismaSeamProvider=none`、`productionReady=false`。
- `apps/api/test/job-posting-flow.test.ts`
  - 新增 repository reload contract：保存草稿 -> 提审 -> 审核通过 -> 发布 -> 追加历史 -> 同一路径 new repository 后 company list/public list/audit mapping/history 均可读，后续 save 不复用旧 ID。
  - 新增小程序公开列表排序 contract：同 `publishedAt` 时按 `companyId` 倒序；应用服务 list 继承 repository canonical order。
- `apps/api/test/foundation-diagnostics-contract.test.ts`
  - 锁住 `devFile` diagnostic 与显式 memory fallback，仍不把本地文件持久化或 Prisma seam 标成生产完成。

### 给用户验收用的 API 检查清单

这只是验收前置自检与可复现 smoke，最终结果仍待用户亲自确认。

1. 合入主仓后重启 API 3001：
   - `PORT=3001 pnpm --filter @nuanyi/api start:dev`
2. 检查 health：
   - `curl -s http://127.0.0.1:3001/api/v1/health`
   - 预期：HTTP 200，`ok=true`。
3. 检查职位持久化 diagnostic：
   - `node -e "fetch('http://127.0.0.1:3001/api/v1/health').then(async r=>{const j=await r.json(); console.log(JSON.stringify(j.diagnostics.find(x=>x.key==='jobPosting.persistence'), null, 2));})"`
   - 无 `DATABASE_URL` 预期：`status=degraded`、`details.runtimeProvider='devFile'`、`details.devFilePersistenceEnabled=true`、`details.prismaSeamProvider='none'`、`details.productionReady=false`。
4. 可复现职位重启检查：
   - 企业端/API 创建并上架一个唯一标题职位。
   - 重启 API 3001。
   - 请求 `GET /api/v1/miniapp/jobs?keyword=<唯一标题>`，预期列表仍有该职位。
   - 请求 `GET /api/v1/miniapp/jobs/<jobId>`，预期 detail 可读且 `status=published`。
5. 失败时先看：
   - `/api/v1/health` 是否 200。
   - `jobPosting.persistence` 是否存在且 `runtimeProvider=devFile`。
   - API 是否重启到本 commit。
   - 若设置了 `NUNYI_API_JOB_POSTING_RUNTIME_PROVIDER=memory`，职位重启后丢失是预期 dev fallback，不是本包默认路径。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-flow.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

已执行临时 health smoke 并停止临时服务：

- 临时启动：`PORT=4316 pnpm --filter @nuanyi/api start:dev`
- 请求：`http://127.0.0.1:4316/api/v1/health`
- 结果：HTTP 200，`ok=true`，`jobPosting.persistence` 为 `status=degraded`，details 为 `mode=auto`、`databaseUrlConfigured=false`、`runtimeProvider=devFile`、`devFilePersistenceEnabled=true`、`prismaSeamProvider=none`、`productionReady=false`、`reason='DATABASE_URL is not configured; using local dev file persistence'`。

### 风险与服务状态

- 风险：这是 MVP/dev 轻量文件持久化，不是生产 DB 完成；真实 Postgres migration replay、职位写事务 UOW、生产 audit-log、真实 session/RBAC/data scope 仍未完成。
- 风险：文件 snapshot 是单进程本地开发路径，不适合多实例并发或生产部署；生产仍应切到 Prisma/Postgres 事务化 repository。
- 服务状态：本包改 API runtime provider 与 health diagnostics；合入主仓后需要重启 API 3001，再按上方检查清单做验收前置自检。
- git：分支 `fix/api-job-persistence-miniapp-ranking-20260707`，验证通过后 commit、clean、不 push。

## 本轮交接：job Prisma persistence diagnostic health 01（2026-07-07）

### 公共底座判断

本包命中职位闭环持久化可观测边界，但不新增职位状态、权限码、DTO、审计字段或 Prisma schema/migration。只把上一刀 `JobPostingPrismaRepository` seam 的 readiness 暴露到 foundation diagnostics，帮助组长/用户在验收前判断 API 当前用的是 in-memory runtime 还是 Prisma seam 证据；该 diagnostic 不代替用户验收，不声明 production persistence ready。

### 完成情况

- `apps/api/src/app.diagnostics.ts`
  - 新增 health-safe diagnostic key：`jobPosting.persistence`。
  - 新增 `createJobPostingPersistenceDiagnosticProvider()`，输出 `mode/databaseUrlConfigured/runtimeProvider/prismaSeamProvider/productionReady/reason`。
  - root diagnostics 通过 `JOB_POSTING_PERSISTENCE_DIAGNOSTIC` 注入该 provider；不改变 `/api/v1/health` 根 shape，只新增一条 diagnostics item。
- `apps/api/test/foundation-diagnostics-contract.test.ts`
  - 锁住无 `DATABASE_URL` 时 health 仍可 degraded 上报：`runtimeProvider=memory`、`prismaSeamProvider=none`、`productionReady=false`。
  - 锁住 fake Prisma seam 只验证 decision/provider，不连接真实 DB，仍 `productionReady=false`。
  - 锁住 diagnostic 不输出 DB URL、权限码、route key、session raw、backend URL 等敏感信息。
- 未切换 `JOB_POSTING_REPOSITORY` 默认 provider；未做 domain/app/controller async 改造；未改 Prisma schema/migration；未改企业端/平台端/小程序页面。

### 给用户验收用的 API 检查清单

这只是验收前置自检与可复现 smoke，最终结果仍待用户亲自确认。

1. 启动或确认 API 服务：
   - 主仓验收端口通常是 `http://127.0.0.1:3001`。
   - 本分支临时自检命令示例：`PORT=4315 pnpm --filter @nuanyi/api start:dev`。
2. 检查 health：
   - 命令：`curl -s http://127.0.0.1:3001/api/v1/health`
   - 预期：HTTP 200，JSON 根字段 `ok=true`。
3. 检查职位持久化 diagnostic：
   - 命令：
     `node -e "fetch('http://127.0.0.1:3001/api/v1/health').then(async r=>{const j=await r.json(); console.log(JSON.stringify(j.diagnostics.find(x=>x.key==='jobPosting.persistence'), null, 2));})"`
   - 无 `DATABASE_URL` 预期：
     `key=jobPosting.persistence`、`status=degraded`、`details.runtimeProvider=memory`、`details.prismaSeamProvider=none`、`details.productionReady=false`、`details.reason='DATABASE_URL is not configured'`。
   - 如果配置了 fake/本地 `DATABASE_URL` 且 Prisma delegates 完整，预期只能看到 `prismaSeamProvider=prisma` 和 `productionReady=false`；这只是 seam 证据，不代表真实 Postgres replay 或职位写入事务已完成。
4. 失败时先看：
   - `/api/v1/health` 是否 200。
   - `diagnostics.find(x => x.key === 'jobPosting.persistence')` 是否存在。
   - API 启动日志是否出现 `DATABASE_URL is not configured; Prisma connection is skipped for in-memory dev mode.`。
   - 若 health 缺 key，检查主仓是否已合入本分支 commit 并重启 API 3001。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/job-posting-flow.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

已执行临时 health smoke 并停止临时服务：

- 临时启动：`PORT=4315 pnpm --filter @nuanyi/api start:dev`
- 请求：`http://127.0.0.1:4315/api/v1/health`
- 结果：HTTP 200，`ok=true`，`jobPosting.persistence` 为 `status=degraded`，details 为 `mode=auto`、`databaseUrlConfigured=false`、`runtimeProvider=memory`、`prismaSeamProvider=none`、`productionReady=false`、`reason='DATABASE_URL is not configured'`。

### 风险与服务状态

- 风险：这是 health/diagnostic 可观测切片，不是生产 DB 完成，最终结果仍待用户亲自确认。现有职位闭环仍由同步 in-memory repository 承载；Prisma seam 后续仍需 async UOW cutover。
- 后续缺口：真实 Postgres migration replay、职位 save/submit/review/publish/offline 事务化 UOW、audit task/history/operation log 生产写入、production audit-log、真实 session/RBAC/data scope。
- 合入主仓后需要重启 API 3001，再按上方检查清单复测 `jobPosting.persistence`。
- git：分支 `feat/api-job-prisma-persistence-diagnostic-health-20260707`，完成后 commit、clean、不 push。

## 本轮交接：job Prisma repository seam 01（2026-07-07）

### 公共底座判断

本包命中职位闭环持久化边界，但不新增职位状态、权限码、DTO、审计字段或 Prisma schema/migration。沿用既有公共底座职位状态口径：`approved/published` 都是小程序公开可见，公开 DTO 统一投影 `published`。本轮只补 API domain jobs 的 Prisma repository seam 和 source/contract guard，不把真实 Postgres replay、事务化 UOW、生产审计历史写成完成。

### 完成情况

- 新增 `apps/api/src/modules/domain/jobs/job-posting.prisma-repository.ts`：
  - 定义 `JOB_POSTING_PRISMA_REPOSITORY`、`JobPostingPrismaClient`、`JobPostingPrismaRepositoryPort`。
  - 复用既有 `job-posting.prisma-mapper.ts`，覆盖 async seam：`save/update/createAuditTask/findById/findByAuditTaskId/findCurrentByAuditTaskId/listByCompany/listPublished/listAuditTasks/appendAuditHistory/listAuditHistory/listAuditHistoryByJobId`。
  - public list 继续用 `Approved/Published` 可见口径，查询过滤 `deletedAt/archivedAt=null`。
  - `productionReady=false`、`auditTrailMode='seam'` 明确这只是可替换 repository seam；audit task/history 是最小接入口，不冒充生产事务/审计完成。
- 新增 `apps/api/src/modules/domain/jobs/job-posting.persistence.ts`：
  - `createJobPostingPersistenceDecision()` 区分 no `DATABASE_URL`、forced memory、Prisma delegates incomplete、Prisma seam available。
  - 当前 `runtimeProvider` 固定为 `memory`，避免把同步职位 domain service 半切到 async Prisma。
  - `prismaSeamProvider='prisma'` 只代表 `DATABASE_URL` + delegates 完整时 seam 可用，`productionReady=false` 保持。
- `jobs.module.ts`：
  - 保持 `JOB_POSTING_REPOSITORY -> JobPostingRepository` 不变，现有 HTTP/job flow runtime 行为不变。
  - 额外导出 `JOB_POSTING_PRISMA_REPOSITORY` 与 `JOB_POSTING_PERSISTENCE_DIAGNOSTIC`，供后续 async UOW/production persistence cut 接入。
- `apps/api/test/job-posting-flow.test.ts`：
  - 补 Prisma seam double，锁住无 `DATABASE_URL` 时不启用 Prisma seam，有 `DATABASE_URL` 且 delegate 完整时可拿到 `JobPostingPrismaRepository`。
  - 断言 mapper round-trip 关键字段不丢：`jobId/title/companyId/status/salaryRange`。
  - 断言 persistence diagnostic 不输出 route key/permission internals，且不把 seam 标成 `productionReady=true`。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-flow.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本包改了 API domain/module runtime provider wiring，但没有改变现有业务 runtime provider 的默认路径，也没有改变 health diagnostics 输出；未启动临时 health smoke。合入主仓后如需要验证 Nest DI 导出，可重启 API 3001 后跑既有职位 HTTP smoke。

### 风险与服务状态

- 风险：这是 repository seam，不是生产 DB 完成。现有职位闭环仍由同步 in-memory repository 承载；Prisma seam 是 async 可替换入口，后续需要单独任务推进 domain/app service async UOW cutover。
- 后续缺口：真实 Postgres migration replay、事务化 save/submit/review/publish/offline UOW、audit task/history/operation log 完整生产写入、生产审计日志、真实 session/RBAC/data scope。
- 未改企业端/平台端/小程序页面；未改 shared-kernel；未改 Prisma schema/migration；未 push。
- git：分支 `feat/api-job-prisma-repository-seam-20260707`，完成后 commit、clean、不 push。

## 本轮交接：public job list/detail HTTP contract 02（2026-07-07）

### 公共底座判断

本包命中职位状态和跨端公开 DTO 验收边界，但没有新增状态、权限码、审计字段或 Prisma schema/migration。沿用既有公共底座口径：企业提交审核、平台审核通过后，公开职位流把 `approved/published` 都视为可见，小程序公开 DTO 统一投影 `status=published`；企业 `/publish` 保留为兼容动作。

### 完成情况

- 新增 `apps/api/test/job-posting-http-contract.test.ts`：
  - 启动真实 Nest `AppModule`，设置 `api/v1` global prefix，使用随机本地端口，不依赖外部服务。
  - 通过 HTTP 顺序执行：企业保存草稿 -> 企业提交审核 -> 平台审核通过 -> 企业发布 -> 小程序公开 list -> 小程序公开 detail。
  - 用唯一职位标题和城市过滤公开 list，确认不是默认 dev seed/mock，也不是空列表吞错。
  - 断言 list/detail 是同一 `jobId`，状态均为 `published`，薪资 range 保持，公开 detail 不暴露 `auditTaskId/rejectReason`。
  - 断言空查询返回空分页，缺失 detail 返回 HTTP 404 且不伪成功。
- 最小 runtime 修复：
  - `MiniappJobPostingApplicationService.get()` 复用既有 `mapJobPostingDomainError()`，把 domain `JobNotFound` 从未映射导致的 HTTP 500 收口为 HTTP 404。
  - 成功路径 DTO、职位状态口径、公开 list/detail 语义不变。
- 未改企业端/平台端/小程序页面；未改 shared-kernel；未改 Prisma schema/migration；未接真实登录/RBAC；未把职位生产持久化、审计日志或完整生产闭环写成完成。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-flow.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/job-posting-http-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

`@nuanyi/api test` 当前未串入新增 HTTP contract，因此本包单独列出并执行了 `test/job-posting-http-contract.test.ts`。

### 风险与服务状态

- 风险：职位链路仍是 dev/in-memory provider；后续 Prisma repository/adapter 仍需保持 `approved/published` 公开可见口径与 missing detail 404 口径。真实 production persistence、真实登录/RBAC、production audit-log 未完成。
- 服务状态：本包改了 API runtime application service；合入主仓后需要重启 API 3001，再用 `/api/v1/health` 和职位 HTTP list/detail smoke 验新行为。
- git：分支 `fix/api-public-job-list-detail-http-contract-20260707`，完成后 commit、clean、不 push。

## 本轮交接：field dictionary source foundation 01（2026-07-07）

### 公共底座判断

本包命中公共底座字段字典/枚举选项源边界。只做 shared-kernel/API 最小源头切片：企业性质/行业从 shared-kernel `enums/company` 消费，API 保留兼容 re-export；新增 source guard 锁住后续平台/企业筛选项和状态展示不能再在 API 侧私造第二份稳定字典。未改 Prisma schema/migration，未改前端/小程序/企业端/平台端页面，未新增业务状态、权限码、日志字段或生产 RBAC/审计口径。

### 完成情况

- 新增 `packages/shared-kernel/src/enums/company.ts`：
  - `companyNatureOptions` / `CompanyNature`
  - `companyIndustryOptions` / `CompanyIndustry`
- `packages/shared-kernel/src/enums/index.ts` 导出 company 字典；`packages/shared-kernel/src/contracts/index.ts` 保留原 `companyNatureOptions/companyIndustryOptions` 兼容导出，避免破坏企业端/平台端既有 import。
- `apps/api/src/modules/domain/company-onboarding/company-onboarding.contracts.ts` 删除本地企业性质/行业数组定义，改为从 `@nuanyi/shared-kernel` re-export；domain service 既有校验仍消费同名导出，运行语义不变。
- 新增 `apps/api/test/field-dictionary-source-guard.test.ts` 并接入 `@nuanyi/api test`，锁住：
  - 简历学历/经验字典源来自 shared-kernel，且不包含“不限”。
  - 企业性质/行业字典源来自 shared-kernel。
  - 审核、投递、面试、职位、线索状态 meta 均有 shared-kernel 出口。
  - API company onboarding contract 不得再次定义第二份 company nature/industry 数组。
- `packages/shared-kernel/type-tests/enterprise-contracts.typecheck.ts` 补 `CompanyNature/CompanyIndustry` 类型样例；`packages/shared-kernel/README.md` 补字段字典源头说明。
- 本刀没有建立 runtime 字典 endpoint；没有把残疾类别/等级强行写成稳定字典。残疾类别/等级目前仍散在残疾证业务输入、seed 和 contract 测试中，后续需要独立任务按字段字典协议收口。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/field-dictionary-source-guard.test.ts`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/shared-kernel typecheck`
- `pnpm --filter @nuanyi/shared-kernel lint`
- `pnpm --filter @nuanyi/shared-kernel build`
- `git diff --check`

本包未改 API controller/route/DTO runtime 输出、未改 health diagnostics、未改 Prisma schema/migration，因此无需临时 health smoke 或重启 3001。API build 未跑：本刀 API 侧只有 source guard、package test script 和 company onboarding contract import/re-export 调整，已由 API typecheck/lint 和目标 guard 覆盖；shared-kernel 因源码新增已跑 typecheck/lint/build。

### 风险与服务状态

- 风险：这是字段字典源头第一刀，不是字段字典/枚举选项全量完成；残疾类别/等级、职位要求选项、更多行业细分和 runtime 字典接口仍未收口。后续端侧筛选项应从 shared-kernel/API/adapter 出口消费，不应在页面私造常量。
- 服务状态：不改 API 用户可见行为、不改 health diagnostics 输出、不影响当前验收服务；无需重启 API。
- git：分支 `refactor/api-field-dictionary-source-slim-20260707`，完成后 commit、clean、不 push。

## 本轮交接：API test helper slim 02（2026-07-07）

### 公共底座判断

本包是 API 测试/diagnostics guard 可维护性收敛，仅改 `apps/api/test`、新增 test-only helper 与 API handoff/current-snapshot。未改 `apps/api/src` 运行时代码，未改 shared-kernel，未改 Prisma schema/migration，未改企业端/平台端/小程序页面；不新增共享状态、权限码、DTO、业务流程或操作日志字段。

### 完成情况

- 新增 `apps/api/test/helpers/foundation-diagnostics-test-helpers.ts`，集中放置 test-only helper：
  - `assertNoForbiddenDiagnosticText()`：统一 diagnostics/error payload 禁止敏感字段泄露断言。
  - `assertNoSensitiveAuthErrorLeak()`：统一 auth error body 的 token/session/config/internal map 泄露断言。
  - `assertRbacProductionBlockerSummary()`：统一 RBAC `productionReady=false`、`runtimeEnforced` 与三大 blocker 摘要断言。
  - `findDiagnosticItem()`：统一 health diagnostics 按 key 查找并显式断言存在。
- 小范围替换重复调用点：
  - `foundation-diagnostics-contract.test.ts` 复用 forbidden diagnostics helper、RBAC blocker summary helper 和 health diagnostic lookup helper。
  - `rbac-session-seam-contract.test.ts` 复用 auth error leak helper 与 RBAC blocker summary helper。
- 已审计但未强迁移：`job-posting-flow.test.ts`、resume-lead Prisma write/read contract 高耦合于业务流程，本包不改；大型 deepEqual contract、source guard 字符串扫描、structured 503/403 多处具体 shape 仍保留原位，避免测试语义变宽。
- 不影响 RBAC runtime enforcement、resume-lead、job-posting、interview 真实业务主链路；不改变 `/api/v1/health` 输出。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `git diff --check`

本包只改 test/docs，不改 API runtime diagnostics，因此无需临时 health smoke 或重启 3001；未跑 build，因为没有运行时代码、构建配置、类型导出或包产物变化。

### 风险与服务状态

- 风险：测试 helper 抽取只做低风险重复点命名，未迁移高耦合流程测试；后续如果继续瘦身，建议围绕 structured 503/403 shape 做更窄 helper。
- 服务状态：不改运行时代码、不改 health diagnostics 输出、不影响当前验收服务；无需重启 API。
- git：分支 `refactor/api-test-helper-slim-20260707`，完成后 commit、clean、不 push。

## 本轮交接：RBAC-P0 production backend/data-scope/audit seam pack（2026-07-06）

### 公共底座判断

本包涉及 foundation auth/RBAC、data scope enforcement 与 audit-log writer seam，命中公共底座权限/数据范围/审计日志边界。只改 `apps/api` 与 API handoff/current-snapshot；未改 shared-kernel 权限码，未改企业端/平台端/小程序页面，未接真实外部密钥，未做 Prisma migration。

### 完成情况

- real permission backend/config source adapter cut：
  - 在 `ProductionPolicySourcePort` 后补 `PRODUCTION_POLICY_BACKEND_EVIDENCE_ENV` 与 `createProductionPolicySourceFromBackendEvidence()`，提供无密钥本地 backend evidence seam。
  - diagnostics 继续区分 unconfigured、invalid config、local managed config、external backend missing；新增 `productionBackendReady=false` 与 backend adapter count。
  - 即使本地 backend evidence 存在，也只证明 adapter seam，不把 `productionReady` 改 true，不输出权限码全集、角色映射、route key、token/session raw、source id 或配置 payload。
- data scope enforcement hardening cut：
  - 新增 `evaluateDataScopeEnforcementHardening()`，明确 admin disability read family 已是 route-level enforced/scoped query/reviewer-or-company scope evidence。
  - candidate self scope、write consistency、跨 surface 完整 data scope 仍是 gap；不新增 route runtime enforcement，`runtimeEnforced=8/64` 保持。
- foundation audit-log production writer seam cut：
  - 新增 `ProductionAuditLogWriterAdapter` 与 `evaluateAuditLogProductionWriterSeam()`。
  - event envelope 增加安全字段 `actorKind/resourceKind/action/outcome/correlationIdPresent`，不记录用户隐私、session raw 或 business payload。
  - production writer adapter 默认无 durable sink，`foundationAuditLog=1` blocker 保持；in-process smoke 不伪装成 production writer。
- `rbac.routePermissionMetadata` diagnostics 继续 health-safe，仅输出 count/boolean/reason；`productionReady=false`。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

runtime diagnostics 已改，已执行临时 health smoke：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200。
- `rbac.routePermissionMetadata.details.productionReady=false`。
- `runtimeEnforcedCounts.total=8`，`bySurface.admin=8`，未误升 enterprise/miniapp。
- `backendAdapter.productionReady=false`，`productionBackendReady=0`，`productionBackendReady` blocker 保持。
- `dataScopeHardening.routeFamilyCounts={ enforced: 1, gap: 3 }`，`completeDataScopeEnforcement=1`。
- `auditProductionWriterSeam.productionReady=false`，`durableSink=0`，`foundationAuditLog=1`。
- blocker 保持：`realPermissionSource=1`、`completeDataScopeEnforcement=1`、`foundationAuditLog=1`。
- health-safe leak check passed：未输出权限码全集、角色映射、route key、token/session raw、用户隐私、managed config payload/source id、审计 writer 内部细节或 business payload。
- 临时 4314 服务已停止。

### 风险与服务状态

- 本包不是 RBAC 全量生产完成；只补可替换生产 adapter/seam。
- 剩余 blocker 仍包含：真实 permission backend/config source production readiness、真实 SSO/session、完整 data scope enforcement、foundation audit-log durable production writer、Postgres migration replay。
- 合入主仓后需要重启 3001 刷新 `/api/v1/health` diagnostics。
- 未触碰 `packages/shared-kernel`，不需要 shared-kernel 三件套。

## 本轮交接：RBAC-P0 runtime enforcement cut pack（2026-07-06）

### 公共底座判断

本包涉及 RBAC route permission runtime enforcement、managed policy config source runtime evidence、foundation audit-log writer event envelope smoke 与 health diagnostics，命中公共底座权限/数据范围/审计日志边界。只改 `apps/api` 与 API handoff/current-snapshot；未改 shared-kernel 权限码，未改前端，未接真实外部服务/密钥，未做 Prisma migration。

### 完成情况

- admin disability read family runtime enforcement cut：
  - 基于已有真实链路证据，仅将 `admin.disabilityCertification.tasks.list/detail/logs/statusHistory` 四条 read route 从 candidate 推进到 `runtimeEnforced=true`。
  - 证据：controller/application service 均先 resolve admin session，再调用 `AuthorizationPolicyService.assertRoutePermission()`；list 下推 `reviewerAccountId`，detail/logs/status-history 先走 `getByIdForReviewer()` scoped lookup。
  - 未提升其他 registry-only/candidate route；admin material open route family 仍 blocked/degraded；`productionReady=false` 保持。
- managed config source runtime evidence cut：
  - 继续复用 `ProductionPolicySourcePort` 的 env/file/config object managed local config seam，contract 锁住 unconfigured、invalid config、local managed config、external backend missing 四类口径。
  - local/managed evidence 只证明本地 config runtime evidence；没有真实 external permission backend 时 `realPermissionBackend=1` / `realPermissionSource=1` blocker 仍保持。
  - diagnostics 只输出 count/boolean/reason，不输出权限码全集、角色映射、route key、token/session raw、source id 或配置 payload。
- audit writer in-process event smoke cut：
  - `InProcessAuditLogWriter` contract 覆盖 review action、material view、lead write、enterprise application/interview action 四类安全 event envelope。
  - envelope 只包含 `category/schemaVersion/correlationIdPresent/contains*`，不写用户隐私、session raw 或 business payload。
  - production writer 未接，`foundationAuditLog=1` blocker 保持。
- `rbac.routePermissionMetadata` health-safe diagnostics 当前口径：`routeCount=64`、`runtimeEnforced=8`、`registryOnly=56`、`candidate=0`、`blocked=1`、`productionReady=false`。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

runtime diagnostics 已改，已执行临时 health smoke：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200。
- `rbac.routePermissionMetadata.details.productionReady=false`。
- `runtimeEnforcedCounts.total=8`，`bySurface.admin=8`，未误升 enterprise/miniapp。
- `gapCategoryCounts={ runtimeEnforced: 8, registryOnly: 56 }`，`runtimeEnforcementStageCounts={ runtime_enforced: 8, candidate: 0, registry_only: 56, blocked: 1 }`。
- `adminReadEnforcementReadiness={ candidate: 0, blocked: 1, runtimeEnforced: 4, productionReady: false }`。
- blocker 保持：`realPermissionSource=1`、`completeDataScopeEnforcement=1`、`foundationAuditLog=1`。
- health-safe leak check passed：未输出权限码全集、角色映射、route key、token/session raw、用户隐私、managed config payload/source id、审计 writer 内部细节或 business payload。
- 临时 4314 服务已停止。

### 风险与服务状态

- 本包不是 RBAC 全量生产完成；只完成 admin disability read family 的最小真实 runtime enforcement cut。
- 剩余 blocker 仍包含：真实 permission backend/config source、真实 SSO/session、完整 data scope enforcement、foundation audit-log production writer、Postgres migration replay。
- 合入主仓后需要重启 3001 刷新 `/api/v1/health` diagnostics。
- 未触碰 `packages/shared-kernel`，不需要 shared-kernel 三件套。

## 本轮交接：RBAC-P0 real blocker narrowing pack（2026-07-06）

### 公共底座判断

本包涉及 RBAC 权限配置源、route-level data scope enforcement、foundation audit-log writer 与 health diagnostics，命中公共底座权限/数据范围/审计日志边界。只改 `apps/api` 与 API handoff/current-snapshot；未改 shared-kernel 权限码，未改前端，未接真实外部服务/密钥，未做 Prisma migration。

### 完成情况

- real permission/config source narrowing：
  - `ProductionPolicySourcePort` 在原 env schema 基础上补 `NUNYI_API_PRODUCTION_POLICY_MANAGED_CONFIG_FILE` 文件来源与 `createProductionPolicySourceFromConfig()` config object 来源。
  - managed config schema 内部收敛为 `version/sourceId/externalBackendConfigured`，health diagnostics 只输出 config identity 证据计数，不输出 source id 字段名或值；diagnostics 区分 unconfigured、invalid config、local managed config、external backend missing；坏配置仍结构化 503 `AUTH_POLICY_SOURCE_CONFIG_INVALID`。
  - 只输出 source/schema/backend evidence count/boolean/reason，不输出权限码全集、角色映射、route key、token/session raw 或配置 payload；无真实 external backend 时 `realPermissionBackend=1` blocker 保持。
- route-level data scope enforcement narrowing：
  - 新增 `evaluateRouteFamilyDataScopeNarrowing()`，输出 before/after counts 与 family candidate evidence。
  - 当前 admin disability read family 与 enterprise company scoped family 具备 promotion candidate evidence；candidate self family 与 write action consistency family 仍 blocked。
  - 不全量拦 route，不提升 route `runtimeEnforced`，`runtimeEnforced=4/64` 口径不变。
- foundation audit-log writer narrowing：
  - 新增 `InProcessAuditLogWriter`，可记录安全 event envelope：`category/schemaVersion/correlationIdPresent/contains*`，不承载用户隐私、session raw 或 business payload。
  - writer readiness 区分 event envelope/action category 已具备与 production sink 未配置；默认 production sink 仍 degraded，不写真实外部日志。
- `rbac.routePermissionMetadata` 继续只输出 health-safe count/boolean/reason；`productionReady=false`。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

runtime diagnostics 已改，已执行临时 health smoke：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200。
- `rbac.routePermissionMetadata.details.productionReady=false`，`runtimeEnforcedCounts.total=4`。
- `policyNarrowing`: `unconfigured=1`、`realPermissionSource=1`、`externalPermissionBackend=1`。
- `dataScopeNarrowing`: `runtimeEnforced=4`、`promotionCandidateFamilies=2`、`candidateSelfFamily=0`、`writeActionConsistencyFamily=0`、`completeDataScopeEnforcement=1`。
- `auditLogNarrowing`: `eventEnvelopeEvidence=true`、`actionCategoryCoverage=true`、`productionSinkConfigured=false`、`foundationAuditLog=1`。
- health-safe leak check passed：未输出权限码全集、角色映射、route key、token/session raw、用户隐私、managed config payload/source id、审计 writer 内部细节或 business payload。
- 临时 4314 服务已停止。

### 风险与服务状态

- 本包不是 RBAC 全量生产完成；只 narrowing 三大 blocker。
- 剩余 blocker 仍包含：真实 permission backend/config source、真实 SSO/session、完整 data scope enforcement、foundation audit-log production writer、Postgres migration replay。
- 合入主仓后需要重启 3001 刷新 `/api/v1/health` diagnostics。
- 未触碰 `packages/shared-kernel`，不需要 shared-kernel 三件套。

## 本轮交接：RBAC-P0 production readiness delta pack（2026-07-06）

### 公共底座判断

本包涉及 RBAC 权限配置源、route-level data scope enforcement、foundation audit-log writer 与 health diagnostics，命中公共底座权限/数据范围/审计日志边界。只改 `apps/api` 与 API handoff/current-snapshot；未改 shared-kernel 权限码，未改前端，未接真实外部服务/密钥，未做 Prisma migration。

### 完成情况

- `ProductionPolicySourcePort` 增加 managed policy config adapter delta：
  - 新增 `NUNYI_API_PRODUCTION_POLICY_MANAGED_CONFIG` JSON schema 解析入口，只接受 `version/managedPolicyConfig/externalPermissionBackend` 三个安全布尔字段。
  - schema 无效时返回结构化 503 `AUTH_POLICY_SOURCE_CONFIG_INVALID`，错误 body 不回显配置 payload、权限码、角色名、token 或 session raw。
  - diagnostics 只输出 `managedConfigSchemaValid/managedConfigSource/externalBackendAdapterConfigured/exposesPolicyPayload=false` 与 count/boolean/reason；无 external backend 时 `realPermissionBackend=1` blocker 保持。
- `DataScopeRuntimeEvidencePort` 增加 route-level data scope enforcement delta guard：
  - 新增 `evaluateDataScopeEnforcementDeltaGuard()`，按 admin reviewer scope、enterprise company scope、candidate self scope、list/detail/write action 一致性输出 evidence/blocker。
  - 只标识下一阶段 candidate 计数，不全量拦 route，不提升 route `runtimeEnforced`。
- `AuditLogWriterPort` 增加 writer delta：
  - 新增安全 event envelope，只有 `category/schemaVersion/contains*` 布尔字段，不承载用户隐私、session raw 或 business payload。
  - 新增 `evaluateAuditLogWriterDeltaGuard()`，覆盖审核动作、材料查看、线索写动作、企业投递/面试动作的 action category 与 production writer blocker。
  - 默认 `UnconfiguredAuditLogWriter` 仍 degraded，不写真实外部日志。
- `rbac.routePermissionMetadata` 继续只输出 health-safe count/boolean/reason；`productionReady=false`、`runtimeEnforced=4` 口径不变。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

runtime diagnostics 已改，已执行临时 health smoke：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200。
- `rbac.routePermissionMetadata.details.productionReady=false`，`runtimeEnforcedCounts.total=4`。
- `managedConfigDelta`: `managedConfigSchema=0`、`externalBackendAdapter=0`、`realPermissionBackend=1`。
- `routeLevelDelta`: `adminReadFamily=1`、`writeActionFamily=0`、`completeDataScopeEnforcement=1`。
- `writerDelta`: `eventEnvelopeSchema=1`、`productionWriter=0`、`foundationAuditLog=1`。
- health-safe leak check passed：未输出权限码全集、角色映射、route key、token/session raw、用户隐私、managed config payload、审计 writer 内部细节或 business payload。
- 临时 4314 服务已停止。

### 风险与服务状态

- 本包不是 RBAC 全量生产完成；只补 production readiness delta contract/source guard。
- 剩余 blocker 仍包含：真实 permission backend/config source、真实 SSO/session、完整 data scope enforcement、foundation audit-log production writer、Postgres migration replay。
- 合入主仓后需要重启 3001 刷新 `/api/v1/health` diagnostics。
- 未触碰 `packages/shared-kernel`，不需要 shared-kernel 三件套。

## 本轮交接：RBAC-P0 runtime promotion guard pack（2026-07-06）

### 公共底座判断

本包涉及 RBAC 权限配置源、data scope route promotion、foundation audit-log writer runtime action coverage 与 health diagnostics，命中公共底座权限/日志/接口观测边界。只改 `apps/api` 与 API handoff/current-snapshot；未改 shared-kernel 权限码，未接真实外部服务/密钥，未做 Prisma migration，未改三端页面。

### 完成情况

- `ProductionPolicySourcePort` 增加真实后端 promotion guard seam：
  - `ProductionPolicySourceDiagnostic` 新增 `externalBackendEvidence=false` 默认证据位。
  - 新增 `evaluateProductionPolicyPromotionGuard()`，明确 production promotion 至少需要 managed policy config + external permission backend 两类证据。
  - local/managed-local evidence 仍只算 contract evidence，`productionReady=false`、`realPermissionBackend=1` blocker 保持。
- `DataScopeRuntimeEvidencePort` 增加 route promotion guard：
  - 新增 `evaluateDataScopeRoutePromotionGuard()`，明确候选人本人态、平台 reviewer scope、企业 company scope、分页/详情 scoped query、写动作一致性缺口。
  - 只做 evidence matrix，不全量拦 route，不提升 `runtimeEnforced`。
- `AuditLogWriterPort` 增加 runtime action coverage guard：
  - 新增 `evaluateAuditLogActionCoverageGuard()`，覆盖审核动作、材料查看、线索写动作、企业投递/面试动作。
  - 默认 `UnconfiguredAuditLogWriter` 仍 degraded，不写真实外部日志，不输出用户隐私/session raw/business payload。
- `rbac.routePermissionMetadata` 继续只输出 health-safe count/boolean/reason；不输出权限码全集、角色映射、route key、token/session raw。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

runtime diagnostics 已改，已执行临时 health smoke：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200。
- `rbac.routePermissionMetadata.details.runtimeEnforcedCounts.total=4`。
- `realPermissionSourcePreflight.promotionChecklist.productionReady=false`，`externalPermissionBackend=0`，`realPermissionBackend=1`。
- `dataScopeEnforcementPreflight.promotionChecklist.productionReady=false`，`candidateSelfScope=0`，`writeActionScopeConsistency=0`，`completeDataScopeEnforcement=1`。
- `auditLogPreflight.promotionChecklist.productionReady=false`，`productionWriter=0`，`foundationAuditLog=1`。
- health-safe leak check passed：未输出权限码全集、角色映射、route key、token/session raw、用户隐私、审计 writer 内部细节或业务 payload。
- 临时 4314 服务已停止。

### 风险与服务状态

- 本包不是 RBAC 全量生产完成；只补 runtime promotion guard/smoke contract。
- 剩余 blocker 仍包含：真实 permission backend/config source、真实 session/SSO、完整 data scope enforcement、foundation audit-log production writer、Postgres migration replay。
- 合入主仓后需要重启 3001 刷新 `/api/v1/health` diagnostics。
- 未触碰 `packages/shared-kernel`，不需要 shared-kernel 三件套。

## 本轮交接：RBAC-P0 promotion preflight pack（2026-07-06）

### 公共底座判断

本包涉及 RBAC 权限配置源、data scope enforcement、foundation audit-log 与 health diagnostics，命中公共底座权限/日志/接口观测边界。只改 `apps/api` 与 API handoff/current-snapshot；未改 shared-kernel 权限码，未接真实外部服务/密钥，未做 Prisma migration，未改三端页面。

### 完成情况

- `realPermissionSourcePreflight` 新增 `promotionChecklist`：
  - 只输出 managed policy config、external permission backend、promotion guard、safe diagnostics 的 required/satisfied/blocker count。
  - local/managed-local evidence 只算 contract evidence；`productionReady=false`，`realPermissionBackend=1` blocker 保持。
  - 不输出权限码全集、角色映射、route key、token 或 session raw。
- `dataScopeEnforcementPreflight` 新增 `promotionChecklist`：
  - 明确完整 data scope promotion 还需要 route-level runtime enforcement、platform reviewer scope、enterprise company scope、candidate self scope、分页/详情 scoped query、写动作一致性。
  - 当前仅表达 evidence matrix，不全量拦 route，不提升 `runtimeEnforced`，不把 `productionReady` 改 true。
- `auditLogPreflight` 新增 `promotionChecklist`：
  - 覆盖 production writer、审核动作、材料查看、线索写动作、企业投递/面试动作、structured error shape。
  - 默认 `UnconfiguredAuditLogWriter` 下 `foundationAuditLog=1` blocker 保持，不向前端泄露内部权限源、审计 writer、session provider 细节。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

runtime diagnostics 已改，已执行临时 health smoke：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200。
- health 路径：`diagnostics.find(item => item.key === 'rbac.routePermissionMetadata').details`
- smoke 输出：
  - `runtimeEnforcedCounts.total=4`，未因 promotion checklist 提升 route。
  - `realPermissionSourcePreflight.promotionChecklist.productionReady=false`、`managedPolicyConfig=0`、`realPermissionBackend=1`。
  - `dataScopeEnforcementPreflight.promotionChecklist.productionReady=false`、`routeLevelRuntimeEnforcement=0`、`completeDataScopeEnforcement=1`。
  - `auditLogPreflight.promotionChecklist.productionReady=false`、`structuredErrorShape=1`、`foundationAuditLog=1`。
- 已检查未泄露权限码全集、角色映射、route key、token、session raw、审计 writer 内部细节、权限源内部细节或业务 payload。
- 临时服务已停止。

### 风险与服务状态

- 本包不是 RBAC 全量生产完成；只补 promotion checklist，不接真实 permission backend/config source、真实 SSO、真实 audit-log writer 或完整 data scope enforcement。
- 剩余 blocker 仍包含：真实 permission backend/config source、真实 session/SSO、完整 data scope enforcement、foundation audit-log production writer、Postgres migration replay。
- 合入主仓后需要重启 3001 刷新 `/api/v1/health` diagnostics。
- 未触碰 `packages/shared-kernel`，不需要 shared-kernel 三件套。

## 本轮交接：RBAC-P0 audit-log / data scope runtime seams（2026-07-06）

### 公共底座判断

本包涉及 foundation audit-log、RBAC data scope、health diagnostics 与 route promotion evidence，命中公共底座权限/日志/接口观测边界。只改 `apps/api` 与 API handoff/current-snapshot；未改 shared-kernel 权限码，未接真实外部服务/密钥，未做 Prisma migration，未改三端页面。

### 完成情况

- foundation 层新增 `AuditLogWriterPort` / `AUDIT_LOG_WRITER_DIAGNOSTIC` seam：
  - 默认 `UnconfiguredAuditLogWriter`，不写真实外部日志，不接密钥。
  - `auditLogPreflight` 继续覆盖审核动作、材料查看、线索写动作、企业投递/面试动作 required/satisfied/blocker count。
  - 默认 `productionReady=false`、`blockerCounts.foundationAuditLog=1`，health-safe 输出不含用户隐私、session raw 或业务 payload。
- foundation/auth 层新增 `DataScopeRuntimeEvidencePort` / `DATA_SCOPE_RUNTIME_EVIDENCE_DIAGNOSTIC` seam：
  - 基于现有 reviewer scope、scoped query、lead action scope 与 enterprise company scope 形成 runtime evidence 计数。
  - `enterpriseCompanyScope=1` 表示已有 company scope seam evidence；`completeDataScopeEnforcement=0` 与 `blockerCounts.completeDataScopeEnforcement=1` 保持完整 data scope 未完成口径。
  - 不全量拦 route、不把任何 route 升 `runtimeEnforced=true`、不把 `productionReady` 改 true。
- `rbac.routePermissionMetadata` diagnostics 改为消费 real policy source、data scope evidence、audit-log writer 三类 diagnostic port：
  - real permission source blocker 仍由 `ProductionPolicySourcePort` 提供。
  - data scope blocker 由 `DataScopeRuntimeEvidencePort` 提供。
  - audit-log blocker 由 `AuditLogWriterPort` 提供。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

runtime diagnostics 已改，已执行临时 health smoke：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200。
- health 路径：`diagnostics.find(item => item.key === 'rbac.routePermissionMetadata').details`
- smoke 输出：
  - `realPermissionSourcePreflight.productionReady=false`、`evidenceCounts.policySource=0`、`blockerCounts.realPermissionSource=1`。
  - `dataScopeEnforcementPreflight.productionReady=false`、`satisfiedEvidenceCounts.enterpriseCompanyScope=1`、`satisfiedEvidenceCounts.completeDataScopeEnforcement=0`、`blockerCounts.completeDataScopeEnforcement=1`。
  - `auditLogPreflight.productionReady=false`、`blockerCounts.foundationAuditLog=1`。
- 已检查未泄露权限码全集、角色映射、route key、token、session raw、用户隐私、业务 payload。
- 临时服务已停止。

### 风险与服务状态

- 本包不是 RBAC 全量生产完成；只把 audit-log writer 与 data scope runtime evidence 做成可注入、可测试、health-safe 的 production preflight seam。
- 剩余 blocker 仍包含：真实 permission backend/config source、真实 session/SSO、完整 data scope enforcement、foundation audit-log production writer、Postgres migration replay。
- 合入主仓后需要重启 3001 刷新 `/api/v1/health` diagnostics。
- 未触碰 `packages/shared-kernel`，不需要 shared-kernel 三件套。

## 本轮交接：RBAC-P0 data scope / audit-log preflight pack（2026-07-06）

### 公共底座判断

本包涉及 RBAC data scope、foundation audit-log、admin read promotion evidence 与 health diagnostics，命中公共底座权限/日志/接口观测边界。只改 `apps/api` 与 API handoff/current-snapshot；未改 shared-kernel 权限码，未接真实外部服务/密钥，未做 Prisma migration，未改三端页面。

### 完成情况

- `rbac.routePermissionMetadata` diagnostics 新增 `dataScopeEnforcementPreflight`：
  - required evidence：`reviewerDataScope/scopedReadQuery/leadActionScope/enterpriseCompanyScope`。
  - satisfied evidence：admin disability reviewer scope、scoped read query、lead action scope 已有 contract evidence；enterprise company/full data scope 仍为 blocker。
  - 默认 `productionReady=false`、`blockerCounts.completeDataScopeEnforcement=1`，不把任何 route 升 `runtimeEnforced=true`。
- 新增 `auditLogPreflight`：
  - required evidence 覆盖审核动作、材料查看、线索写动作、企业投递/面试动作。
  - 当前 foundation audit-log production writer 未配置，四类写/查看动作均保持 `satisfied=0`，`blockerCounts.foundationAuditLog=1`。
  - health-safe 输出只含 count/boolean/reason，不输出用户隐私、权限码、原始 session 或业务 payload。
- source/contract guard 补强：
  - `foundation-diagnostics-contract` 锁住 data scope/audit-log preflight shape、防泄露和 productionReady=false。
  - `rbac-session-seam-contract` 锁住 data scope/audit-log evidence 不能提升 candidate/registry-only route。
  - `disability-certification-production-guard` 锁住 diagnostics 必须包含 real policy source、data scope enforcement、audit-log 三类生产缺口。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

runtime diagnostics 已改，已执行临时 health smoke：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200。
- `/api/v1/health` 路径：
  - `diagnostics.find(item => item.key === 'rbac.routePermissionMetadata').details.dataScopeEnforcementPreflight`
  - `diagnostics.find(item => item.key === 'rbac.routePermissionMetadata').details.auditLogPreflight`
- smoke 输出：`realPermissionSourcePreflight.productionReady=false`、`evidenceCounts.policySource=0`、`blockerCounts.realPermissionSource=1`、`dataScopeEnforcementPreflight.productionReady=false`、`blockerCounts.completeDataScopeEnforcement=1`、`auditLogPreflight.productionReady=false`、`blockerCounts.foundationAuditLog=1`。
- 已检查未泄露 `LeadAssign/LeadFollow/AuditReview/PlatformPermissionCode/EnterprisePermissionCode/platform_admin/enterprise_admin/service_staff/service_supervisor/token/rawSession/permissionCode/roleMapping/internalRoleMap/admin.applicationLeads.assign/admin.disabilityCertification.tasks.list/routeKey/auditTaskId/materialId/candidateUserId/lead-demo`。
- 临时服务已停止。

### 风险与服务状态

- 本包不是 RBAC 全量生产完成；只把 data scope enforcement 与 audit-log 生产缺口纳入可验证 health-safe preflight。
- 剩余硬缺口：
  - 真实外部 session provider / SSO。
  - 真实 permission backend / managed config source。
  - 完整 data scope enforcement。
  - foundation audit-log production writer。
  - Postgres migration replay / 生产迁移验证。
- 合入主仓后需要重启 3001 刷新 `/api/v1/health` diagnostics。
- 未触碰 `packages/shared-kernel`，不需要 shared-kernel 三件套。

## 本轮交接：RBAC-P0 managed/local policy source adapter pack（2026-07-06）

### 公共底座判断

本包涉及 RBAC 权限配置源、admin read promotion evidence、diagnostics 和 auth error shape，命中公共底座权限/登录/接口观测边界。只改 `apps/api` 与 API handoff/current-snapshot；未改 shared-kernel 权限码，未接真实 SSO/权限后台/密钥，未做 Prisma migration，未改三端页面。

### 完成情况

- 在既有 `ProductionPolicySourcePort` 后补 managed/local config adapter contract：
  - 默认仍是 `UnconfiguredProductionPolicySource`，`requireConfigured()` 返回结构化 503 `AUTH_POLICY_SOURCE_UNCONFIGURED`。
  - `LocalTestProductionPolicySource` 继续只作为本地 wiring contract evidence。
  - 新增 `ManagedLocalProductionPolicySource`，由 `NUNYI_API_PRODUCTION_POLICY_SOURCE_MODE=managed_local_config` 选择，只证明 managed/local adapter contract wiring，不读取密钥、不接外部服务、不输出具体权限/角色映射。
- `rbac.routePermissionMetadata.details.realPermissionSourcePreflight` 增加 `managedConfigEvidence`：
  - 默认未配置时仍 `configured=false`、`productionReady=false`、`evidenceCounts.policySource=0`、`blockerCounts.realPermissionSource=1`。
  - local/managed test evidence 均只能表达 contract evidence；`productionReady` 仍为 false，route `runtimeEnforced` 计数保持 4。
  - health-safe 输出只含 count/boolean/source/reason，不输出权限码全集、角色映射、route key、token 或 session raw。
- admin disability read family promotion preflight/source guard 补强：
  - promotion 必须同时需要 real session source、real permission source、reviewer data scope、scoped query、material policy boundary。
  - `rbac-session-seam-contract` 锁住 local/managed policy evidence 不能把 candidate/registry-only route 升 `runtimeEnforced=true`。
  - `disability-certification-production-guard` 锁住 managed-local adapter 仍是安全 contract evidence，不是生产完成态。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

runtime diagnostics 已改，已执行临时 health smoke：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200。
- health 路径：`diagnostics.find(item => item.key === 'rbac.routePermissionMetadata').details.realPermissionSourcePreflight`
- smoke 输出：`productionReady=false`、`configured=false`、`evidenceCounts.policySource=0`、`blockerCounts.realPermissionSource=1`、`source='unconfigured'`、`contractEvidence=false`、`managedConfigEvidence=false`。
- 已检查未泄露 `LeadAssign/LeadFollow/AuditReview/PlatformPermissionCode/EnterprisePermissionCode/platform_admin/enterprise_admin/service_staff/service_supervisor/token/rawSession/permissionCode/roleMapping/internalRoleMap/admin.applicationLeads.assign/admin.disabilityCertification.tasks.list/routeKey`。
- 临时服务已停止。

### 风险与服务状态

- 本包不是 RBAC 全量生产完成；只建立 managed/local policy source adapter contract 与 preflight evidence 口径。
- 剩余硬缺口：
  - 真实外部 session provider / SSO。
  - 真实 permission backend / managed config source。
  - 完整 data scope enforcement。
  - foundation audit-log。
  - Postgres migration replay / 生产迁移验证。
- 合入主仓后需要重启 3001 刷新 `/api/v1/health` diagnostics。
- 未触碰 `packages/shared-kernel`，不需要 shared-kernel 三件套。

## 本轮交接：RBAC-P0 production source pack（2026-07-06）

### 公共底座判断

本包涉及 RBAC 权限配置源、route promotion evidence、diagnostics 和 auth error shape，命中公共底座权限/登录/接口观测边界。只改 `apps/api` 与 API handoff/current-snapshot；未改 shared-kernel 权限码，未接真实 SSO/权限后台/密钥，未做 Prisma migration，未改三端页面。

### 完成情况

- foundation auth/RBAC 层新增 `ProductionPolicySourcePort`：
  - 默认 `UnconfiguredProductionPolicySource`，`requireConfigured()` 返回结构化 503 `AUTH_POLICY_SOURCE_UNCONFIGURED`，不返回 500。
  - `LocalTestProductionPolicySource` 只作为本地安全 config source contract evidence，来源由 `NUNYI_API_PRODUCTION_POLICY_SOURCE_MODE=local_test_config` 选择；不读取密钥、不接外部服务、不输出具体权限/角色映射。
  - `AuthModule` 导出 `PRODUCTION_POLICY_SOURCE` 与 `PRODUCTION_POLICY_SOURCE_DIAGNOSTIC`，root diagnostics 通过该 diagnostic adapter seam 汇总。
- `rbac.routePermissionMetadata.details.realPermissionSourcePreflight` 改为消费 policy source diagnostic：
  - 默认未配置时仍 `configured=false`、`productionReady=false`、`evidenceCounts.policySource=0`、`blockerCounts.realPermissionSource=1`。
  - local-test evidence 只能把 `policySource=1` / `contractEvidence=true` 表达为 contract evidence；`productionReady` 仍为 false，route `runtimeEnforced` 计数不变。
  - health-safe 输出只含 count/boolean/source/reason，不输出权限码全集、角色映射、route key、token 或 session raw。
- source/contract guard 补强：
  - `foundation-diagnostics-contract` 覆盖 unconfigured 503、local-test contract evidence、默认 blocked preflight 与 no-leak。
  - `rbac-session-seam-contract` 锁住 candidate/registry-only route 不能因 local-test policy evidence 升 `runtimeEnforced=true`，并确认 `AuthModule` 暴露 policy source port。
  - `disability-certification-production-guard` 锁住 policy source port 存在、默认安全未配置、diagnostics 通过 evidence/blocker counts 表达缺口。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

runtime diagnostics 已改，已执行临时 health smoke：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200。
- health 路径：`diagnostics.find(item => item.key === 'rbac.routePermissionMetadata').details.realPermissionSourcePreflight`
- smoke 输出：`productionReady=false`、`configured=false`、`evidenceCounts.policySource=0`、`blockerCounts.realPermissionSource=1`、`source='unconfigured'`、`contractEvidence=false`。
- 已检查未泄露 `LeadAssign/LeadFollow/AuditReview/PlatformPermissionCode/EnterprisePermissionCode/platform_admin/enterprise_admin/service_staff/service_supervisor/token/rawSession/permissionCode/roleMapping/internalRoleMap/admin.applicationLeads.assign/admin.disabilityCertification.tasks.list/routeKey`。
- 临时服务已停止。

### 风险与服务状态

- 本包不是 RBAC 全量生产完成；只建立 production policy/config source port 和 preflight 证据口径。
- 下一批硬缺口：
  - 真实外部 session provider / SSO。
  - 真实 permission backend / managed config source。
  - data scope enforcement 与 scoped query/source 全量落地。
  - foundation audit-log。
  - Postgres migration replay / 生产迁移验证。
- 合入主仓后需要重启 3001 刷新 `/api/v1/health` diagnostics。
- 未触碰 `packages/shared-kernel`，不需要 shared-kernel 三件套。

## 本轮交接：RBAC-P0 real permission/config source preflight（2026-07-06）

### 公共底座判断

本轮涉及 RBAC 权限源、route permission diagnostics、runtime enforcement promotion 前置证据，命中公共底座权限边界。只改 `apps/api` 与 API handoff/current-snapshot；未改 shared-kernel 权限码，未接外部 SSO/真实权限后台/密钥，未做 Prisma migration，未改三端页面。

### 完成情况

- `rbac.routePermissionMetadata` diagnostics 新增 health-safe `realPermissionSourcePreflight`：
  - 只输出 `configured=false`、`productionReady=false`、`evidenceCounts`、`blockerCounts`、`exposesPermissionCodes=false`、`exposesRoleMappings=false` 和安全 reason。
  - 明确 real session source / env token map 不等于 production RBAC policy source。
  - 当前 `policySource=0`、`blockerCounts.realPermissionSource=1`，继续 degraded。
- `adminReadPromotionPreflight` required/satisfied/blocker 加入 `realPermissionSource`：
  - required：`realSessionSource` + `realPermissionSource` + route wiring + reviewer data scope + scoped read query + material policy boundary。
  - satisfied 中 `realPermissionSource=0`，blocker 中 `realPermissionSource=1`。
  - 不把 admin read family 从 candidate 升到 `runtimeEnforced=true`。
- source/contract guard 补强：
  - `foundation-diagnostics-contract` 锁住 preflight shape 与防泄露。
  - `rbac-session-seam-contract` 锁住 promotion 前必须同时具备 real permission source 证据。
  - `disability-certification-production-guard` 锁住 diagnostics 必须保留 real permission source blocker，不能只因 real session/dev header/env token map 宣称生产完成。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`

runtime smoke 已执行：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200。
- health 路径：`diagnostics.find(item => item.key === 'rbac.routePermissionMetadata').details.realPermissionSourcePreflight`
- smoke 输出：`productionReady=false`、`configured=false`、`evidenceCounts.policySource=0`、`blockerCounts.realPermissionSource=1`。
- 已检查未泄露 `LeadAssign/AuditReview/platform_admin/enterprise_admin/token/rawSession/permissionCode/roleMapping/internalRoleMap/admin.applicationLeads.assign`。
- 临时服务已停止。

- `git diff --check`

### 风险与服务状态

- 本轮没有接外部 SSO、真实权限后台、真实权限配置数据库、密钥或 Prisma migration。
- RBAC 仍非全量生产完成；真实 session provider、production RBAC policy source、完整 data scope 和 audit-log 仍是后续 blocker。
- 合入主仓后需要重启 3001 刷新 `/api/v1/health` diagnostics。
- 本轮未触碰 `packages/shared-kernel`，不需要 shared-kernel 三件套。

## 本轮交接：再次邀约真实 Prisma write UOW seam（2026-07-06）

### 公共底座判断

本轮在二选一中选择 A：再次邀约真实 Prisma write UOW seam。涉及面试流程、application 状态历史和 interview 状态历史，命中公共底座流程/状态/日志边界；实现复用既有 shared-kernel `ApplicationStatus.InterviewInvited`、`InterviewStatus.PendingConfirmation` 与既有 DTO/权限码，不新增状态、权限码、DTO、日志字段，不改 Prisma schema/migration，不改三端页面。

### 完成情况

- enterprise reinvite 从同步 in-memory path 改为 async write seam：
  - `ResumeLeadInterviewDomainService.reinviteEnterpriseApplicationInterview()` 优先通过 scoped read repository 获取上一轮面试和 application。
  - 复用 `ResumeLeadApplicationDomainService.buildInterviewInvitedApplication()` 构造 application `InterviewInvited` 状态历史，不散落新状态机。
  - 复用 `ResumeLeadPrismaWriteRepository.inviteEnterpriseApplicationInterview()`，在同一 Prisma `$transaction` 内写 application 状态、application status history、lead application status sync、新 interview 与 interview status history。
  - enterprise application service/controller 已一路 `await`，write repo 存在时写失败会传播，不返回假成功。
- 未配置 Prisma write repo 时仍保留 in-memory fallback，用于 dev/验收 readiness；该路径明确 degraded，不声明投递/面试完整生产闭环。
- 本轮不做 B，不推进 admin read/write route runtime enforced；RBAC/data scope/真实 session 生产口径不变，`productionReady=false` 必须保留。

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-write-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-interview-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-domain-structure-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`

已执行 runtime smoke：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200。
- 真实状态流：enterprise mark suitable -> invite interview -> miniapp accept -> enterprise pending interview -> complete -> mark passed -> enterprise reinvite。
- reinvite smoke：`POST /api/v1/enterprise/interviews/:interviewId/actions/reinvite` HTTP 201，上一轮 `previous='passed'`，新面试 `next='pending_confirmation'`。
- 临时服务已停止。

- `git diff --check`

### 风险与服务状态

- 本轮没有接真实外部登录、完整 RBAC/data scope、foundation audit-log 或真实 OSS；`productionReady=false` 口径不变。
- enterprise reinvite 已纳入 Prisma UOW seam，但生产闭环仍依赖真实 session provider、权限配置源、enterprise data scope 与 audit-log 后续接入。
- 合入主仓后需要重启 3001 刷新 enterprise reinvite async/runtime 行为。
- 本轮未触碰 `packages/shared-kernel`，不需要 shared-kernel 三件套。

## 本轮交接：投递/面试/线索写事务 UOW 收口（2026-07-06）

### 公共底座判断

本轮涉及投递、面试、线索写流程、状态历史、跟进记录与错误边界，命中公共底座流程/状态/日志判断。实现只复用既有 shared-kernel 状态、DTO 与权限码，不新增状态、权限码、DTO、日志字段，不改 Prisma schema/migration，不改三端页面；只改 `apps/api` 与 API handoff/current-snapshot。

### 任务 1：写事务 UOW 覆盖

完成情况：

- 企业投递 create / mark suitable / mark not suitable / invite interview 已有 Prisma write UOW，本轮保持既有口径。
- 企业面试状态转移补真实 write repo seam：
  - `ResumeLeadPrismaWriteRepository.updateInterviewStatus()` 在同一个 Prisma `$transaction` 内执行 `interview.update` 与 `interviewStatusHistory.create`。
  - enterprise/candidate interview controller、application service、domain service 已一路 `await`，write repo 存在时写失败会向上抛出，不返回假成功。
- 平台线索 assign/follow/complete 补真实 write repo seam：
  - assign/complete 在同一 Prisma `$transaction` 内写 `applicationLead.update`。
  - follow 在同一 Prisma `$transaction` 内写 `applicationLead.update` 与 `applicationLeadFollowRecord.create`。
  - admin controller/application/domain 已一路 `await`；`HttpException` 原样透传，保留既有 401/403 `AUTH_PERMISSION_DENIED` 等错误 shape。
- write repo 未配置时仍使用 in-memory repository fallback，用于 dev/验收 readiness；该模式在文档中明确 degraded，生产闭环仍待后续。

### 任务 2：contract/source guard

完成情况：

- `resume-lead-prisma-write-contract` 覆盖面试状态转移、线索 assign/follow/complete 的 transaction delegate 调用顺序。
- `resume-lead-domain-structure-guard` 锁住 write repo 必须包含 `updateInterviewStatus()` / `updateAdminLead()`，并要求 domain await UOW，不得 `void` fire-and-forget。
- `rbac-session-seam-contract` 更新为 async 断言，确认线索 assign/follow/complete 低权限仍返回结构化 403，错误 body 不泄露权限码、角色名、session raw。
- 本轮不改真实 session/RBAC/data scope 生产口径；现有 `productionReady=false` / degraded diagnostics 继续表示未完成全量生产闭环。

### 任务 3：验证 / smoke / 服务状态

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-write-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-domain-structure-guard.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`

已执行 runtime smoke：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200。
- 默认 header `x-admin-session-account-id: admin-rbac-default`：
  - `POST /api/v1/admin/application-leads/lead-demo-1/assign` HTTP 201。
  - `POST /api/v1/admin/application-leads/lead-demo-1/follow-records` HTTP 201。
  - `POST /api/v1/admin/application-leads/lead-demo-1/complete` HTTP 201。
  - smoke 返回 `leadStatus='completed'`、`followRecords=1`。
- 临时服务已停止。

- `git diff --check`

### 风险与后续

- 这不是投递/面试/线索完整生产闭环：真实 session provider、完整 RBAC/data scope、foundation audit-log 与部分 enterprise route runtime enforcement 仍需后续分批接入。
- reinvite 仍未作为本轮真实 Prisma UOW 覆盖点；后续如接真实写路径，需要补同类 transaction contract。
- 本轮未触碰 `packages/shared-kernel`，不需要 shared-kernel 三件套。

## 本轮交接：RBAC-P0 real session source runtime seam（2026-07-06）

### 公共底座判断

本轮涉及 foundation auth/session source、RBAC-P0 admin read promotion evidence、health diagnostics 与 auth error shape，命中公共底座权限/登录/接口观测边界。只改 `apps/api` 与 API handoff/current-snapshot；未新增 shared-kernel 权限码、未改 DTO/status/Prisma schema/migration、未接外部登录服务/真实 OSS/密钥、未改三端页面。

### 任务 1：real session source runtime seam

完成情况：

- `NUNYI_API_SESSION_SOURCE_MODE=real` 仍禁用 `x-admin-session-*` dev header fallback。
- 新增最小 `EnvRealSessionSource`：
  - 只从 `Authorization: Bearer <credential>` 或 `Cookie: nuanyi_session=<credential>` / `Cookie: session=<credential>` 解析 session credential。
  - credential 映射来自 `NUNYI_API_REAL_SESSION_RECORDS` JSON，用于本地/验收验证真实 session source port，不接外部登录服务。
  - 无配置或非法配置时保持 unconfigured，`RealSessionAdapter` 结构化抛 `401 AUTH_REAL_SESSION_SOURCE_UNCONFIGURED`，不返回 500。
  - 已配置但 credential 缺失/不匹配时返回 null，由现有 session service 抛结构化 401 登录态必填。
- diagnostics：
  - `auth.sessionSource.details.source='signed_session'`、`realSessionEnabled=true`、`realSessionSourceConfigured=true` 表示 bearer/cookie source 已配置。
  - `productionReady=false` 明确这不是外部登录/SSO 生产完成态。
  - health 不输出 token、credential、raw session、权限全集、角色映射。

### 任务 2：admin read promotion preflight

完成情况：

- `adminReadPromotionPreflight` 已将 `realSessionSource` 移入 satisfied evidence。
- `blockerCounts={}`，表示当前 promotion preflight 的五类证据都有 contract/smoke evidence：
  - real session source
  - route permission wiring
  - reviewer data scope
  - scoped read query
  - material policy boundary
- 仍不把 admin 残疾证 read family 标成 `runtimeEnforced=true`，route registry stage 仍为 candidate。
- `productionReady=false` 仍保留：真实外部 session provider、权限配置源、完整 data scope/source 还未接完。

### 任务 3：安全 contract / health smoke

完成情况：

- `rbac-session-seam-contract` 覆盖：
  - real mode 未配置结构化 401。
  - configured real source 不接受 dev header fallback。
  - bearer/cookie credential 可解析 admin/enterprise/miniapp session。
  - diagnostics 不泄露 token/secret/raw session/权限全集/角色映射。
- `foundation-diagnostics-contract` 覆盖 configured/unconfigured session diagnostics shape 与 `productionReady=false`。
- `disability-certification-audit-contract` 覆盖 admin 残疾证 read family 可通过 bearer real session 访问，dev header 在 real adapter 下不可冒充。
- `disability-certification-production-guard` 锁住 admin disability read/material route 将 bearer/cookie 透传 session seam，并锁住 real source 不 fallback dev header。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/foundation/auth/session-adapter.ts` | 新增 bearer/cookie real session source port 实现、diagnostics、structured unconfigured boundary。 |
| `apps/api/src/modules/foundation/auth/admin-session.service.ts` | session resolve 接收统一 `SessionHeaderInput`。 |
| `apps/api/src/modules/apps/admin/disability-certifications/disability-certification.controller.ts` | admin 残疾证 read/review/log/history 透传 `Authorization` / `Cookie` 到 session seam。 |
| `apps/api/src/modules/foundation/files/material-access.controller.ts` | admin material route 透传 `Authorization` / `Cookie` 到 session seam。 |
| `apps/api/src/app.diagnostics.ts` | session diagnostics 输出 `productionReady=false`；admin read preflight satisfied 增加 real session source，blocker 清零。 |
| `apps/api/test/*` | 补 real session source、admin read bearer、diagnostics 防泄露与 source guard contract。 |
| `docs/tasks/api/current-snapshot.md` / `docs/tasks/api/task-handoff.md` | 更新本轮 real session source runtime seam、health 路径、剩余生产化债。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-audit-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 `packages/shared-kernel`，不跑 shared-kernel 三件套。

runtime smoke 已执行：

- 临时启动 API：`PORT=4314 NUNYI_API_SESSION_SOURCE_MODE=real NUNYI_API_REAL_SESSION_RECORDS=... pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200。
- health 可验证路径：
  - session：`diagnostics.find(item => item.key === 'auth.sessionSource').details`
  - admin read preflight：`diagnostics.find(item => item.key === 'rbac.routePermissionMetadata').details.adminReadPromotionPreflight`
- `auth.sessionSource.details` 输出：`mode='real'`、`adapter='real'`、`source='signed_session'`、`fallbackEnabled=false`、`realSessionEnabled=true`、`realSessionSourceConfigured=true`、`productionReady=false`。
- `adminReadPromotionPreflight` 输出：`satisfiedEvidenceCounts.realSessionSource=1`、`blockerCounts={}`、`productionReady=false`。
- bearer admin credential 访问 `/api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=20` HTTP 200。
- dev header-only 访问同一 read list HTTP 401，证明 real mode 不 fallback `x-admin-session-*`。
- health 输出未包含 token/secret/raw session/角色映射/权限全集/material storage 私有字段。
- 临时服务已停止。

### 风险与服务状态

- 本轮提供的是最小可运行 real session source seam，不是外部登录服务接入；`productionReady=false` 必须保留。
- `NUNYI_API_REAL_SESSION_RECORDS` 是本地/验收 token-to-session 映射源，不得放真实密钥；生产后续应替换为真实 session provider/SSO。
- admin read family preflight blocker 已清零，但 read routes 仍 candidate，未直接标 `runtimeEnforced=true`。
- material OSS safe URL / upload token / material session provider 不在本轮，`materialAccess.provider.productionReady=false` 仍是生产化债。
- 合入后需要重启 3001 刷新 auth diagnostics 与 bearer/cookie session 行为。

## 本轮交接：RBAC-P0 admin read scope seam（2026-07-06）

### 公共底座判断

本轮涉及 RBAC route permission、平台审核 read 数据范围、残疾证审核列表/详情/日志/状态历史读取边界与 diagnostics 可验证路径，命中公共底座权限/数据范围/接口观测边界。只改 `apps/api` 与 API handoff/current-snapshot；未新增 shared-kernel 权限码、未改 DTO/status/Prisma schema/migration、未接真实外部登录/密钥、未改三端页面。

### 任务 1：admin read reviewer scope + scoped query seam

完成情况：

- admin 残疾证 read family 仍保持 registry candidate，不改 `runtimeEnforced=true`：
  - list
  - detail
  - logs
  - status-history
- 四个 read 入口已接 `AuthorizationPolicyService.assertRoutePermission()`：
  - list/detail/logs/status-history 均使用既有 `AuditRead` route registry。
  - 默认 dev/test admin header 仍可读，低权限角色缺 `AuditRead` 时返回结构化 403 `AUTH_PERMISSION_DENIED`。
- `DisabilityCertificationAuditQuery` / repository search 增加 `reviewerAccountId` 内部 scope 参数：
  - list 将 reviewer account 下推到 repository。
  - detail/logs/status-history 先通过 `getByIdForReviewer()` 做 scoped lookup，再读取详情/日志/历史。
  - in-memory repository 与 Prisma repository 都有 scoped query evidence。
- 当前 scoped 口径：未分配审核任务 `reviewerId=null` 对当前 reviewer 可见；已审核任务仅原 reviewer 可见。该口径是最小 seam，后续真实 reviewer data scope/source 接入后可替换。

### 任务 2：source/contract guard

完成情况：

- `disability-certification-audit-contract` 覆盖：
  - 默认 admin read header 兼容。
  - 无 `AuditRead` 权限返回 403 `AUTH_PERMISSION_DENIED`，错误 body 不泄露权限码/角色/session raw/material storage 私有字段。
  - 其他 reviewer 读取已分配/已审核任务时不返回数据。
- `disability-certification-prisma-contract` 锁住 search where 带 `reviewerId in [reviewerAccountId, null]`，避免“未过滤全量读却标 scoped”。
- `rbac-session-seam-contract` 和 `disability-certification-production-guard` 锁住 read route wiring、`getByIdForReviewer()`、repository `reviewerAccountId` 与 diagnostics preflight counts。

### 任务 3：health/diagnostics smoke 可验证路径

完成情况：

- `adminReadPromotionPreflight` 的稳定 health 路径写清为：
  - `GET /api/v1/health`
  - 读取 `diagnostics.find(item => item.key === 'rbac.routePermissionMetadata').details.adminReadPromotionPreflight`
- 如果组长从默认 JSON 根路径直接找 `adminReadPromotionPreflight` 会读不到；它不在 root，而在 `rbac.routePermissionMetadata` diagnostic item 的 `details` 下。
- diagnostics 仍只输出 count/category，不输出 route key 全量、权限码、角色名、token/session raw、material storage 私有字段。
- preflight 更新为：
  - required evidence：real session source / route permission wiring / reviewer data scope / scoped read query / material policy boundary。
  - satisfied evidence：route permission registry / route permission wiring / reviewer data scope / scoped read query / structured error shape / material policy boundary。
  - blocker：real session source。
  - `productionReady=false`。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/apps/admin/disability-certifications/disability-certification.controller.ts` | read family 透传 admin session header/role header。 |
| `apps/api/src/modules/apps/admin/disability-certifications/disability-certification.application-service.ts` | read family 接 route permission，list/detail/logs/status-history 带 reviewer scope。 |
| `apps/api/src/modules/domain/disability-certification/disability-certification.contracts.ts` | 内部 query 增加 `reviewerAccountId`。 |
| `apps/api/src/modules/domain/disability-certification/disability-certification.domain-service.ts` | search 下推 reviewer scope，新增 `getByIdForReviewer()` scoped lookup。 |
| `apps/api/src/modules/domain/disability-certification/disability-certification.repository.ts` | in-memory search 增加 reviewer scoped filtering。 |
| `apps/api/src/modules/domain/disability-certification/disability-certification.prisma-repository.ts` | Prisma search where 增加 reviewer scoped filtering。 |
| `apps/api/src/app.diagnostics.ts` | admin read preflight satisfied/blocker counts 更新为 scoped seam 已满足、real session source 仍 blocked。 |
| `apps/api/test/*` | 补 admin read scoped query、permission error、diagnostics/source guard contract。 |
| `docs/tasks/api/current-snapshot.md` / `docs/tasks/api/task-handoff.md` | 更新本轮 scope seam、可验证路径、风险和验证。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-audit-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-prisma-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 `packages/shared-kernel`，不跑 shared-kernel 三件套。

runtime smoke 已执行：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200
- `adminReadPromotionPreflight` 可验证路径：`diagnostics[].key='rbac.routePermissionMetadata' -> details.adminReadPromotionPreflight`
- preflight 输出：
  - satisfied：`routePermissionRegistry=1`、`routePermissionWiring=1`、`reviewerDataScope=1`、`scopedReadQuery=1`、`structuredErrorShape=1`、`materialPolicyBoundary=1`
  - blocker：`realSessionSource=1`
  - `productionReady=false`
- 默认 admin header 访问 `/api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=20` HTTP 200。
- 显式低权限 `service_staff` 访问同一 read list HTTP 403，错误码 `AUTH_PERMISSION_DENIED`。
- health 输出未包含权限码、角色名、具体 route key、session raw、internal role map、material/storage 私有字段。
- 临时服务已停止。

### 风险与服务状态

- 本轮改了 admin 残疾证 read runtime 行为：read family 现在需要 admin session 且必须具备 `AuditRead`；默认 dev/test admin header 兼容，低权限 403 已由 contract 覆盖。
- 这不是生产 RBAC 完成态：真实 session source 仍是 blocker，`productionReady=false`；reviewer scope 当前使用 task `reviewerId` 最小口径，后续仍需接真实平台审核人 data scope/source。
- 合入后需要重启 3001 刷新 read 行为与 diagnostics。

## 本轮交接：RBAC-P0 admin read runtime promotion preflight（2026-07-06）

### 公共底座判断

本轮涉及 RBAC route permission metadata、admin 残疾证 read family runtime promotion 证据、reviewer data scope readiness 与 diagnostics/error shape 脱敏，命中公共底座权限/接口观测边界。只改 `apps/api` 与 API handoff/current-snapshot；未新增 shared-kernel 权限码、未改 DTO/status/Prisma schema/migration、未接真实外部登录/密钥、未改三端页面。

### 任务 1：admin read runtime promotion preflight contract

完成情况：

- `rbac.routePermissionMetadata` diagnostics 增加 `adminReadPromotionPreflight`，只输出 count/category 汇总。
- admin 残疾证 read family 保持 candidate，不升 `runtimeEnforced=true`：
  - list
  - detail
  - logs
  - status-history
- promotion required evidence 汇总为：
  - real session source
  - route permission wiring
  - reviewer data scope
  - scoped read query
  - material policy boundary
- 当前已满足证据仅为：
  - route permission registry
  - structured error shape
  - material policy boundary
- 当前 blockers 明确为：
  - real session source
  - reviewer data scope
  - scoped read query
- `productionReady=false`，不得把 candidate 或 blocked route 误标为生产 RBAC 完成。

### 任务 2：runtime promotion source guard

完成情况：

- `rbac-session-seam-contract` 锁住：
  - 当前 runtime enforced route 仍只有 4 个：残疾证审核 review、线索 assign/follow/complete。
  - admin 残疾证 read family 四个 route 仍是 candidate 且 `runtimeEnforced=false`。
  - read route 升级前必须具备真实 session source、route permission wiring、reviewer data scope、scoped read query 与 material policy boundary 证据。
- `disability-certification-production-guard` 锁住 diagnostics source 必须保留 preflight/blocker counts，且不得输出 route key 全量、权限码、角色映射、session raw 或材料私有字段。
- 本轮不改变 controller/service 行为，不新增强拦路径。

### 任务 3：safe diagnostics / error shape

完成情况：

- `foundation-diagnostics-contract` 覆盖 preflight details shape 与防泄露：
  - 不输出权限码全集、角色名、具体 route key、token/session raw、internal role map。
  - 不输出 `objectKey/bucket/signedUrl/secret/internalPath/storageRef/materialId`。
  - 不输出 header 名、reviewer scope 内部字段等实现细节。
- 401/403/real-mode unconfigured/material forbidden 仍沿用既有结构化错误 shape；本轮不改变错误码语义。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/app.diagnostics.ts` | `rbac.routePermissionMetadata` 增加 admin read promotion preflight 的 required/satisfied/blocker count 汇总。 |
| `apps/api/test/foundation-diagnostics-contract.test.ts` | 覆盖 preflight diagnostics shape、productionReady=false 与 health-safe 脱敏。 |
| `apps/api/test/rbac-session-seam-contract.test.ts` | 锁住 admin read candidate 不得误标 runtimeEnforced，并记录 promotion evidence/blocker contract。 |
| `apps/api/test/disability-certification-production-guard.test.ts` | source guard 锁住 preflight/blocker counts 与 diagnostics 不泄露。 |
| `docs/tasks/api/current-snapshot.md` / `docs/tasks/api/task-handoff.md` | 更新本轮 RBAC-P0 admin read promotion preflight 状态、风险和验证。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 `packages/shared-kernel`，不跑 shared-kernel 三件套。

runtime smoke 已执行：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200
- `adminReadPromotionPreflight.requiredEvidenceCounts={ realSessionSource: 1, routePermissionWiring: 1, reviewerDataScope: 1, scopedReadQuery: 1, materialPolicyBoundary: 1 }`
- `adminReadPromotionPreflight.satisfiedEvidenceCounts={ routePermissionRegistry: 1, structuredErrorShape: 1, materialPolicyBoundary: 1 }`
- `adminReadPromotionPreflight.blockerCounts={ realSessionSource: 1, reviewerDataScope: 1, scopedReadQuery: 1 }`
- `adminReadPromotionPreflight.productionReady=false`
- health 输出未包含权限码、角色名、具体 route key、session raw、internal role map、material/storage 私有字段。
- 临时服务已停止。

### 风险与服务状态

- 本轮仅补 diagnostics/contract/source guard，不接真实 session source、不接真实 data scope、不改 read query 行为。
- admin 残疾证 read family 仍为 candidate；promotion blockers 是真实 session source、reviewer data scope、scoped read query。
- 因修改 API runtime diagnostics，收口时需要临时 health smoke；合入后建议老梁重启 3001 刷新 diagnostics。

## 本轮交接：RBAC-P0 admin runtime read enforcement contract（2026-07-06）

### 公共底座判断

本轮涉及 RBAC route permission metadata、admin 残疾证审核 read/material 访问边界、data scope readiness 与 diagnostics/error shape，命中公共底座权限/文件材料/接口观测边界。只改 `apps/api` 与 API handoff/current-snapshot；未新增 shared-kernel 权限码、未改 DTO/status/Prisma schema/migration、未接真实外部登录/密钥、未改三端页面。

### 任务 1：admin 残疾证 read/material route family 候选 contract

完成情况：

- `route-permission-registry.ts` 新增 `runtimeEnforcementStage`：
  - `runtime_enforced`
  - `candidate`
  - `registry_only`
- 当前仍只有 4 个 route 为 `runtimeEnforced=true`：
  - 残疾证审核 review。
  - 线索 assign/follow/complete。
- admin 残疾证 read family 进入 `candidate`，但仍保持 `runtimeEnforced=false`：
  - list
  - detail
  - logs
  - status-history
- admin material open route family 当前以 diagnostics `blocked=1` 表达：
  - 已有 session + controlled material policy 边界。
  - 仍缺真实 session/source/data scope 完整接线，不放入 runtimeEnforced。
  - diagnostics 不输出具体 route key。

### 任务 2：runtime guard / source guard

完成情况：

- `rbac-session-seam-contract` 锁住：
  - 四个 runtime enforced route 仍是唯一强拦入口。
  - 四个 admin 残疾证 read route 只是 candidate，不得误标强拦。
  - admin material route family 保持实际 session + controlled policy 证据，但 RBAC/data scope 仍 blocked/degraded。
- `disability-certification-production-guard` 锁住：
  - `runtimeEnforced=true` route 必须有 `AuthorizationPolicyService.assertRoutePermission()` 或等价 wiring 证据。
  - app diagnostics source 不得暴露权限码、角色映射、具体 route key、token/session raw 或材料私有字段。
- 401/403/real-mode unconfigured/material forbidden 仍沿用既有结构化错误 shape，本轮不改变运行时错误码语义。

### 任务 3：diagnostics stage summary

完成情况：

- `rbac.routePermissionMetadata` details 新增：
  - `runtimeEnforcementStageCounts`
  - `adminReadEnforcementReadiness`
- 仅输出 count/category/stage 汇总：
  - `runtime_enforced=4`
  - `candidate=4`
  - `registry_only=56`
  - `blocked=1`
  - admin read readiness：`candidate=4`、`blocked=1`、`runtimeEnforced=0`、`productionReady=false`
- 不输出 route key 全量、权限码全集、角色名、token/session raw、internal role map 或 material storage 私有字段。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/foundation/auth/route-permission-registry.ts` | 新增 runtime enforcement rollout stage；admin 残疾证 read family 标 candidate，已强拦入口不变。 |
| `apps/api/src/app.diagnostics.ts` | `rbac.routePermissionMetadata` 增加 stage counts 与 admin read readiness summary。 |
| `apps/api/test/foundation-diagnostics-contract.test.ts` | 覆盖 stage/readiness diagnostics shape、count 与脱敏。 |
| `apps/api/test/rbac-session-seam-contract.test.ts` | 锁住 read family candidate、runtimeEnforced 四入口、material route family blocked/degraded 证据。 |
| `apps/api/test/disability-certification-production-guard.test.ts` | source guard 锁住 runtimeEnforced wiring evidence 与 diagnostics 不泄露。 |
| `docs/tasks/api/current-snapshot.md` / `docs/tasks/api/task-handoff.md` | 更新本轮 RBAC-P0 admin read enforcement candidate 状态、风险和验证。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 `packages/shared-kernel`，不跑 shared-kernel 三件套。

runtime smoke 已执行：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200
- `rbac.routePermissionMetadata` 输出 `runtimeEnforcementStageCounts={ runtime_enforced: 4, candidate: 4, registry_only: 56, blocked: 1 }`
- `adminReadEnforcementReadiness={ candidate: 4, blocked: 1, runtimeEnforced: 0, productionReady: false }`
- health 输出未包含权限码、角色名、具体 route key、token/session raw、internal role map、material/storage 私有字段。
- 临时服务已停止。

### 风险与服务状态

- 本轮只增加 metadata/diagnostics/test/source guard，不新增 controller 强拦路径；route response shape 不变。
- admin 残疾证 read family 只是候选，material open route family 仍 blocked/degraded；真实 session source、权限配置源、reviewer data scope、material data scope 仍未完成。
- 因修改 API runtime diagnostics，本分支已在 4314 完成 `/api/v1/health` smoke 并停服务；合入后建议老梁重启 3001 刷新 diagnostics。

## 本轮交接：RBAC-P0 runtime enforced gap matrix（2026-07-06）

### 公共底座判断

本轮涉及 route permission metadata、RBAC-P0 强鉴权覆盖缺口、data scope/action 观测摘要与 auth/material error shape 脱敏，命中公共底座权限/接口观测边界。只改 `apps/api` 与 API handoff/current-snapshot；未新增 shared-kernel 权限码、未改 DTO/status/Prisma schema/migration、未接真实外部登录/密钥、未改三端页面。

### 任务 1：runtimeEnforced/gap matrix contract

完成情况：

- 在 `rbac.routePermissionMetadata` diagnostics details 中追加只读汇总：
  - `runtimeEnforcedGapMatrix`
  - `gapCategoryCounts`
- matrix 只按 `surface/dataScope/action` 的既有分类输出 count，不输出 route key、权限码全集、角色映射、token/session raw。
- 当前统计口径：
  - `routeCount=64`
  - `runtimeEnforced=4`
  - `registryOnly=60`
  - admin read `registryOnly=15`
  - admin write `runtimeEnforced=4` / `registryOnly=5`
  - enterprise read/write `registryOnly=11/17`
  - miniapp read/write `registryOnly=6/6`

### 任务 2：已强鉴权入口与 registry-only 差异 guard

完成情况：

- contract 锁住当前仅以下 route 为 `runtimeEnforced=true`：
  - `admin.disabilityCertification.review`
  - `admin.applicationLeads.assign`
  - `admin.applicationLeads.follow`
  - `admin.applicationLeads.complete`
- contract 明确以下仍为 registry-only，不伪装完成：
  - 企业入驻审核 review。
  - 职位审核 review。
  - admin settings 写入口。
  - enterprise 职位/投递/面试写入口。
  - miniapp self 写入口。
- diagnostics 继续 `status=degraded` 且 `productionReady=false`，表示真实 session source、权限配置源和 data scope 仍未生产完成。

### 任务 3：error / diagnostics source guard

完成情况：

- `foundation-diagnostics-contract` 扩展 RBAC diagnostics 防泄露断言：
  - 不出现权限码、角色名、权限全集、route key、token/session raw、internal role map。
- `disability-certification-production-guard` 锁住 `app.diagnostics.ts` 不 import/export shared-kernel permission enum、header role preset、具体 route key 或 role mapping。
- 401/403/real-mode unconfigured/material forbidden 仍沿用既有结构化错误 shape；本轮不改变运行时错误码语义。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/app.diagnostics.ts` | `rbac.routePermissionMetadata` 增加 runtime enforced gap matrix 与 registry-only 汇总计数。 |
| `apps/api/test/foundation-diagnostics-contract.test.ts` | 覆盖 gap matrix shape、count、degraded/productionReady=false 和 health-safe 脱敏。 |
| `apps/api/test/rbac-session-seam-contract.test.ts` | 锁住 runtimeEnforced 四个入口与 registry-only 差异矩阵。 |
| `apps/api/test/disability-certification-production-guard.test.ts` | source guard 防止 diagnostics 暴露权限码、角色映射或具体 route key。 |
| `docs/tasks/api/current-snapshot.md` / `docs/tasks/api/task-handoff.md` | 更新本轮 RBAC-P0 gap matrix 状态、风险和验证。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`

本轮未触碰 `packages/shared-kernel`，不跑 shared-kernel 三件套。

runtime smoke 已执行：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200
- `rbac.routePermissionMetadata` 输出 `routeCount=64`、`runtimeEnforced=4`、`registryOnly=60`。
- `runtimeEnforcedGapMatrix` 输出 admin read `0/15`、admin write `4/5`、enterprise read `0/11`、enterprise write `0/17`、miniapp read `0/6`、miniapp write `0/6`，前者为 runtimeEnforced，后者为 registryOnly。
- health 输出未包含权限码、角色名、具体 route key、token/session raw、internal role map、material/storage 私有字段。
- 临时服务已停止。

### 风险与服务状态

- 本轮只增加 diagnostics/test/source guard，不新增 controller 强拦路径；route response shape 不变。
- `registryOnly=60` 是刻意暴露的缺口分类 count，不代表缺陷已修完；后续仍需分批接真实 session source、权限配置源、data scope 和 controller/service wiring。
- 因修改 API runtime diagnostics，本分支已在 4314 完成 `/api/v1/health` smoke 并停服务；合入后建议老梁重启 3001 刷新 diagnostics。

## 本轮交接：RBAC-P0 diagnostics scope observability（2026-07-06）

### 公共底座判断

本轮涉及 RBAC route metadata diagnostics、data scope 观测摘要、auth/material error shape 与材料 reviewer scope contract，命中公共底座权限/文件材料/接口观测边界。只改 `apps/api` 与 API handoff/current-snapshot；未新增 shared-kernel 权限码、未改 DTO/status/Prisma schema/migration、未接真实外部登录/密钥、未改三端页面。

### 任务 1：route permission metadata diagnostics contract

完成情况：

- 新增 `rbac.routePermissionMetadata` health-safe diagnostics provider。
- 输出只包含汇总信息：
  - `routeCount`
  - `surfaceCounts`
  - `dataScopeCounts`
  - `runtimeEnforcedCounts`
  - `exposesPermissionCodes=false`
  - `exposesRoleMappings=false`
  - `productionReady=false`
- 不输出：
  - 具体权限码全集。
  - 角色映射。
  - token/session raw。
  - internal role map。
- diagnostics 状态为 `degraded`，明确当前仍是 RBAC-P0 readiness/observability，不代表真实 RBAC/data scope 生产完成。

### 任务 2：admin data scope 最小 contract

完成情况：

- 在现有 material reviewer scope 基础上补更细 contract：
  - 默认 `reviewerAccountIds` 命中时允许访问。
  - 显式 reviewer scope port 返回 `false` 时，admin material route 返回 403 `MATERIAL_ACCESS_FORBIDDEN`。
  - 错误 body 不泄露 materialId、objectKey/bucket/signedUrl/storageRef、session raw 或权限信息。
- 未接真实 DB 大迁移、未接真实外部登录、未伪装生产 data scope 完成。

### 任务 3：error shape 回归

完成情况：

- `foundation-diagnostics-contract` 覆盖：
  - `AUTH_REAL_SESSION_SOURCE_UNCONFIGURED` 仍保持结构化边界。
  - `AUTH_PERMISSION_DENIED` 仍经 route registry + common auth error shape。
  - RBAC metadata diagnostics 不泄露权限码、角色名、权限全集、session raw、internal role map。
- `disability-certification-production-guard` 锁住：
  - RBAC diagnostics 只暴露 counts/surfaces/scopes/runtimeEnforcedCounts。
  - diagnostics source 不 import/export shared-kernel permission enum 或 header role preset。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/app.diagnostics.ts` | 新增 `rbac.routePermissionMetadata` health-safe diagnostics summary provider。 |
| `apps/api/test/foundation-diagnostics-contract.test.ts` | 覆盖 RBAC metadata diagnostics shape、counts、脱敏和 health registry 集成。 |
| `apps/api/test/rbac-session-seam-contract.test.ts` | 补 material reviewer scope port 显式拒绝 403 contract 与 metadata summary count guard。 |
| `apps/api/test/disability-certification-production-guard.test.ts` | 锁住 diagnostics 只输出 route metadata 汇总，不泄露权限码/角色映射。 |
| `docs/tasks/api/current-snapshot.md` / `docs/tasks/api/task-handoff.md` | 更新本轮 RBAC observability 状态、风险和验证。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 `packages/shared-kernel`，不跑 shared-kernel 三件套。

runtime smoke 已执行：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200
- `rbac.routePermissionMetadata` details 为：
  - `routeCount=64`
  - `surfaceCounts={ admin: 24, enterprise: 28, miniapp: 12 }`
  - `dataScopeCounts={ platform_global: 6, platform_audit_scope: 13, platform_lead_scope: 5, enterprise_company: 28, miniapp_self: 10, public: 2 }`
  - `runtimeEnforcedCounts={ total: 4, bySurface: { admin: 4, enterprise: 0, miniapp: 0 } }`
  - `exposesPermissionCodes=false`
  - `exposesRoleMappings=false`
  - `productionReady=false`
- health 输出未包含权限码、角色名、token/session raw、internal role map、material/storage 私有字段。
- 临时服务已停止。

### 风险与服务状态

- 本轮新增 health diagnostics provider，有 runtime 观测变化，但不新增 controller 强拦路径；route response shape 不变。
- 仍未完成真实 session source、真实权限配置源、真实 DB data scope、真实 OSS。
- `productionReady=false` 表示当前 RBAC/data scope/OSS 仍是 readiness/observability 状态。
- 因修改 API runtime diagnostics，本分支已在 4314 完成 `/api/v1/health` smoke 并停服务；合入后建议老梁重启 3001 刷新 diagnostics。

## 本轮交接：RBAC-P0 route permission scope contracts（2026-07-06）

### 公共底座判断

本轮涉及权限码映射、route permission registry、data scope 分类、auth/session 错误脱敏和材料 reviewer scope，命中公共底座权限/文件材料/接口观测边界。只改 `apps/api` 与 API handoff/current-snapshot；未新增 shared-kernel 权限码、未改 DTO/status/Prisma schema/migration、未接真实外部登录/密钥、未改三端页面。

### 任务 1：route permission registry guard 增强

完成情况：

- `route-permission-registry.ts` 在既有 permissions map 基础上新增 metadata：
  - `surface`: `admin | enterprise | miniapp`
  - `action`: `read | write`
  - `permissions`
  - `dataScope`
  - `runtimeEnforced`
- 保持旧接口兼容：
  - `getRequiredRoutePermissions(routeKey)` 仍返回原 permissions 数组。
  - 新增 `getRoutePermissionMetadata(routeKey)` 给后续 RBAC-P0 强鉴权与 data scope rollout 使用。
- 覆盖范围：
  - admin 审核中心/线索池/设置页。
  - enterprise 职位/投递简历/面试/企业资料/账号设置。
  - miniapp public/self route。
- metadata 口径：
  - 审核中心 route 为 `platform_audit_scope`。
  - 线索池 route 为 `platform_lead_scope`。
  - enterprise route 为 `enterprise_company`。
  - miniapp jobs list/detail 为 `public`，其余 miniapp 当前为 `miniapp_self`。
- `runtimeEnforced` 只标记当前已经运行时强鉴权的 admin 写入口：残疾证审核 review、线索 assign/follow/complete；没有伪装 registry-only route 已完成强拦。

### 任务 2：data scope contract 设计落点

完成情况：

- `material-access.policy.ts` 增加 `MaterialReviewerScopePort` 与 `UnconfiguredMaterialReviewerScope`。
- 当前行为：
  - 已有 `reviewerAccountIds` 的 material record 继续执行 reviewer allowlist。
  - 没有 `reviewerAccountIds` 且 reviewer scope port 未配置时，保持旧 auditTask 关联兼容口径。
  - 如果后续真实 port 返回 `false`，policy 会返回 403。
- 这只是 port/contract 落点，不接真实数据库迁移、不接真实 session source、不把完整 data scope 伪装成完成。

### 任务 3：diagnostics / error shape

完成情况：

- `foundation-diagnostics-contract` 补强 401/403/real-mode 未配置错误源码 guard：
  - auth error 继续走 `createAuthErrorShape` / `createAuthHttpException`。
  - `AUTH_REAL_SESSION_SOURCE_UNCONFIGURED` 保持结构化边界。
  - `AUTH_PERMISSION_DENIED` 继续经 route registry + common auth error shape。
- guard 锁住 diagnostics/error source 不泄露：
  - token / accessToken / refreshToken
  - raw session / session raw
  - 权限全集 / permission config / permission registry / permission set
  - internal role map / role preset
- 未引入 503 runtime 行为；real mode 未配置当前仍按上一轮约定保持结构化 401/unconfigured diagnostics。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/foundation/auth/route-permission-registry.ts` | 新增 route permission metadata、dataScope 分类、runtimeEnforced 标记与读取函数；旧 permissions API 保持兼容。 |
| `apps/api/src/modules/foundation/files/material-access.policy.ts` | 新增 material reviewer scope port/unconfigured 实现；保留既有 reviewerAccountIds runtime slice 与旧兼容口径。 |
| `apps/api/test/rbac-session-seam-contract.test.ts` | 覆盖 admin/enterprise/miniapp route metadata、dataScope、runtimeEnforced、material reviewer scope port。 |
| `apps/api/test/foundation-diagnostics-contract.test.ts` | 补 401/403/real-mode 未配置错误 shape 脱敏 source guard。 |
| `apps/api/test/disability-certification-production-guard.test.ts` | 锁住 route metadata/dataScope/source guard 与 material reviewer scope port 落点。 |
| `docs/tasks/api/current-snapshot.md` / `docs/tasks/api/task-handoff.md` | 更新本轮 RBAC-P0 contract 状态、风险和验证。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 `packages/shared-kernel`，不跑 shared-kernel 三件套。

runtime smoke 已执行：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200
- `auth.sessionSource` 默认 `mode='auto'` / `adapter='header'` / `fallbackEnabled=true`
- `materialAccess.provider` 为 `provider='dev'` / `realSafeUrlProviderConfigured=false` / `productionReady=false` / `returnsPrivateStorageFields=false`
- health 输出未包含 `objectKey/bucket/signedUrl/secret/internalPath/storageRef/materialId/rawSession/sessionSecret/permissionConfig/internalRoleMap/rawPermissions/permissionRegistry/permissionSet/accessToken/refreshToken`
- 临时服务已停止。

### 风险与服务状态

- 本轮没有接真实外部登录、真实权限配置源、真实 OSS 或真实数据库迁移。
- 本轮新增 metadata/port runtime seam，但不新增 controller 强拦路径；route response shape 不变。
- 因修改 API 运行时代码，合入后建议老梁重启 3001 刷新 route metadata 与 material reviewer scope runtime seam；本分支已在 4314 做临时 health smoke 并停服务。

## 本轮交接：RBAC-P0 real session source readiness（2026-07-06）

### 公共底座判断

本轮涉及 foundation auth/session seam、route permission registry、材料访问 data scope 与 health-safe diagnostics，命中公共底座权限/文件材料/接口观测边界。只改 `apps/api` 与 API handoff/current-snapshot；未新增 shared-kernel 权限码、未改 DTO/status/Prisma schema/migration、未接真实登录服务或密钥、未改三端页面。

### 任务 1：真实 session source readiness 接口收口

完成情况：

- `session-adapter.ts` 新增真实 session source port/interface：
  - `RealSessionSourcePort`
  - `RealSessionAdapter`
  - `createRealSessionSource()`
  - `UnconfiguredRealSessionSource`
- `NUNYI_API_SESSION_SOURCE_MODE=real` 现在明确使用 `adapter='real'`：
  - 不再 fallback header。
  - 未配置时 `resolveAdmin/resolveEnterprise/resolveMiniapp` 返回 `null`，由现有 session service 保持结构化 401。
  - `requireConfigured()` 提供稳定结构化错误 `AUTH_REAL_SESSION_SOURCE_UNCONFIGURED`。
- diagnostics 口径：
  - `auth.sessionSource.mode='real'`
  - `adapter='real'`
  - `source='unconfigured'`
  - `fallbackEnabled=false`
  - `realSessionSourceConfigured=false`
  - 不输出 token、raw session、权限全集或角色映射细节。

### 任务 2：权限映射 contract / source guard

完成情况：

- 继续复用 shared-kernel 现有 `PlatformPermissionCode` / `EnterprisePermissionCode` 与 role preset；本轮未新增权限码。
- `rbac-session-seam-contract` 继续锁住 route permission registry、`AuthorizationPolicyService.assertRoutePermission()`、header fallback role preset 与低权限 403 contract。
- source guard 明确真实 session source seam、结构化 error code、route registry 使用边界；缺权限码仍按公共底座流程进入 handoff，不在本轮扩 shared-kernel。

### 任务 3：data scope 设计落点与最小运行时切片

完成情况：

- 在 material access policy 增加首个 admin reviewer data-scope 运行时切片：
  - `MaterialAccessRecord.reviewerAccountIds?: string[]`
  - 有 reviewer 列表时，platform admin 必须在列表中才可访问材料。
  - 没有 reviewer 列表时保持旧行为兼容：有关联 audit task 的 admin 访问口径不变。
- contract 覆盖：
  - 指定 reviewer 访问材料返回 302。
  - 其他 admin 访问同材料返回 403 `MATERIAL_ACCESS_FORBIDDEN`。
  - 错误 body 不泄露 materialId/objectKey/bucket/signedUrl/storageRef/session raw。
- 这只是最小 data-scope 切片，不代表真实 RBAC/data scope 完成；真实 reviewer 来源仍需后续接真实 session/source 与 repository scope。

### 材料 provider 生产 readiness guard

同步收口：

- `SafeMaterialUrlProviderPort` diagnostics 增加：
  - `realSafeUrlProviderConfigured=false`
  - `uploadTokenProvider='dev' | 'unconfigured'`
  - `materialSessionProvider='dev' | 'unconfigured'`
  - `productionReady=false`
- 新增 port 落点：
  - `RealSafeMaterialUrlProviderPort`
  - `MaterialUploadTokenProviderPort`
  - `MaterialSessionProviderPort`
- 目的：当前 dev safe URL / dev upload / material session seam 不能被 health 或 handoff 误标为生产 OSS 完成态；仍不读取私有 env、不生成真实 signed URL、不泄露存储私有字段。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/foundation/auth/session-adapter.ts` | 新增真实 session source port/adapter/unconfigured 实现；`real` mode 不 fallback header；diagnostics 输出真实 source 配置状态。 |
| `apps/api/src/app.diagnostics.ts` | 输出 `realSessionSourceConfigured` 与 material provider readiness 字段。 |
| `apps/api/src/modules/foundation/files/material-access.policy.ts` | 增加 optional `reviewerAccountIds` admin data-scope 最小切片，保持无 reviewer 列表旧行为兼容。 |
| `apps/api/src/modules/foundation/files/material-access.ts` | material access diagnostics 增加 production readiness / real provider / upload token / material session 状态。 |
| `apps/api/src/modules/foundation/files/material-safe-url.provider.ts` | 增加真实 safe URL、upload token、material session provider port 落点和 diagnostics。 |
| `apps/api/test/foundation-diagnostics-contract.test.ts` | 覆盖 real session diagnostics 与 material readiness diagnostics 脱敏 shape。 |
| `apps/api/test/rbac-session-seam-contract.test.ts` | 覆盖 real mode 不 fallback header、unconfigured 结构化错误、材料 reviewer data-scope。 |
| `apps/api/test/disability-certification-production-guard.test.ts` | 锁住 material provider 仍为 dev/unconfigured 非生产态，不误标真实 OSS。 |
| `docs/tasks/api/current-snapshot.md` / `docs/tasks/api/task-handoff.md` | 更新本轮 RBAC-P0 real session source 与 data-scope 切片状态。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 `packages/shared-kernel`，未跑 shared-kernel 三件套。

runtime smoke 已执行：

- 临时启动 API：`PORT=4314 pnpm --filter @nuanyi/api start:dev`
- `/api/v1/health` HTTP 200
- `auth.sessionSource` 默认 `mode='auto'` / `adapter='header'` / `fallbackEnabled=true`
- `materialAccess.provider` 为 `provider='dev'` / `realSafeUrlProviderConfigured=false` / `productionReady=false` / `returnsPrivateStorageFields=false`
- health 输出未包含 `objectKey/bucket/signedUrl/secret/internalPath/storageRef/materialId/rawSession/sessionSecret/permissionConfig/internalRoleMap/rawPermissions`
- 临时服务已停止。

### 风险与服务状态

- 本轮有 runtime 行为变化：
  - `NUNYI_API_SESSION_SOURCE_MODE=real` 明确不再 header fallback；未配置真实 source 时保持结构化未登录/未配置边界，不伪装生产登录完成。
  - material access 在带 `reviewerAccountIds` 的 record 上会执行 reviewer data-scope；无 reviewer 列表保持兼容。
- 仍未完成：
  - 真实登录/session source 接入。
  - 真实权限配置源与组织/数据范围。
  - 真实 OSS safe URL provider、upload token provider、material session provider。
- 合入后需要重启 API 3001，以刷新 session diagnostics、material provider readiness diagnostics 与 material access policy runtime。
- 本分支已在 4314 做临时 health smoke 并停服务；当前未保持后台服务运行。

## 本轮交接：残疾证认证 API 收尾（2026-07-05）

### 公共底座判断

本轮涉及小程序残疾证认证 current/submission/upload preparation 共享 DTO、材料访问 provider seam 和结构化错误边界，命中公共底座共享契约/文件材料/流程判断。改动落在 `packages/shared-kernel`、API `foundation/files`、`apps/miniapp/disability-certification` 和残疾证 domain/repository。未改前端页面、未接真实 OSS/私有密钥、未改 Prisma schema/migration。

### 任务 1：小程序认证重新提交契约收口

完成情况：

- `MiniappDisabilityCertificationCurrentDto` 新增：
  - `canResubmit`
  - `resubmitMessage`
- 口径固定：
  - `status=rejected` 时 `canResubmit=true`
  - 其它状态 `canResubmit=false`
  - rejected 返回提示文案边界，由 API 当前返回 `resubmitMessage`，前端不需要本地发明重提规则
- 重新提交仍复用 `POST /api/v1/miniapp/disability-certification/submissions`
  - rejected 后允许重新提交
  - 状态回到 `platform_pending`
  - `rejectReason` 清空
  - `statusHistory` 保留被驳回和再次提交轨迹
- 非法输入和冲突继续走结构化 4xx/409，不返回 500。

### 任务 2：安全材料访问 provider 最小可用闭环

完成情况：

- `SAFE_MATERIAL_URL_PROVIDER` 由默认 `unconfigured` 调整为 dev 可用实现：
  - 已授权 admin/miniapp 访问材料时，不再永久卡在 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`
  - 当前返回 302 到已校验 public URL
- 安全边界保持：
  - route/policy/service/diagnostics 不返回 `objectKey/bucket/storageRef/internalPath/signedUrl/secret/materialId`
  - provider 只接受已校验 public URL，不生成真实 signed URL，不读取私有 env
- `materialAccess.provider` diagnostics 现口径：
  - `provider='dev'`
  - `safeUrlProvider='dev'`
  - `safeUrlProviderConfigured=true`
  - `controlledRouteConfigured=true`
  - 仍为 `degraded`，明确只是 dev 可用 seam，不是生产 OSS 完成态

### 任务 3：上传契约前置收口

完成情况：

- 新增 `POST /api/v1/miniapp/disability-certification/upload-preparations`
- shared-kernel 新增 `MiniappDisabilityCertificationUploadPreparationDto`
  - `mode`
  - `uploadToken`
  - `uploadMethod`
  - `uploadUrl`
  - `expiresAt`
  - `headers`
  - `maxFileSizeBytes`
  - `allowedMimeTypes`
  - `note`
- 当前只提供 dev seam：
  - 给前端稳定接线边界
  - `uploadMethod='POST'`
  - `uploadUrl` 指向 `POST /api/v1/materials/uploads/dev/:userId/:fileName`
  - dev upload endpoint 返回可提交给当前 submit 临时兼容输入的 public `fileUrl`
  - 不接真实 OSS
  - 不改变 submit 输入当前临时 `fileUrl` 兼容语义
- 替换点已明确：后续真实上传要把 submit input 从 `fileUrl` 迁移到 upload token/material session。

### 老梁 CR 修正：uploadUrl 不得指向 404

- 修正问题：`upload-preparations` 原先返回 `/api/v1/materials/uploads/dev/:userId/:fileName`，但 foundation materials controller 没有对应上传接收 endpoint，前端按契约调用会 404。
- 当前补齐：
  - shared-kernel upload preparation DTO 增加 `uploadMethod: 'POST'`
  - foundation files 增加 `POST /api/v1/materials/uploads/dev/:userId/:fileName`
  - response 为结构化 dev 成功结果，包含 public `fileUrl`、`fileName/mimeType/fileSize/mode/note`
  - response 不包含 `objectKey/storageRef/bucket/internalPath/signedUrl/secret`
- 仍然不是生产 OSS：
  - 不写真实文件
  - 不读取私有 env
  - 不生成 signed URL
  - 后续真实 OSS 要替换 dev upload endpoint，并把 submit input 从 public `fileUrl` 迁移到 upload token/material reference

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `packages/shared-kernel/src/contracts/index.ts` | 新增 `canResubmit/resubmitMessage` 与残疾证 upload preparation DTO；CR 修正增加 `uploadMethod='POST'`。 |
| `packages/shared-kernel/type-tests/admin-contracts.typecheck.ts` | 更新 shared contract type fixture，锁住 upload preparation method。 |
| `apps/api/src/modules/apps/miniapp/disability-certification/*` | miniapp current 派生 `canResubmit`，新增 `upload-preparations` dev seam。 |
| `apps/api/src/modules/domain/disability-certification/disability-certification.errors.ts` | 新增 upload preparation 结构化错误码。 |
| `apps/api/src/modules/apps/disability-certification-error.mapper.ts` | 将 upload preparation 非法输入映射到 400。 |
| `apps/api/src/modules/foundation/files/*` | dev safe URL provider 可用闭环、materials route 302、安全 diagnostics 口径更新；CR 修正新增 dev upload endpoint 接住 upload preparation URL。 |
| `apps/api/src/modules/domain/disability-certification/disability-certification.repository.ts` | material access lookup 增加已校验 public file URL 供 dev provider 使用。 |
| `apps/api/test/disability-certification-miniapp-contract.test.ts` | 覆盖 `canResubmit`、upload preparation seam，并实际调用返回的 dev upload URL。 |
| `apps/api/test/disability-certification-acceptance-contract.test.ts` | 覆盖 rejected current 的重提资格、upload preparation acceptance、dev upload endpoint 可命中。 |
| `apps/api/test/rbac-session-seam-contract.test.ts` | 覆盖已授权材料访问 302 到 dev safe URL、默认 lookup 未配置仍 403、dev upload response 不泄露私有存储字段。 |
| `apps/api/test/foundation-diagnostics-contract.test.ts` | 覆盖 `materialAccess.provider` dev diagnostics shape。 |
| `apps/api/test/disability-certification-production-guard.test.ts` | 锁住新 contract/guard/index：`canResubmit`、upload preparation seam、dev provider 临时边界。 |
| `docs/tasks/api/current-snapshot.md` / `docs/tasks/api/task-handoff.md` | 更新本轮摘要、风险、验证与服务说明。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/shared-kernel typecheck`
- `pnpm --filter @nuanyi/shared-kernel lint`
- `pnpm --filter @nuanyi/shared-kernel build`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-miniapp-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-acceptance-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

### 风险与服务状态

- 本轮有 runtime 变化：
  - miniapp upload preparation 新增接口
  - material dev upload 新增 `POST /api/v1/materials/uploads/dev/:userId/:fileName`
  - material access route 已授权场景从 403 变为 302 到 dev safe URL
  - miniapp current 增加 `canResubmit/resubmitMessage`
- `/api/v1/health` 的 `materialAccess.provider` diagnostics 也已同步到 `provider='dev'` / `safeUrlProvider='dev'` / `controlledRouteConfigured=true`，避免运行时与文档口径分叉
- 仍未完成的生产化边界：
  - 真实 OSS safe URL provider
  - 真实上传 token/material session
  - admin reviewer data scope
  - 真实 session/RBAC/data scope
- 合入前/后需要重启 API 并做：
  - `/api/v1/health`
  - `/api/v1/miniapp/disability-certification/current`
  - `POST /api/v1/miniapp/disability-certification/upload-preparations` 后调用返回的 `uploadMethod/uploadUrl`
  - `/api/v1/materials/:materialId/miniapp`
  - rejected 后重新提交 smoke

## 本轮交接：RBAC-P0 API 当前缺口盘点与 session fallback guard（2026-07-05）

### 公共底座判断

本轮复查 RBAC-P0 授权边界，属于公共底座权限模型和 foundation auth/session seam 收口。只复用 shared-kernel 现有权限码和 foundation `AuthorizationPolicyService` / route permission registry / `NUNYI_API_SESSION_SOURCE_MODE`；没有新增权限码、DTO、状态、Prisma schema/migration 或三端页面，不接真实 session，不接 OSS。

### 任务 1：RBAC-P0 API 当前缺口盘点文档化

已强鉴权 admin 写入口：

- 残疾证审核 review：`admin.disabilityCertification.review` -> `PlatformPermissionCode.AuditReview`。
- 线索 assign：`admin.applicationLeads.assign` -> `PlatformPermissionCode.LeadAssign`。
- 线索 follow：`admin.applicationLeads.follow` -> `PlatformPermissionCode.LeadFollow`。
- 线索 complete：`admin.applicationLeads.complete` -> `PlatformPermissionCode.LeadFollow`，当前不新增 `LeadComplete`。

仍未运行时强鉴权或只在 registry/guard 中登记的入口：

- admin 审核中心其他读入口、职位审核 review、企业入驻审核 review、设置页账号/角色/风险写入口仍主要停留在 registry/source guard 清单；后续接入前应补 controller/service wiring 和 contract。
- enterprise 职位、投递/简历、面试、企业资料、账号设置相关 route key 已在 registry 登记，但当前没有全量运行时强拦；需要真实 enterprise session source 和权限配置后分批接入。
- miniapp route key 当前多为空权限列表，主要用于 session seam/readiness，不代表生产 RBAC/data scope 已完成。
- 材料访问 route 当前有 session seam + ownership/lookup seam，但真实 reviewer data scope、真实 OSS safe URL provider、真实 session source 仍未完成。

边界说明：

- 现有 header fallback 是 dev/test 验收 seam，不能被 handoff、diagnostics 或后续任务误标为生产 RBAC 完成。
- `NUNYI_API_SESSION_SOURCE_MODE=real` 当前仍是 `unconfigured`，应返回真实 session 未配置的 diagnostics，而不是回退 header。

### 任务 2：session source mode / header fallback 安全 guard 收口

完成情况：

- `foundation-diagnostics-contract` 增加 session diagnostics 脱敏 guard，锁住 health-safe 输出不得包含 `token`、`sessionSecret`、raw session、权限全集、角色映射细节、具体角色名或具体权限码。
- 继续保留既有 session source mode contract：
  - `auto` / `header` 明确显示 header fallback enabled。
  - `real` 明确显示 source `unconfigured`、fallback disabled、real session disabled。
- 本轮不改 `HeaderSessionAdapter` / `NUNYI_API_SESSION_SOURCE_MODE` 行为，不新增 shared-kernel 权限码。

### 任务 3：Handoff / current-snapshot / 验证

完成情况：

- `task-handoff.md` 与 `current-snapshot.md` 已记录：
  - 已强鉴权入口清单。
  - registry-only / 未强鉴权缺口。
  - header fallback dev/test 边界和真实 session source 前置风险。
  - 本轮只改 guard/docs，未改 runtime，故无需重启 API。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/test/foundation-diagnostics-contract.test.ts` | 补 session diagnostics 脱敏 guard，防止 token/session/权限全集/角色映射细节进入 health-safe 输出。 |
| `docs/tasks/api/task-handoff.md` / `docs/tasks/api/current-snapshot.md` | 更新 RBAC-P0 当前缺口盘点、header fallback 边界和无需重启说明。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

### 风险与服务状态

- 本轮不改 API runtime，只补 guard/docs，因此无需重启 API；合入后主仓可按常规跑 `/api/v1/health`。
- P0 后续仍应优先接真实 session source / 权限配置 / data scope，再逐个把 registry-only route 接入运行时强鉴权。
- 不能把 header fallback、mock auditor、默认 admin 权限视为生产 RBAC 完成态。

## 本轮交接：RBAC-P0 线索池写操作强鉴权收尾盘点（2026-07-05）

### 公共底座判断

本轮复查线索池写操作授权，属于公共底座权限模型收口。只复用 shared-kernel 现有 `PlatformPermissionCode.LeadAssign` / `PlatformPermissionCode.LeadFollow` 与 foundation route permission registry；没有新增权限码、DTO、状态、Prisma schema/migration 或三端页面，不接真实 RBAC/session，不接 OSS。

### 任务 1：assign / follow / complete 强鉴权盘点

完成情况：

- `AdminApplicationLeadApplicationService.assign()` 走 `AuthorizationPolicyService.assertRoutePermission(session.requestContext, 'admin.applicationLeads.assign')`。
- `AdminApplicationLeadApplicationService.follow()` 走 `AuthorizationPolicyService.assertRoutePermission(session.requestContext, 'admin.applicationLeads.follow')`。
- `AdminApplicationLeadApplicationService.complete()` 走 `AuthorizationPolicyService.assertRoutePermission(session.requestContext, 'admin.applicationLeads.complete')`。
- route registry 明确锁定：
  - `admin.applicationLeads.assign` -> `PlatformPermissionCode.LeadAssign`。
  - `admin.applicationLeads.follow` -> `PlatformPermissionCode.LeadFollow`。
  - `admin.applicationLeads.complete` -> `PlatformPermissionCode.LeadFollow`，不新增 `LeadComplete`。
- controller 侧 assign/follow/complete 均透传 `x-admin-session-role-code`，默认仅传 `x-admin-session-account-id` 的 dev/test header 仍兼容。

### 任务 2：授权错误 shape / source guard 去误伤复查

完成情况：

- `rbac-session-seam-contract` 覆盖三类写操作：
  - 默认 dev/test admin header 成功路径。
  - 显式 `service_staff/service_supervisor` 样本。
  - 低权限 `LimitedAdminSessionAdapter([LeadRead])` 返回 403 `AUTH_PERMISSION_DENIED`。
  - 错误 body 不泄露权限码、角色名、`roles`、`permissions` 或 session raw data。
- `disability-certification-production-guard` 锁住：
  - 三类写操作必须保留 route key，不能绕过 route registry。
  - service 不得回退到直接 `assertPermission()`。
  - controller 不得散写权限码/角色名，且三个写入口都透传 role header。
- 本轮没有发现 guard 误伤业务流程；只收窄/增强 guard，不改运行时行为。

### 任务 3：Handoff / current-snapshot / smoke

完成情况：

- `task-handoff.md` 与 `current-snapshot.md` 已记录：
  - assign/follow/complete 已全部强鉴权且默认 header 兼容。
  - complete 当前复用 `LeadFollow`，后续若需要独立完单权限码必须走 shared-kernel 公共底座评审。
  - 本轮只改 guard/docs，未改 runtime，故无需重启 API；上一刀默认 header assign/follow/complete smoke 已覆盖 201 链路。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/test/rbac-session-seam-contract.test.ts` | 补齐三类线索写操作 route registry 映射 contract，锁住 complete 复用 `LeadFollow`。 |
| `apps/api/test/disability-certification-production-guard.test.ts` | 收窄 source guard，逐项检查 assign/follow/complete route key，并确认三个写入口都透传 role header。 |
| `docs/tasks/api/task-handoff.md` / `docs/tasks/api/current-snapshot.md` | 更新收尾盘点、验证与无需重启说明。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

### 风险与服务状态

- 本轮不改 API runtime，只补 guard/docs，因此无需重启 API；合入后主仓可按常规跑 `/api/v1/health`，不要求本分支临时 smoke。
- 真实 session/data scope 仍未完成，后续 RBAC-P0 不能把 header fallback 当作生产完成态。
- 线索完单权限仍复用 `LeadFollow`；如产品后续要求独立完单权限，必须先更新 shared-kernel 权限码和 route registry，不得在业务层临时散写。

## 本轮交接：RBAC-P0 线索池 complete 强鉴权最小接入（2026-07-05）

### 公共底座判断

本轮涉及线索池完单写操作授权，属于公共底座权限模型接入。shared-kernel 当前没有独立 `LeadComplete` 权限码，继续复用 route registry 已有口径：`admin.applicationLeads.complete` -> `PlatformPermissionCode.LeadFollow`；没有新增权限码、DTO、状态、Prisma schema/migration 或三端页面，不接真实 RBAC/session，不接 OSS。

### 任务 1：线索池 complete / 完单写操作强鉴权样本

完成情况：

- 只选择 `POST /api/v1/admin/application-leads/:leadId/complete` 接入强鉴权。
- `AdminApplicationLeadApplicationService.complete()` 现在：
  - 通过 `AdminSessionService.resolve(scope)` 解析 admin session。
  - 调用 `AuthorizationPolicyService.assertRoutePermission(session.requestContext, 'admin.applicationLeads.complete')`。
  - 再进入原 `ResumeLeadDomainService.completeAdminLead()` 状态流。
- `AdminApplicationLeadController.complete()` 透传 `x-admin-session-role-code` 到 session seam；没有扩其他 controller。
- 默认仅传 `x-admin-session-account-id` 的 dev/test 平台验收账号仍可 assign + follow + complete 成功，兼容现有平台端/验收调用。
- 显式 `service_staff` 可作为具备 `LeadFollow` 的完单角色样本；低权限负例使用 `LimitedAdminSessionAdapter([LeadRead])`，不把默认 header 当作负例。

### 任务 2：complete 授权错误 shape / source guard

完成情况：

- `rbac-session-seam-contract` 覆盖：
  - 默认 dev/test admin header 可 complete 成功。
  - 显式 `service_staff` 可 complete 成功。
  - 无 `LeadFollow` 权限调用 complete 返回 403 `AUTH_PERMISSION_DENIED`。
  - 错误 body 不泄露 `LeadFollow`、角色名、`roles`、`permissions` 或 session raw data。
- `disability-certification-production-guard` 增加 source guard：
  - complete 必须走 `AuthorizationPolicyService` 和 `'admin.applicationLeads.complete'` route key。
  - complete 不得回退到直接 `assertPermission()` 或散写权限字符串。
  - controller 必须透传 `x-admin-session-role-code` 进入 session seam。

### 任务 3：Handoff / current-snapshot 压缩

完成情况：

- `task-handoff.md` 与 `current-snapshot.md` 已记录：
  - assign/follow 已强鉴权且默认 header 兼容。
  - 本轮 complete 已强鉴权且默认 header 兼容。
  - complete 当前复用 `LeadFollow`，后续如需要独立完单权限码，必须走 shared-kernel 公共底座评审，不能临时新增。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/apps/admin/application-leads/application-lead.application-service.ts` | complete 接入 `AuthorizationPolicyService.assertRoutePermission()`。 |
| `apps/api/src/modules/apps/admin/application-leads/application-lead.controller.ts` | complete 透传 `x-admin-session-role-code`。 |
| `apps/api/test/rbac-session-seam-contract.test.ts` | 覆盖 complete 默认 header 成功、显式客服角色成功、低权限 403 与错误脱敏。 |
| `apps/api/test/disability-certification-production-guard.test.ts` | 增加 complete/source guard，并锁住 registry 中 follow/complete route key。 |
| `docs/tasks/api/task-handoff.md` / `docs/tasks/api/current-snapshot.md` | 更新本轮行为变化、验证和后续独立完单权限码边界。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

接口 smoke（当前 worktree 临时启动 `PORT=4313`）：

- `GET http://127.0.0.1:4313/api/v1/health` HTTP 200。
- `POST http://127.0.0.1:4313/api/v1/admin/application-leads/lead-demo-1/assign`，仅 `x-admin-session-account-id: admin-rbac-default`，HTTP 201。
- `POST http://127.0.0.1:4313/api/v1/admin/application-leads/lead-demo-1/follow-records`，仅 `x-admin-session-account-id: admin-rbac-default`，HTTP 201。
- `POST http://127.0.0.1:4313/api/v1/admin/application-leads/lead-demo-1/complete`，仅 `x-admin-session-account-id: admin-rbac-default`，HTTP 201，返回 `leadStatus=completed`、`completionReason=matched_success`、`followRecords=1`。
- 低权限 403 已由 `rbac-session-seam-contract` 使用 `LimitedAdminSessionAdapter([LeadRead])` 覆盖，避免把默认 header 当作负例。
- 临时 4313 服务验证后已停止。

### 风险与服务状态

- 本轮有运行时行为变化：线索池 complete 现在走 route permission policy；默认 dev/test admin header 仍具备 `LeadFollow`，不破坏旧验收。
- 显式低权限 session 调 complete 返回 403 是预期；`x-admin-session-role-code: service_staff` 只是显式角色样本，不是旧验收必需 header。
- 当前 assign/follow/complete 三个线索池写操作均已接 route permission policy；真实 session/data scope 仍是 RBAC-P0 后续主线。
- 本轮改 API runtime，合入后建议重启 API 3001 并检查 `/api/v1/health`、线索 assign/follow/complete smoke。

## 本轮交接：RBAC-P0 线索池 follow 强鉴权最小接入（2026-07-05）

### 公共底座判断

本轮涉及线索池写操作授权，属于公共底座权限模型接入。继续复用 shared-kernel 现有 `PlatformPermissionCode.LeadFollow`、`PlatformRoleCode` 与 foundation `AuthorizationPolicyService` / route permission registry；没有新增权限码、DTO、状态、Prisma schema/migration 或三端页面，不接真实 RBAC/session，不接 OSS。

### 任务 1：线索池 follow 写操作强鉴权样本

完成情况：

- 只选择 `POST /api/v1/admin/application-leads/:leadId/follow-records` 接入强鉴权。
- `AdminApplicationLeadApplicationService.follow()` 现在：
  - 通过 `AdminSessionService.resolve(scope)` 解析 admin session。
  - 调用 `AuthorizationPolicyService.assertRoutePermission(session.requestContext, 'admin.applicationLeads.follow')`。
  - 再进入原 `ResumeLeadDomainService.followAdminLead()` 状态流。
- `AdminApplicationLeadController.follow()` 透传 `x-admin-session-role-code` 到 session seam；list/detail/complete 未改。
- 默认仅传 `x-admin-session-account-id` 的 dev/test 平台验收账号仍可 assign + follow 成功，兼容现有平台端/验收调用。
- 显式 `service_staff` 可作为具备 `LeadFollow` 的角色样本；低权限负例使用 `LimitedAdminSessionAdapter([LeadRead])`，不把默认 header 当作负例。

### 任务 2：follow 授权错误 shape / source guard

完成情况：

- `rbac-session-seam-contract` 覆盖：
  - 默认 dev/test admin header 可 follow 成功。
  - 显式 `service_staff` 可 follow 成功。
  - 无 `LeadFollow` 权限调用 follow 返回 403 `AUTH_PERMISSION_DENIED`。
  - 错误 body 不泄露 `LeadFollow`、角色名、`roles`、`permissions` 或 session raw data。
- `disability-certification-production-guard` 增加 source guard：
  - follow 必须走 `AuthorizationPolicyService` 和 `'admin.applicationLeads.follow'` route key。
  - follow 不得回退到直接 `assertPermission()` 或散写权限字符串。
  - controller 必须透传 `x-admin-session-role-code` 进入 session seam。

### 任务 3：Handoff / current-snapshot 压缩

完成情况：

- `task-handoff.md` 与 `current-snapshot.md` 已记录：
  - assign 已强鉴权且默认 header 兼容。
  - 本轮 follow 已强鉴权且默认 header 兼容。
  - complete 暂未接强鉴权，只保留 registry 候选。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/apps/admin/application-leads/application-lead.application-service.ts` | follow 接入 `AuthorizationPolicyService.assertRoutePermission()`；complete 不变。 |
| `apps/api/src/modules/apps/admin/application-leads/application-lead.controller.ts` | follow 透传 `x-admin-session-role-code`。 |
| `apps/api/test/rbac-session-seam-contract.test.ts` | 覆盖 follow 默认 header 成功、显式客服角色成功、低权限 403 与错误脱敏。 |
| `apps/api/test/disability-certification-production-guard.test.ts` | 增加 follow/source guard。 |
| `docs/tasks/api/task-handoff.md` / `docs/tasks/api/current-snapshot.md` | 更新本轮行为变化、验证和 complete 后续边界。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

接口 smoke（当前 worktree 临时启动 `PORT=4313`）：

- `GET http://127.0.0.1:4313/api/v1/health` HTTP 200。
- `POST http://127.0.0.1:4313/api/v1/admin/application-leads/lead-demo-1/assign`，仅 `x-admin-session-account-id: admin-rbac-default`，HTTP 201。
- `POST http://127.0.0.1:4313/api/v1/admin/application-leads/lead-demo-1/follow-records`，仅 `x-admin-session-account-id: admin-rbac-default`，HTTP 201，返回 `leadStatus=following`、`followRecords=1`。
- 低权限 403 已由 `rbac-session-seam-contract` 使用 `LimitedAdminSessionAdapter([LeadRead])` 覆盖，避免把默认 header 当作负例。
- 临时 4313 服务验证后已停止。

### 风险与服务状态

- 本轮有运行时行为变化：线索池 follow 现在走 route permission policy；默认 dev/test admin header 仍具备 `LeadFollow`，不破坏旧验收。
- 显式低权限 session 调 follow 返回 403 是预期；`x-admin-session-role-code: service_staff` 只是显式角色样本，不是旧验收必需 header。
- complete 仍未运行时强鉴权，下一刀建议单独接 `admin.applicationLeads.complete` 或明确继续保留为候选。
- 本轮改 API runtime，合入后建议重启 API 3001 并检查 `/api/v1/health`、线索 assign/follow smoke。

## 本轮交接：RBAC-P0 线索池 assign 强鉴权最小接入（2026-07-05）

### 公共底座判断

本轮涉及平台角色权限映射与线索池写操作授权，属于公共底座权限模型接入。继续复用 shared-kernel 现有 `PlatformRoleCode`、`PlatformPermissionCode` 与 `PLATFORM_ROLE_PERMISSION_PRESETS`，没有新增权限码、DTO、状态、Prisma schema/migration 或三端页面；不接真实 RBAC/session，不做全量强鉴权。

### 任务 1：Header fallback / session adapter 权限映射

完成情况：

- `HeaderSessionAdapter.resolveAdmin()` 增加可选 `roleCode` 输入，来自 dev/test header `x-admin-session-role-code`。
- 默认未传 `roleCode` 时使用 `PlatformRoleCode.PlatformAdmin` 预设，保留现有平台端/验收只传 `x-admin-session-account-id` 的调用路径。
- 显式 `service_supervisor` 使用 shared-kernel `PLATFORM_ROLE_PERMISSION_PRESETS[ServiceSupervisor]`，具备 `LeadAssign` / `LeadFollow` 等线索池权限。
- 显式 `service_staff` 使用 shared-kernel `PLATFORM_ROLE_PERMISSION_PRESETS[ServiceStaff]`，具备 `LeadFollow`，不具备 `LeadAssign`。
- 非法/未知 `roleCode` 回退 `PlatformAdmin`，不新增错误 shape，不扩大前端调用契约。

### 任务 2：线索池 assign 最小强鉴权样本

完成情况：

- 只选择 `POST /api/v1/admin/application-leads/:leadId/assign` 接入强鉴权。
- `AdminApplicationLeadApplicationService.assign()` 现在：
  - 通过 `AdminSessionService.resolve(scope)` 解析 admin session。
  - 调用 `AuthorizationPolicyService.assertRoutePermission(session.requestContext, 'admin.applicationLeads.assign')`。
  - 再进入原 `ResumeLeadDomainService.assignAdminLead()` 状态流。
- `AdminApplicationLeadController.assign()` 透传 `x-admin-session-role-code` 到 session seam；list/detail/follow/complete 未改。
- `follow/complete` 仍只保留在 registry 候选，不一口气接强拦截。

运行时影响：

- 默认未传 `x-admin-session-role-code` 的 admin header 仍可调用 assign 成功，兼容现有平台端/验收调用。
- 显式 `service_supervisor` 仍可作为具备 `LeadAssign` 的角色样本；显式低权限角色或测试中的 `LimitedAdminSessionAdapter([LeadRead])` 用于证明无 `LeadAssign` 会 403。

### 任务 3：授权错误 shape / source guard 扩展

完成情况：

- `rbac-session-seam-contract` 覆盖：
  - 默认 dev/test admin header 具备 `LeadAssign`，兼容旧验收。
  - `service_supervisor` 具备 `LeadAssign/LeadFollow`，不具备 `AuditReview`。
  - `service_staff` 具备 `LeadFollow`，不具备 `LeadAssign`。
  - 无 `LeadAssign` 权限调用 assign 返回 403 `AUTH_PERMISSION_DENIED`。
  - 错误 body 不泄露权限码、角色名、`roles`、`permissions` 或 session raw data。
- `disability-certification-production-guard` 增加 source guard：
  - assign 必须走 `AuthorizationPolicyService` 和 `'admin.applicationLeads.assign'`。
  - assign 不得回退到直接 `assertPermission()` 或散写权限字符串。
  - controller 必须透传 `x-admin-session-role-code` 进入 session seam。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/foundation/auth/session-adapter.ts` | Header fallback admin session 支持显式平台角色 header，权限来自 shared-kernel 预设。 |
| `apps/api/src/modules/apps/admin/application-leads/application-lead.application-service.ts` | assign 接入 `AuthorizationPolicyService.assertRoutePermission()`；follow/complete 不变。 |
| `apps/api/src/modules/apps/admin/application-leads/application-lead.controller.ts` | assign 透传 `x-admin-session-role-code`。 |
| `apps/api/test/rbac-session-seam-contract.test.ts` | 覆盖平台角色权限映射、assign 403 shape、assign 成功路径。 |
| `apps/api/test/resume-lead-admin-leads-contract.test.ts` | 线索池状态机 contract 继续只传默认 admin header，锁住旧验收兼容。 |
| `apps/api/test/disability-certification-production-guard.test.ts` | 增加 assign/source guard。 |
| `docs/tasks/api/task-handoff.md` / `docs/tasks/api/current-snapshot.md` | 更新本轮行为变化、验证和后续 follow/complete 接入边界。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

接口 smoke（当前 worktree 临时启动 `PORT=4313`）：

- `GET http://127.0.0.1:4313/api/v1/health` HTTP 200。
- `POST http://127.0.0.1:4313/api/v1/admin/application-leads/lead-demo-1/assign`，仅 `x-admin-session-account-id: admin-rbac-default`，HTTP 201。
- 低权限 403 已由 `rbac-session-seam-contract` 使用 `LimitedAdminSessionAdapter([LeadRead])` 覆盖，避免把默认 header 当作负例。
- `POST http://127.0.0.1:4313/api/v1/admin/application-leads/lead-demo-2/assign`，`x-admin-session-account-id: admin-rbac-supervisor` + `x-admin-session-role-code: service_supervisor`，HTTP 201。
- 临时 4313 服务验证后已停止。

### 风险与服务状态

- 本轮有运行时行为变化：线索池 assign 现在走 route permission policy；默认 dev/test admin header 仍具备 `LeadAssign`，不破坏旧验收。
- 显式低权限 session 调 assign 返回 403 是预期；`x-admin-session-role-code: service_supervisor` 只是显式角色样本，不是旧验收必需 header。
- follow/complete 仍未运行时强鉴权，下一刀建议接 `admin.applicationLeads.follow` / `admin.applicationLeads.complete`，并继续使用 `service_staff/service_supervisor` 权限映射。
- 本轮改 API runtime，合入后建议重启 API 3001 并检查 `/api/v1/health`、线索 assign smoke。

## 本轮交接：RBAC-P0 Admin 写操作强鉴权最小接入（2026-07-05）

### 公共底座判断

本轮涉及权限校验和授权错误 shape，属于公共底座权限模型接入准备。继续复用 shared-kernel 已有 `PlatformPermissionCode.AuditReview` 和上一轮落地的 `AuthorizationPolicyService` / route permission registry；没有新增权限码、状态、DTO、Prisma schema/migration 或三端页面，不接真实 OSS，不做全量 RBAC。

### 任务 1：Admin 写操作强鉴权最小接入

完成情况：

- 选择 `POST /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/reviews` 作为本轮唯一运行时强鉴权样本。
- `AdminDisabilityCertificationApplicationService.review()` 从直接 `AdminSessionService.assertPermission(session, PlatformPermissionCode.AuditReview)` 改为：
  - 先通过 header session seam 解析 admin session。
  - 再调用 `AuthorizationPolicyService.assertRoutePermission(session.requestContext, 'admin.disabilityCertification.review')`。
  - reviewer scope 校验仍保留，审核业务状态机不变。
- header fallback 当前平台审核账号仍具备 `AuditReview`，因此现有残疾证审核验收路径保持通过。
- 线索 `assign/follow/complete` 本轮只保持在 registry 候选清单，不接运行时强拦截；原因是当前 header fallback 默认平台账号只有审核权限，贸然接入 `LeadAssign/LeadFollow` 会让现有线索池验收路径从可用变成 403。下一刀应先补平台角色/session 权限映射，再接线索动作。

### 任务 2：授权错误 shape 统一

完成情况：

- `AUTH_PERMISSION_DENIED` 继续统一返回：
  - HTTP 403。
  - body: `{ success: false, error: { code: 'AUTH_PERMISSION_DENIED', message: '没有操作权限' } }`。
- `rbac-session-seam-contract` 新增运行时 contract：
  - `AuditRead` 账号调用残疾证 review policy/service 被 403 拒绝。
  - 错误 body 不泄露 `PlatformPermissionCode.AuditReview`、角色名、`roles`、`permissions`、session raw data。
  - `AuditReview` 账号仍可通过 route policy。
- `disability-certification-production-guard` 增加 source guard：
  - 残疾证审核 review 必须走 `AuthorizationPolicyService` 和 `'admin.disabilityCertification.review'` route key。
  - 不允许回退到直接 `assertPermission(session, PlatformPermissionCode.AuditReview)`。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/apps/admin/disability-certifications/disability-certification.application-service.ts` | 残疾证审核 review 接入 route permission policy；保留 reviewer scope 与旧测试夹具默认 policy。 |
| `apps/api/test/rbac-session-seam-contract.test.ts` | 增加 admin 写操作强鉴权与 403 错误脱敏 contract。 |
| `apps/api/test/disability-certification-production-guard.test.ts` | 增加 review 不得绕过 route registry 的 source guard。 |
| `docs/tasks/api/task-handoff.md` / `docs/tasks/api/current-snapshot.md` | 更新本轮行为变化、验证和后续线索动作接入边界。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-audit-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-acceptance-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

接口 smoke（当前 worktree 临时启动 `PORT=4313`）：

- `GET http://127.0.0.1:4313/api/v1/health` HTTP 200。
- `GET http://127.0.0.1:4313/api/v1/admin/disability-certification-audit-tasks` HTTP 200。
- `POST http://127.0.0.1:4313/api/v1/admin/disability-certification-audit-tasks/disability-certification-audit-1/reviews`，header `x-admin-session-account-id: admin-rbac-smoke`，body `{"result":"approved","reviewerId":"admin-rbac-smoke"}`，HTTP 201。
- 临时 4313 服务验证后已停止。

### 风险与服务状态

- 本轮有运行时行为变化：残疾证审核 review 现在通过 route permission policy 做强鉴权；无 `AuditReview` 权限会 403。
- 现有 header fallback 审核账号仍含 `AuditReview`，残疾证审核验收路径不变。
- 线索池写操作尚未运行时强鉴权，仍是 P0 后续；下一刀建议先补平台 ServiceSupervisor/ServiceStaff header fallback 或真实 session 权限映射，再接 `admin.applicationLeads.assign/follow/complete`。
- 本轮改 API runtime，合入后建议重启 API 3001 并检查 `/api/v1/health` 和残疾证审核列表/review smoke。

## 本轮交接：RBAC-P0 Route Permission Registry 覆盖补齐（2026-07-05）

### 公共底座判断

本轮涉及权限码映射与授权 policy seam，属于公共底座权限模型接入准备。只复用 shared-kernel 已有 `PlatformPermissionCode` / `EnterprisePermissionCode`，没有新增权限码、状态、DTO、Prisma schema/migration 或三端页面；当前仍不做全量强鉴权，不接真实 RBAC/session，不改变 controller request/response shape。

### 任务 1：Admin Route Permission Registry 覆盖

完成情况：

- 新增 `route-permission-registry.ts`，集中登记 RBAC-P0 route key 到 shared-kernel 权限码的映射。
- admin 覆盖审核中心最小读/写：
  - 企业入驻审核、职位审核、残疾证审核列表/详情/logs/status-history -> `PlatformPermissionCode.AuditRead`。
  - 企业入驻/职位/残疾证审核 review -> `PlatformPermissionCode.AuditReview`。
- admin 覆盖线索池：
  - list/detail -> `LeadRead`。
  - assign -> `LeadAssign`。
  - follow/complete -> `LeadFollow`。
- admin 设置页 seam：
  - accounts write -> `AccountWrite`。
  - roles write -> `RoleWrite`。
  - operation logs read -> `OperationLogRead`。
  - risk read/write -> `RiskRead` / `RiskWrite`。

缺口：当前仓库还没有独立 admin settings controller，本轮只先把设置页权限落到 registry 清单；后续真实设置 API 接入时必须复用这些 route key 或在 handoff 记录差异。

### 任务 2：Enterprise Route Permission Registry 覆盖

完成情况：

- enterprise 覆盖企业资料：
  - onboarding/current/profile read -> `CompanyView`。
  - onboarding submit/profile update -> `CompanyEdit`。
- enterprise 覆盖职位：
  - list/detail -> `JobView`。
  - save draft -> `JobCreate`。
  - submit/publish -> `JobPublish`。
  - offline -> `JobOffline`。
  - delete -> `JobEdit`。
- enterprise 覆盖简历/投递：
  - resumes/applications list/detail -> `ApplicationView`。
  - mark suitable/not suitable -> `ApplicationUpdateStatus`。
  - invite interview -> `ApplicationUpdateStatus` + `InterviewCreate`。
- enterprise 覆盖面试：
  - list/detail -> `InterviewView`。
  - cancel/mark pending/complete/mark passed/mark not passed -> `InterviewUpdate`。
  - reinvite -> `InterviewUpdate` + `InterviewCreate`。
- enterprise 账号设置 seam -> `RbacManage`。

缺口：当前没有单独 enterprise account settings controller；`RbacManage` 只作为后续账号/角色管理 API 的 registry 落点，没有改变现有 header session 验收路径。

### 任务 3：Permission Registry Source Guard

完成情况：

- 新增 `AuthorizationPolicyService`，提供 `assertRoutePermission(context, routeKey)` 和统一 `AUTH_PERMISSION_DENIED` 错误 shape。
- `AuthModule` 注册并导出 `AuthorizationPolicyService`，但本轮没有在 controller/service 中调用它，因此运行时接口行为不变。
- `rbac-session-seam-contract` 和 `disability-certification-production-guard` 增加 source guard：
  - apps 层不得散写 raw `platform:*` / `enterprise.*` 权限字符串。
  - controller 不得直接 import/引用 `PermissionCode` / `RoleCode` 绕过 registry。
  - controller 不得内联 `platform_admin` / `enterprise_admin` / `enterprise_hr` 原始角色名。
  - registry 必须从 `@nuanyi/shared-kernel` 引用权限枚举。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/foundation/auth/route-permission-registry.ts` | 新增 RBAC-P0 admin/enterprise/miniapp route key 和权限映射清单。 |
| `apps/api/src/modules/foundation/auth/authorization-policy.ts` | 新增最小授权 policy service，统一通过 registry 解析 route 权限并返回结构化 403。 |
| `apps/api/src/modules/foundation/auth/auth.module.ts` | 注册/导出 `AuthorizationPolicyService`；不接入 controller，保持运行时行为不变。 |
| `apps/api/test/rbac-session-seam-contract.test.ts` | 覆盖 registry 映射、policy 错误 shape、controller 不散写权限/角色。 |
| `apps/api/test/disability-certification-production-guard.test.ts` | 增加 RBAC-P0 registry/source guard，防止绕过 registry。 |
| `docs/tasks/api/task-handoff.md` / `docs/tasks/api/current-snapshot.md` | 更新本轮 registry 覆盖、缺口和后续落点。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

接口 smoke（当前 worktree 临时启动 `PORT=4313`）：

- `GET http://127.0.0.1:4313/api/v1/health` HTTP 200。
- `GET http://127.0.0.1:4313/api/v1/admin/disability-certification-audit-tasks` HTTP 200。
- 临时 4313 服务验证后已停止。

### 风险与服务状态

- 本轮只建立 registry/policy 骨架和 guard，没有对任何 controller 增加强鉴权调用；现有接口运行时行为不变。
- 真实 RBAC-P0 下一刀建议：在 admin/enterprise 关键写操作接入 `AuthorizationPolicyService.assertRoutePermission()`，并继续保留 header session seam 兼容验收。
- 若合入本轮，仅新增 provider 注册和 source/test/doc，原则上无需为行为变更重启；如老梁要验收 DI/health，可重启 API 3001 后检查 `/api/v1/health`。

## 本轮交接：Material Access Authz Seam 与 RBAC-P0 准备（2026-07-05）

### 公共底座判断

本轮涉及文件材料访问、session/RBAC 边界，属于公共底座后台基础层。没有新增 shared-kernel 状态、DTO、权限码或日志流程；不接真实 OSS，不生成真实 signed URL，不改三端页面，不改 Prisma schema/migration。Foundation files 继续只定义 material access route/policy/lookup port，残疾证 domain 通过 root module wiring 适配该 port，避免 foundation 反向依赖 domain。

### 任务 1：Material Access Authz Seam

完成情况：

- 新增 `DisabilityCertificationMaterialAccessLookup`，把残疾证 repository 的材料归属适配为 `MaterialAccessLookupPort`。
- `DisabilityCertificationRepositoryPort` 新增 `findMaterialAccessById(materialId)`，memory/prisma provider 均返回最小 `materialId/candidateUserId/auditTaskId`，不返回 `fileUrl/storageRef/objectKey/bucket/signedUrl/secret/internalPath`。
- `MaterialAccessPolicyService` 支持 async lookup；route/service/controller 保持结构化错误：
  - 未登录：401 `AUTH_ADMIN_SESSION_REQUIRED` / `AUTH_MINIAPP_SESSION_REQUIRED`。
  - 材料明确不存在：404 `MATERIAL_ACCESS_NOT_FOUND`。
  - miniapp 非本人访问：403 `MATERIAL_ACCESS_FORBIDDEN`。
  - 材料存在且 ownership 通过后：仍因真实 OSS safe URL provider 未配置返回 403 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`，不伪造成功。
- `MaterialAccessModule.registerLookup()` 允许 root module 注入真实 domain lookup；默认 module 仍保留 `UnconfiguredMaterialAccessLookup`。
- `materialAccess.provider` health-safe diagnostics 现在表达 `lookupConfigured=true` / `lookupProvider='configured'`，同时继续表达 `safeUrlProvider='unconfigured'`，不泄露 `materialId` 或存储配置。
- 收尾 smoke 发现并修复两个启动/DI 边界：`DefaultDevAcceptanceSeedService` 显式注入 `AppConfigService`/domain service，`AppModule` 直接 import seed 依赖的 domain module；`MaterialAccessService` 显式注入 module 配置过的 `MaterialAccessPolicyService`，避免运行时退回默认 unconfigured lookup。

边界：

- 平台 admin 当前仍是“材料有关联 auditTaskId 即可进入 provider 阶段”，还没有真实 reviewer data scope；这属于 RBAC-P0/data scope 后续。
- 真实 OSS safe URL provider 未接，合入后材料存在且授权通过仍不会返回 URL。

### 任务 2：RBAC-P0 准备性梳理

完成情况：

- 在 `rbac-session-seam-contract` 和 `disability-certification-production-guard` 中锁住：
  - root API wiring 必须通过 `MaterialAccessModule.registerLookup()` 注入残疾证材料 lookup。
  - foundation material access module 不得 import domain。
  - material access controller 不内联 ownership 判断，只走 session seam + service。
  - material access service 不出现 `candidateUserId/auditTaskId` 判断，ownership 只在 policy。
  - 业务 apps 层继续不能散写 raw 权限字符串。

RBAC-P0 最小后续落点：

1. `API-RBAC-REAL-SESSION-SOURCE-01`
   - 范围：`apps/api/src/modules/foundation/auth/session-adapter.ts`、三端 session service、health diagnostics。
   - 输入：真实 session store/JWT/cookie 来源；输出：统一 actor/roles/permissions，不改现有 controller response shape。
   - 验证：`pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`、API test/typecheck/lint/build。
2. `API-MATERIAL-ACCESS-ADMIN-DATA-SCOPE-01`
   - 范围：`apps/api/src/modules/foundation/files/material-access.policy.ts`、残疾证 admin review/read service 或 data scope adapter。
   - 输入：平台审核人可见 auditTask scope；输出：admin 材料访问从“有关联 auditTaskId”升级为真实 data scope。
   - 验证：material access authz contract、disability production guard、API test/typecheck/lint/build。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/app.module.ts` | Root wiring 使用 `MaterialAccessModule.registerLookup()` 注入残疾证材料 lookup。 |
| `apps/api/src/app.diagnostics.ts` | Root diagnostics 标记材料 lookup 已配置，但 safe URL provider 仍未配置。 |
| `apps/api/src/modules/dev/default-dev-acceptance-seed.ts` | 补显式 Nest DI token，避免 runtime bootstrap 时 dev seed 依赖注入为空。 |
| `apps/api/src/modules/foundation/files/material-access.module.ts` | 增加动态注册 lookup 的 seam，默认 unconfigured 行为保留。 |
| `apps/api/src/modules/foundation/files/material-access.policy.ts` | lookup port 支持 async；错误码语义不变。 |
| `apps/api/src/modules/foundation/files/material-access.service.ts` | policy 调用改为 async 并显式注入 module 配置的 policy；provider 未配置仍结构化 403。 |
| `apps/api/src/modules/foundation/files/material-access.controller.ts` | route 改为 async，仍只做 session seam + request 组装。 |
| `apps/api/src/modules/domain/disability-certification/disability-certification.material-access-lookup.ts` | 新增残疾证材料 ownership lookup adapter。 |
| `apps/api/src/modules/domain/disability-certification/disability-certification.repository.ts` | memory repository 增加 `findMaterialAccessById()`。 |
| `apps/api/src/modules/domain/disability-certification/disability-certification.prisma-repository.ts` | Prisma repository 增加材料 lookup；只返回 ownership 元数据。 |
| `apps/api/src/modules/domain/disability-certification/disability-certification.prisma-provider.ts` | Prisma provider shape 增加 material `findFirst` 能力检测。 |
| `apps/api/test/rbac-session-seam-contract.test.ts` | 覆盖真实残疾证材料 lookup 的 401/403/404/provider-unconfigured 边界。 |
| `apps/api/test/foundation-diagnostics-contract.test.ts` | 锁住 root diagnostics 中材料 lookup 已配置、安全 URL 未配置的 health-safe 口径。 |
| `apps/api/test/default-dev-acceptance-seed.test.ts` | 锁住 dev seed service 的显式 DI 和 AppModule 直接 import 依赖。 |
| `apps/api/test/disability-certification-production-guard.test.ts` | 增加 material authz/RBAC-P0 source guard。 |
| `apps/api/test/disability-certification-prisma-contract.test.ts` | 更新 Prisma mock shape。 |
| `apps/api/test/disability-certification-runtime-prisma-contract.test.ts` | 更新 runtime Prisma mock shape。 |
| `docs/tasks/api/task-handoff.md` / `docs/tasks/api/current-snapshot.md` | 更新本轮交接、风险和 RBAC-P0 后续落点。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/default-dev-acceptance-seed.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-prisma-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-runtime-prisma-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

接口 smoke（当前 worktree API，`PORT=4313`）：

- `GET http://127.0.0.1:4313/api/v1/health` HTTP 200；`materialAccess.provider.details.lookupConfigured=true`、`lookupProvider='configured'`、`safeUrlProvider='unconfigured'`、`returnsPrivateStorageFields=false`。
- `GET /api/v1/materials/disability-certification-1-material-1/miniapp` 无 header 返回 401 `AUTH_MINIAPP_SESSION_REQUIRED`。
- `GET /api/v1/materials/disability-certification-1-material-1/miniapp` 使用 `x-miniapp-session-user-id: other-user` 返回 403 `MATERIAL_ACCESS_FORBIDDEN`。
- `GET /api/v1/materials/missing-disability-material/admin` 使用 `x-admin-session-account-id: admin-rbac-1` 返回 404 `MATERIAL_ACCESS_NOT_FOUND`。
- `GET /api/v1/materials/disability-certification-1-material-1/admin` 使用 `x-admin-session-account-id: admin-rbac-1` 返回 403 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`，不返回材料 URL 或私有存储字段。

### 风险与服务状态

- 本轮改 API runtime，合入后需重启 API 3001。
- 真实 OSS/safe URL provider 未接；目标接口不会返回真实材料 URL。
- 平台 admin 材料 data scope 仍是 P0 后续，当前只确认 material 关联 auditTask。
- 当前 health diagnostics 显示 `materialAccess.provider.lookupConfigured=true` 且 `safeUrlProvider='unconfigured'` 是预期。

## 本轮交接：默认企业与职位验收种子（2026-07-03）

### 根因与公共底座判断

用户验收现象：API 重启后，企业端默认账号看到的职位列表为空且发布入口被认证准入拦住，小程序也看不到用户刚添加的职位。

根因是当前 API 仍为 in-memory dev mode，服务重启会清空企业认证资料与职位/审核任务；企业端开发账号固定为 `company-1`，但 API 启动后没有 `company-1` 的企业认证资料，也没有默认已审核职位。

公共底座判断：本轮不新增/修改职位状态、企业认证状态、DTO、权限码、Prisma schema/migration 或三端页面；只在 API dev/in-memory 模式下补默认验收种子，生产/Prisma 模式不运行。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/dev/default-dev-acceptance-seed.ts` | 新增 dev seed：当 `DATABASE_URL` 为空时，为 `company-1` 创建已认证企业资料，并创建/提交/审核通过一条“产品经理”职位。seed 幂等，重复执行不重复创建。 |
| `apps/api/src/app.module.ts` | 接入 `DefaultDevAcceptanceSeedService`，仅无 `DATABASE_URL` 时启动种子。 |
| `apps/api/test/default-dev-acceptance-seed.test.ts` | 覆盖 `company-1` 已认证、企业端能列出“产品经理”、小程序公开列表可见、重复 seed 不重复写入。 |
| `apps/api/package.json` | 将新增合同测试纳入 `pnpm --filter @nuanyi/api test`。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/default-dev-acceptance-seed.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

### 风险与服务状态

风险：

- 本轮只解决开发验收态重启后默认数据为空的问题；职位、企业认证真实持久化仍需 Prisma 生产化后续任务。
- 默认种子只在 `DATABASE_URL` 为空时运行；配置真实数据库后不会写入这些 dev 数据。

服务状态：

- 本轮改 API runtime，合入主仓后需重启 API 3001。
- 重启后建议复查：
  - `GET /api/v1/health` HTTP 200。
  - `GET /api/v1/enterprise/company-onboarding` 使用 `company-1/account-admin` 请求头返回 `authStatus=approved`。
  - `GET /api/v1/enterprise/jobs` 使用 `company-1/account-admin` 请求头返回“产品经理”。
  - `GET /api/v1/miniapp/jobs?keyword=产品经理` 返回公开职位且 `status=published`。

## 本轮交接：职位审核通过后小程序可见收口（2026-07-03）

### 根因与公共底座判断

用户验收现象：`GET /api/v1/admin/job-posting-audit-tasks` 已有 `status=approved` 职位审核任务，但 `GET /api/v1/miniapp/jobs` 返回空列表。

根因是职位状态流口径缺口：早期 `JOB-API-CONTRACT-01` 规则写成“平台审核通过 -> `approved`，企业再手动 `publish` -> `published`，小程序只读 `published`”。当前 MVP 验收口径已经变成“平台审核通过后用户就应在小程序看到职位”，但 API 仍保留了二次手动上架前置，导致平台审核结果和小程序公开列表断开。

公共底座判断：本轮不新增职位状态、不改 shared-kernel 枚举、不改三端页面、不改 Prisma schema/migration。继续复用 `JobStatus.Approved` 作为平台审核通过状态，复用 `JobStatus.Published` 作为小程序公开 DTO 的展示状态；同步更新 shared-kernel `JobStatus.Approved` meta 描述，避免公共底座文案仍表达“等待企业手动上架”；在 API domain/repository/app service 统一收口“公开可见”口径，避免把状态判断散到前端。

### 最终规则

MVP 最终规则：**审核通过即上架**，即平台审核通过后的职位必须进入小程序公开列表和详情。

实现边界：

- 平台审核任务仍保留 `status=approved`，用于平台审核列表/详情表达“审核通过”。
- 小程序公开职位流把 `approved` 和 `published` 都视为公开可见，并对外投影 `status=published`；`publishedAt` 优先取真实 `publishedAt`，否则取 `reviewedAt`。
- 企业端 `POST /api/v1/enterprise/jobs/:jobId/publish` 保留为旧按钮兼容：`approved -> published` 仍允许；但它不再是小程序可见前置。
- 审核通过职位已对外可见，因此不能直接保存草稿或删除；需要先下架为 `offline` 后再删除/重新提交。

### 本轮改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/jobs/job-posting.repository.ts` | `listPublished()` 公开职位查询纳入 `approved` 与 `published`，保持排序口径不变。 |
| `apps/api/src/modules/apps/miniapp/jobs/job-posting.application-service.ts` | 小程序详情允许读取 `approved`；公开 DTO 仍统一返回 `status=published`，`publishedAt` 回退 `reviewedAt`。 |
| `apps/api/src/modules/domain/jobs/job-posting.domain-service.ts` | 审核通过职位不可直接保存草稿或删除；`approved/published` 都可下架，避免已公开职位无法撤下。 |
| `apps/api/test/job-posting-flow.test.ts` | 增加/更新职位流回归：审核通过后小程序列表/详情可见；审核通过职位不可编辑为草稿、不可直接删除；旧企业 publish 兼容路径仍保留。 |
| `packages/shared-kernel/src/meta/index.ts` | 更新 `JobStatus.Approved` 描述为“职位审核通过，进入小程序职位流。”，不改 enum/DTO shape。 |

### 验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/job-posting-flow.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `pnpm --filter @nuanyi/shared-kernel typecheck`
- `pnpm --filter @nuanyi/shared-kernel lint`
- `pnpm --filter @nuanyi/shared-kernel build`
- `git diff --check`

HTTP smoke：

- 当前 worktree 临时启动 `PORT=4312 pnpm --filter @nuanyi/api start:dev`，启动成功；`DATABASE_URL` 未配置时按 in-memory dev mode 运行。
- `GET http://127.0.0.1:4312/api/v1/health` HTTP 200，响应 `ok=true`。
- 通过 HTTP 创建职位、提交审核、平台审核通过后：
  - `GET /api/v1/admin/job-posting-audit-tasks` 返回同一 `auditTaskId=job-posting-audit-1` 且 `status=approved`。
  - `GET /api/v1/miniapp/jobs` 返回同一 `jobId=job-1` 且公开 DTO `status=published`。
  - `GET /api/v1/miniapp/jobs/job-1` 返回公开详情 `status=published`。
- 临时 4312 服务验证后已停止。

### 风险与服务状态

风险：

- 当前职位链路仍是 in-memory provider，API 重启会清空职位/审核任务；真实 Prisma 持久化仍是后续生产化任务。
- `listPublished()` 名称沿用旧接口，当前语义已是“公开可见职位”；后续 Prisma repository 接入时需保持 `approved/published` 可见口径，或单独重命名 port 为 `listPubliclyVisible()`。
- 已上架职位编辑成新版本替换展示仍未生产化；本轮先禁止对已公开职位原地保存草稿，避免已公开职位被静默改回草稿。

服务状态：

- 本轮改 API runtime，合入/验收前建议重启 API 3001。
- 重启后建议复查：
  - `GET /api/v1/health` HTTP 200。
  - 平台审核通过职位在 `GET /api/v1/admin/job-posting-audit-tasks` 仍显示 `status=approved`。
  - 同一职位在 `GET /api/v1/miniapp/jobs` 出现，公开 DTO `status=published`。

## 本轮交接：残疾证 Error Boundary 与 Guard Index 收口（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`refactor/api-disability-error-boundary-closeout-20260703`
- 基线：本地 `main=cda5b7a`，已包含 `83cc921 fix(api): remove disability material urls from public dto`

公共底座判断：本轮只补残疾证 error boundary/security guard 和交接索引，不改 shared-kernel DTO/status/权限码，不改 Prisma schema/migration，不改三端页面，不接真实 OSS/上传/密钥，不改 runtime 行为。

### 本轮改动

Error boundary closeout：

- 更新 `apps/api/test/disability-certification-error-shape-contract.test.ts`
  - error response 黑名单补齐 `fileUrl/bucket/signedUrl/internalPath`。
  - 继续覆盖 400/404/409 错误 body 只含 `success/error.code/error.message`，不泄露证件号、URL、对象键、签名、secret、内部路径或 storageRef。

Guard index：

- 更新 `apps/api/test/disability-certification-production-guard.test.ts`
  - 新增轻量 `DISABILITY_CERTIFICATION_SECURITY_GUARD_INDEX`，作为恢复上下文短入口，明确三条边界：
    - public material DTO excludes fileUrl and private storage fields
    - domain and Prisma may retain internal fileUrl/storage references
    - app responses and error bodies use metadata allowlist only
  - 复用现有 production guard，不新增大脚本。

### 当前 P1/P2

P0 阻断：未发现。

P1：

- `API-MATERIAL-ACCESS-AUTHZ-REAL-01`：把 `MaterialAccessLookupPort` 接入真实残疾证材料 repository，补平台审核人 data scope；公开 DTO 已无 URL，后续查看材料必须走 controlled route。
- `API-OSS-SAFE-URL-PROVIDER-REAL-01`：接真实 OSS safe URL provider / upload token，替换当前 submit input 临时 `fileUrl` 语义。
- 三端消费风险：平台端/小程序端若仍依赖旧 response `materials[].fileUrl` 展示图片，需要改为 metadata 展示或后续调用受控 material access route。

P2：

- `API-DISABILITY-CERTIFICATION-UPLOAD-TOKEN-01`：把提交输入从临时 `fileUrl` 迁移到 upload token / material session。
- `API-FOUNDATION-AUDIT-LOG-SEAM-01`：材料访问和审核动作进入 foundation audit-log。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-error-shape-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 shared-kernel 源码，故不跑 shared-kernel 三件套。

### 风险与服务状态

已知风险：

- submit input DTO 仍暂时保留 `fileUrl`，但 domain 已校验只能接受安全 public URL；真实上传/OSS/token 化仍是 P1 后续。
- domain/Prisma 内部仍存储 `fileUrl`，但 app/shared response 和 error body 已由 guard 锁住不外泄。
- 默认 material lookup/provider 仍未配置，合入后带 session 访问任意 materialId 继续返回 403 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`。

服务状态：

- 本轮只改测试 guard 和文档，不改 runtime。通常无需重启 API 3001；如老梁合入后统一验收，可复查：
  - `GET http://127.0.0.1:3001/api/v1/health` HTTP 200。
  - 残疾证 admin/miniapp 错误响应不含 `fileUrl/objectKey/bucket/signedUrl/secret/internalPath/storageRef`。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `refactor/api-disability-error-boundary-closeout-20260703` 且无未提交文件。

## 上轮交接：残疾证公开材料 DTO 去 URL（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`fix/api-disability-certification-public-material-dto-20260703`
- 基线：本地 `main=6624c3f`，已包含主仓多端健康收口；上一刀 RBAC readiness closeout 已在独立分支提交，未叠入本分支

公共底座判断：本轮涉及 shared-kernel 公共 DTO 和 API 残疾证材料响应安全边界。稳定公开 response DTO 落在 `packages/shared-kernel`；API app service 负责把 domain 内部材料模型映射为公开 metadata。未改 Prisma schema/migration；未接真实 OSS/上传/密钥；未新增权限码/状态机；未改三端页面。

### 本轮改动

Public material DTO：

- 更新 `packages/shared-kernel/src/contracts/index.ts`
  - `DisabilityCertificationMaterialDto` 移除 `fileUrl`，公开 response 只保留 `materialId/fileName/mimeType/fileSize/uploadedAt`。
  - `SubmitMiniappDisabilityCertificationMaterialDto` 暂保留 `fileUrl`，用于当前“上传后临时 URL / 后续 upload token”提交输入语义；真实上传和 token 化另起 `API-OSS-SAFE-URL-PROVIDER-REAL-01`。
- 更新 `packages/shared-kernel/type-tests/admin-contracts.typecheck.ts`
  - 同步公开材料 DTO fixture，不再填写 `fileUrl`。

API response allowlist：

- 更新 `apps/api/src/modules/domain/disability-certification/disability-certification.contracts.ts`
  - 新增内部 `DisabilityCertificationStoredMaterial`，domain/Prisma 内部仍可保留 `fileUrl` 用于提交校验和持久化。
  - `DisabilityCertificationAuditTask.materials` 改为内部 stored material，不再复用公开 DTO。
- 更新 `apps/api/src/modules/apps/admin/disability-certifications/disability-certification.application-service.ts`
  - admin detail/review response 的 `materials` 通过 `toPublicMaterial()` allowlist 输出 metadata。
- 更新 `apps/api/src/modules/apps/miniapp/disability-certification/disability-certification.application-service.ts`
  - miniapp current/submit response 的 `materials` 通过 `toPublicMaterial()` allowlist 输出 metadata。

Response guard：

- 更新残疾证 miniapp/audit/acceptance/runtime-prisma contract
  - 明确 admin detail、miniapp current、miniapp submit response 的 material keys 仅为 `materialId/fileName/mimeType/fileSize/uploadedAt`。
  - 明确 public response 不含 `fileUrl/objectKey/bucket/signedUrl/secret/internalPath/storageRef`。
- 更新 `apps/api/test/disability-certification-production-guard.test.ts`
  - 锁住 `DisabilityCertificationMaterialDto` 不含 `fileUrl`。
  - 锁住 submit input DTO 可暂时保留 `fileUrl`。
  - 锁住 app/controller/DTO/error response 不暴露 `fileUrl` 或私有存储字段。

### 当前 P1/P2

P0 阻断：未发现。本轮已修复网络响应暴露材料 URL 的 P1。

P1：

- `API-MATERIAL-ACCESS-AUTHZ-REAL-01`：把 `MaterialAccessLookupPort` 接入真实残疾证材料 repository，补平台审核人 data scope；公开 DTO 已无 URL，后续查看材料必须走 controlled route。
- `API-OSS-SAFE-URL-PROVIDER-REAL-01`：接真实 OSS safe URL provider / upload token，替换当前 submit input 临时 `fileUrl` 语义。
- 三端消费风险：平台端/小程序端若依赖 response `materials[].fileUrl` 展示图片，需要改为 metadata 展示或后续调用受控 material access route。

P2：

- `API-DISABILITY-CERTIFICATION-UPLOAD-TOKEN-01`：把提交输入从临时 `fileUrl` 迁移到 upload token / material session，避免提交入口继续接受 URL。
- `API-FOUNDATION-AUDIT-LOG-SEAM-01`：材料访问和审核动作进入 foundation audit-log。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/shared-kernel typecheck`
- `pnpm --filter @nuanyi/shared-kernel lint`
- `pnpm --filter @nuanyi/shared-kernel build`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-miniapp-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-audit-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-acceptance-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-runtime-prisma-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

### 风险与服务状态

已知风险：

- 公开 response DTO 移除 `materials[].fileUrl` 是有意安全收口；三端需要按 metadata 展示，真实材料查看后续走 material access route。
- submit input DTO 仍暂时保留 `fileUrl`，但 domain 已校验只能接受安全 public URL；真实上传/OSS/token 化仍是 P1 后续。
- domain/Prisma 内部仍存储 `fileUrl`，但 app/shared response 已做 allowlist，不应外泄。
- 默认 material lookup/provider 仍未配置，合入后带 session 访问任意 materialId 继续返回 403 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`。

服务状态：

- 本轮改 shared-kernel DTO、API app service response 映射和测试。老梁合入 main 后建议重启 API 3001，并验证：
  - `GET http://127.0.0.1:3001/api/v1/health` HTTP 200。
  - `GET /api/v1/admin/disability-certification-audit-tasks/:id` response materials 不含 `fileUrl`。
  - `GET /api/v1/miniapp/disability-certification/current` response materials 不含 `fileUrl`。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `fix/api-disability-certification-public-material-dto-20260703` 且无未提交文件。

## 上轮交接：材料访问 Diagnostics Closeout 与错误 Shape 加固（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`refactor/api-material-diagnostics-closeout-20260703`
- 基线：本地 `main=4e40c73`，已包含 `95d00dc merge: api material access route closeout` 及后续企业端集成

公共底座判断：本轮继续处理文件材料安全访问与 health-safe diagnostics，属于 API foundation files/diagnostics seam。未修改 shared-kernel DTO/status/权限码；未改 Prisma schema/migration；未改三端页面；未接真实上传/OSS/密钥；未读取本机私有 env；未改变现有错误码名称。

### 本轮改动

Material diagnostics closeout：

- 更新 `apps/api/src/modules/foundation/files/material-access.ts`
  - `MaterialAccessDiagnostic` additive 增加 `lookupConfigured` 与 `lookupProvider`。
  - 默认 diagnostics 明确表达 lookup/provider 均为 `unconfigured`，用于解释默认 route 仍返回 provider 未配置 403。
  - diagnostics 继续不输出 `objectKey/bucket/signedUrl/secret/internalPath/storageRef/materialId`。
- 更新 `apps/api/src/app.diagnostics.ts`
  - `materialAccess.provider` health details additive 输出 `lookupConfigured=false`、`lookupProvider='unconfigured'`。
  - 旧字段 `provider/safeUrlProviderConfigured/safeUrlProvider/controlledRouteConfigured/authorizationBoundary/returnsPrivateStorageFields/reason` 保持。

Error shape closeout：

- 更新 `apps/api/test/foundation-diagnostics-contract.test.ts`
  - 锁住 material access diagnostics 的 lookup/provider configured/unconfigured shape。
  - health/details 不泄露材料私有字段和 `materialId`。
- 更新 `apps/api/test/rbac-session-seam-contract.test.ts`
  - 补充默认 lookup miniapp 路径：已登录但 lookup/provider 未配置时仍为 403 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`。
  - 继续覆盖未登录 401、fake lookup missing 404、wrong audience 403。
  - 错误 body 不泄露 `materialId`、内部存储字段、签名或 secret。
- 更新 `apps/api/test/disability-certification-production-guard.test.ts`
  - source guard 锁住 material access diagnostics 必须表达 lookup configured/unconfigured 状态。

### 当前 P1/P2

P0 阻断：未发现。

P1：

- `API-MATERIAL-ACCESS-AUTHZ-REAL-01`：把 `MaterialAccessLookupPort` 接入真实残疾证材料 repository，补平台审核人 data scope；当前默认 lookup 未配置时不判断存在性，继续走 provider 未配置 403。
- `API-OSS-SAFE-URL-PROVIDER-REAL-01`：接真实 OSS safe URL provider，继续禁止 object key/bucket/signed URL/secret/internalPath/storageRef 出现在公开 DTO、route response、diagnostics 或错误 body。

P2：

- `API-MATERIAL-ACCESS-DIAGNOSTIC-ACTUAL-PROVIDER-01`：真实 lookup/provider 接入后，把 diagnostics 从 unconfigured 切为 configured，并补真实 provider smoke；仍不得输出材料 ID 或存储配置。
- `API-FOUNDATION-AUDIT-LOG-SEAM-01`：材料访问审计事件进入 foundation audit-log。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 shared-kernel 源码，故不跑 shared-kernel 三件套。

### 风险与服务状态

已知风险：

- 默认 lookup/provider 仍未配置，合入后带 session 访问任意 materialId 继续返回 403 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`；只有 fake/真实 lookup 明确不存在时才返回 404。
- platform admin policy 当前只表达“有关联 auditTaskId 可进入后续 provider 阶段”，还没有真实 reviewer/data scope。
- 真实 OSS/safe URL provider 未接，ownership 通过后仍应被 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED` 阻断。

服务状态：

- 本轮改 API runtime foundation files diagnostics/app diagnostics。老梁合入 main 后建议重启 API 3001，并验证：
  - `GET http://127.0.0.1:3001/api/v1/health` HTTP 200。
  - `diagnostics[].key='materialAccess.provider'` details 包含 `lookupConfigured=false`、`lookupProvider='unconfigured'`、`safeUrlProvider='unconfigured'`，且不含私有存储字段或 `materialId`。
  - `GET /api/v1/materials/<materialId>/admin` 无 header 为 401；带 header 且默认 lookup/provider 未配置时为 403 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `refactor/api-material-diagnostics-closeout-20260703` 且无未提交文件。

## 上轮交接：材料访问 Route Closeout 与 Guard 加固（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`refactor/api-disability-certification-material-route-closeout-20260703`
- 基线：本地 `main=585c96a`，已包含 API query pushdown 集成及多端 closeout

公共底座判断：本轮继续处理文件材料安全访问，属于 API foundation files/auth seam。未修改 shared-kernel DTO/status/权限码；未改 Prisma schema/migration；未改三端页面；未接真实上传/OSS/密钥；未改变现有错误码语义。

### 本轮改动

Material route closeout：

- 新增 `apps/api/src/modules/foundation/files/material-access.policy.ts`
  - 定义 `MaterialAccessLookupPort` 和 `MATERIAL_ACCESS_LOOKUP` token。
  - 定义内部 `MaterialAccessRecord`：`materialId/candidateUserId/auditTaskId`。
  - 定义 `MaterialAccessPolicyService`：
    - unknown materialId 返回结构化 404 `MATERIAL_ACCESS_NOT_FOUND`。
    - miniapp 仅 `candidateUserId === actorId` 可进入后续 provider。
    - platform admin 当前最小 seam 只要求材料有关联 `auditTaskId`。
    - wrong audience 返回结构化 403 `MATERIAL_ACCESS_FORBIDDEN`。
  - 提供 `UnconfiguredMaterialAccessLookup` 作为默认 lookup：返回 `undefined`，表示当前无法判断材料是否存在，继续交给 provider 未配置 403。
  - 提供 `InMemoryMaterialAccessLookup` 供 contract/dev seam 使用：返回 record 表示已知存在，返回 `null` 表示明确不存在。
- 更新 `apps/api/src/modules/foundation/files/material-access.service.ts`
  - `resolveControlledRoute()` 先委托 `MaterialAccessPolicyService.assertCanAccess()`。
  - policy 通过后仍返回 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`，因为真实 OSS/safe URL provider 未接。
- 更新 `apps/api/src/modules/foundation/files/material-access.module.ts`
  - 注册 `MATERIAL_ACCESS_LOOKUP` 和 `MaterialAccessPolicyService`。
  - controller 继续只做 session seam + route request 组装，不写 audience/ownership 判断。

Guard / contract：

- 更新 `apps/api/test/rbac-session-seam-contract.test.ts`
  - 覆盖未登录 admin/miniapp：结构化 401。
  - 覆盖默认 lookup 未配置：已登录访问仍返回 403 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`。
  - 覆盖已登录且 material 存在：policy 通过后仍因 provider 未配置返回 403 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`。
  - 覆盖 miniapp 非本人访问：403 `MATERIAL_ACCESS_FORBIDDEN`。
  - 覆盖 fake lookup 明确 unknown materialId：404 `MATERIAL_ACCESS_NOT_FOUND`。
  - 锁住 401/403/404 body 不泄露 materialId、object key、bucket、signed URL、secret、internalPath、storageRef。
- 更新 `apps/api/test/disability-certification-production-guard.test.ts`
  - 锁住 controller 不 inline ownership。
  - 锁住 service 不出现 `candidateUserId/auditTaskId`，只委托 policy。
  - 锁住 module 注册 lookup/policy。
  - 锁住 material access controller/service/policy 不返回私有存储字段。

### 当前 P1/P2

P0 阻断：未发现。

P1：

- `API-MATERIAL-ACCESS-AUTHZ-REAL-01`：把 `MaterialAccessLookupPort` 接入真实残疾证材料 repository，补平台审核人 data scope；当前默认 lookup 未配置时不判断存在性，继续走 provider 未配置 403。
- `API-OSS-SAFE-URL-PROVIDER-REAL-01`：接真实 OSS safe URL provider，继续禁止 object key/bucket/signed URL/secret/internalPath/storageRef 出现在公开 DTO。

P2：

- `API-MATERIAL-ACCESS-DIAGNOSTIC-DETAIL-01`：在不泄露配置的前提下，把 lookup/provider 的 configured/unconfigured 状态纳入 health-safe diagnostics。
- `API-FOUNDATION-AUDIT-LOG-SEAM-01`：材料访问审计事件进入 foundation audit-log。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 shared-kernel 源码，故不跑 shared-kernel 三件套。

### 风险与服务状态

已知风险：

- 默认 lookup 未配置，合入后带 session 访问任意 materialId 会继续返回 403 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`；只有真实/fake lookup 明确不存在时才返回 404。
- platform admin policy 当前只表达“有关联 auditTaskId 可进入后续 provider 阶段”，还没有真实 reviewer/data scope。
- 真实 OSS/safe URL provider 未接，ownership 通过后仍应被 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED` 阻断。

服务状态：

- 本轮改 API runtime foundation files module/service/policy。老梁合入 main 后建议重启 API 3001，并验证：
  - `GET http://127.0.0.1:3001/api/v1/health` HTTP 200。
  - `GET /api/v1/materials/<materialId>/admin` 无 header 为 401；带 header 且默认 lookup/provider 未配置时为 403 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `refactor/api-disability-certification-material-route-closeout-20260703` 且无未提交文件。

## 本轮交接：残疾证审核列表 Query Pushdown（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`refactor/api-disability-certification-query-pushdown-20260703`
- 基线：本地 `main=46e7c79`，已包含 `97847e8 refactor(api): split disability certification prisma repository`

公共底座判断：本轮只扩 API domain/repository 内部 query port，不改 shared-kernel DTO/status/权限码，不改 Prisma schema/migration，不改三端页面，不改变残疾人认证审核状态机和材料安全字段边界。

### 本轮改动

Query port：

- 更新 `apps/api/src/modules/domain/disability-certification/disability-certification.repository.ts`
  - 新增内部 `DisabilityCertificationRepositoryListQuery` 和 `DisabilityCertificationRepositoryListResult`。
  - `DisabilityCertificationRepositoryPort` 增加 `search(query)`。
  - memory/dev repository 实现同口径过滤、status tab、分页和 `statusCounts`，保证 dev fallback 不破。
- 更新 `apps/api/src/modules/domain/disability-certification/disability-certification.contracts.ts`
  - 内部 domain query/result 增加 `page/pageSize/total`，不改 shared-kernel DTO。
- 更新 `apps/api/src/modules/domain/disability-certification/disability-certification.domain-service.ts`
  - `list()` 不再全量 `repository.list()` 后内存过滤/分页。
  - 归一化 status/keyword/type/level/date 后委托 `repository.search()`。
- 更新 `apps/api/src/modules/apps/admin/disability-certifications/disability-certification.application-service.ts`
  - 保留 page/pageSize 结构化 400 和 1..100 边界。
  - 将归一化 page/pageSize 传入 domain，不再对 result.items 二次 slice。

Prisma 下推：

- 更新 `apps/api/src/modules/domain/disability-certification/disability-certification.prisma-provider.ts`
  - Prisma client shape check 增加 `disabilityCertificationApplication.count`。
- 更新 `apps/api/src/modules/domain/disability-certification/disability-certification.prisma-repository.ts`
  - `search()` 将 keyword/type/level/submittedFrom/submittedTo 转成 Prisma `where`。
  - `statusCounts` 使用基础过滤后的三次 status count 汇总，status tab 不影响 counts 口径。
  - `items/total` 使用基础过滤 + status tab。
  - `findMany` 下推 `skip/take/orderBy/include`。

下推范围：

- 已下推：keyword、disabilityType、disabilityLevel、submittedFrom/submittedTo、status tab、page/pageSize、total、statusCounts。
- 未下推：真实 DB 索引优化、全文/模糊搜索策略、复杂数据范围权限；这些留给后续性能/权限任务。

### Contract / Guard

- 更新 `apps/api/test/disability-certification-prisma-contract.test.ts`
  - 覆盖 Prisma `search()` 的 count/findMany 调用顺序。
  - 覆盖 keyword OR、type/level/date/status where、skip/take、include/orderBy。
- 更新 `apps/api/test/disability-certification-runtime-prisma-contract.test.ts`
  - Prisma double 增加 count/findMany where/skip/take 行为，验证 runtime list 不退回全量假实现。
- 更新 `apps/api/test/disability-certification-audit-contract.test.ts`
  - 覆盖 keyword 命中姓名、手机号遮罩、证件号遮罩、申请 ID。
  - 覆盖 status tab 不影响基础过滤 counts。
  - 覆盖空结果不 500，pagination total/statusCounts 为 0。
- 更新 `apps/api/test/disability-certification-production-guard.test.ts`
  - 锁住 domain list 委托 `repository.search()`。
  - 锁住 admin app service 不再二次 slice。
  - 锁住 Prisma repository 使用 `count`、`skip`、`take`，且不在 Prisma repository 内本地实现 `countByStatus`。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-prisma-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-runtime-prisma-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-audit-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-acceptance-contract.test.ts`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 shared-kernel 源码，故不跑 shared-kernel 三件套。

### 风险与服务状态

P0 阻断：未发现。

已知风险：

- 当前 keyword 使用 Prisma `contains` 的多字段 OR，适合 MVP；大数据量下建议后续评估索引/搜索策略。
- `statusCounts` 采用 3 次 status count 汇总；后续可在 Prisma/数据库支持稳定后改为 groupBy，但必须保持现有 response shape 和 counts 口径。
- 真实 RBAC/data scope 尚未进入 query where，本轮不改变权限边界。

服务状态：

- 本轮改 API runtime domain/repository/admin application service。老梁合入 main 后建议重启 API 3001，并验证：
  - `GET http://127.0.0.1:3001/api/v1/health` HTTP 200。
  - `GET http://127.0.0.1:3001/api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=20` HTTP 200。
  - 可用 keyword/status/page/pageSize 参数 smoke 验证列表 shape 不变。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `refactor/api-disability-certification-query-pushdown-20260703` 且无未提交文件。

## 本轮交接：残疾证 Prisma Repository 职责拆分（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`refactor/api-disability-certification-prisma-repository-split-20260703`
- 基线：本地 `main=0b9b27c`，已包含企业端认证 readiness gate

公共底座判断：本轮只做 API domain 内部 Prisma repository 结构拆分，不新增/修改 shared-kernel DTO、状态、权限码、Prisma schema、migration 或三端页面；不改变残疾人认证审核三态、不改变材料公开 DTO shape、不接真实 OSS/上传/密钥。

### 本轮改动

拆分前：

- `apps/api/src/modules/domain/disability-certification/disability-certification.prisma-repository.ts` 约 829 行，混合 repository orchestration、Prisma row mapper、write data builder、provider/persistence mode、dev seed。

拆分后：

- `disability-certification.prisma-repository.ts`
  - 当前 187 行。
  - 只保留 `DisabilityCertificationPrismaRepository`、Prisma include/orderBy、兼容 re-export 和数据库读写 orchestration。
- `disability-certification.prisma-mapper.ts`
  - 承接 Prisma row-like types、row -> domain task mapper、status/history/log/date/action/source mapper。
  - 继续保证材料 mapper 不输出 `storageRef/objectKey/bucket/signedUrl/secret/internalPath` 到 domain DTO。
- `disability-certification.prisma-write-data.ts`
  - 承接 application create/update、material create、latest history/log create data builders。
- `disability-certification.prisma-provider.ts`
  - 承接 Prisma client shape check、persistence mode 解析、provider decision、memory/prisma provider 选择。
- `disability-certification.dev-seed.ts`
  - 承接 dev seed 数据和 `NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION === '1'` 显式开关。

兼容性：

- 现有 `disability-certification.prisma-repository.ts` 仍 re-export 原 contract/test/module 使用的公开符号，包括 provider、seed、mapper、row-like type 和 `DISABILITY_CERTIFICATION_PRISMA_REPOSITORY` token。
- `disability-certification.module.ts` 无需改 import surface，runtime provider 行为保持不变。

### Guard 与行为不变证明

- 更新 `apps/api/test/disability-certification-production-guard.test.ts`
  - 锁住 repository facade 行数小于 360。
  - 锁住 mapper/write-data/provider/dev-seed split files 存在。
  - 锁住 mapper、write data、provider mode/dev seed 职责不回流到 repository orchestration 文件。
- 继续通过：
  - `disability-certification-prisma-contract.test.ts`：证明 list/find/submit/review 的 Prisma 调用顺序、include/orderBy、write data、mapper 安全字段行为不变。
  - `disability-certification-runtime-prisma-contract.test.ts`：证明 provider switch、runtime submit/current/admin review/dev seed 行为不变。
  - `disability-certification-production-guard.test.ts`：证明生产边界、安全字段、dev seed opt-in 和结构 guard 不回退。

### 下一刀 Query Pushdown 建议

当前 domain list 仍是 repository 全量 list 后在 domain service 内存过滤/分页/统计。建议下一刀独立做：

- 任务名：`API-DISABILITY-CERTIFICATION-PRISMA-QUERY-PUSHDOWN-01`
- 文件范围：
  - `apps/api/src/modules/domain/disability-certification/disability-certification.repository.ts`
  - `apps/api/src/modules/domain/disability-certification/disability-certification.prisma-repository.ts`
  - `apps/api/src/modules/domain/disability-certification/disability-certification.domain-service.ts`
  - 对应 Prisma contract/source guard
- 输入/输出：
  - 增加 repository 查询 port 草案，例如 keyword/type/level/date/status/page/pageSize。
  - Prisma adapter 下推 where/skip/take/count/groupBy 或等价查询。
  - 保持现有 admin list response shape、`statusCounts` 口径：先按 keyword/type/level/date 过滤统计，再按 status tab + pagination 返回 items。
- 验证：
  - disability certification acceptance/prisma/runtime contract
  - pagination boundary contract
  - API test/typecheck/lint/build

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-prisma-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-runtime-prisma-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 shared-kernel 源码，故不跑 shared-kernel 三件套。

### 风险与服务状态

P0 阻断：未发现。

已知风险：

- 本轮是结构拆分，公开 import surface 通过 re-export 保持兼容；后续如要直接改 import 到新文件，应单独做低风险清理。
- Query pushdown 未在本刀落地，平台列表大数据量性能仍是后续 P1 优化点。
- Dev seed 仍仅通过显式 env opt-in 开启，默认不污染生产逻辑。

服务状态：

- 本轮改 API runtime domain repository 文件组织，但不改变接口行为。老梁合入 main 后建议重启 API 3001，并验证：
  - `GET http://127.0.0.1:3001/api/v1/health` HTTP 200。
  - `GET http://127.0.0.1:3001/api/v1/admin/disability-certification-audit-tasks` HTTP 200。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `refactor/api-disability-certification-prisma-repository-split-20260703` 且无未提交文件。

## 本轮交接：材料访问 Smoke 与错误形状冻结（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-material-access-smoke-20260703`
- 基线：本地 `main=abc05bd`，已包含 `bfb2b74 feat(api): add safe material url provider seam` 的主线集成

公共底座判断：本轮继续处理文件材料安全访问，属于公共底座后台基础层。未修改 shared-kernel DTO shape、状态、权限码；未改三端页面；未做 Prisma migration；未接真实 OSS、真实上传或真实密钥；未读取本机私有 env。本轮只补 contract/smoke 和交接，冻结当前“未配置但可观测、不泄密、不伪造成功”的边界。

### 本轮改动

Health-safe smoke：

- 更新 `apps/api/test/foundation-diagnostics-contract.test.ts`
  - 新增 material access health smoke，使用 root diagnostics registry + `HealthController` 验证：
    - health 旧字段 `ok/service/sampleStatus` 保持。
    - `materialAccess.provider` status 为 `degraded`。
    - details 包含 `controlledRouteConfigured=false`。
    - details 包含 `safeUrlProvider='unconfigured'`。
    - details 包含 `returnsPrivateStorageFields=false`。
  - 明确检查 health/details 不泄露 `objectKey/bucket/signedUrl/secret/internalPath/storageRef`。

Error shape：

- 更新 `apps/api/test/rbac-session-seam-contract.test.ts`
  - 继续覆盖材料访问 route 缺 admin/miniapp session 时返回结构化 401。
  - 继续覆盖带 session 访问时返回结构化 403 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`。
  - 新增 unknown materialId 场景：当前 provider/lookup 未配置时仍返回 403，不伪造 404，不假装真实 lookup 已完成。
  - 锁住错误 body 不泄露 materialId、object key、bucket、signed URL、secret、internalPath、storageRef。

### 404 边界

- 当前无法真实表达 unknown materialId 的 404，因为材料 lookup/provider 尚未接入。
- 本轮没有伪造 404；unknown materialId 在 provider 未配置阶段继续返回 403 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`。
- 后续 `API-MATERIAL-ACCESS-AUTHZ-01` / `API-OSS-SAFE-URL-PROVIDER-REAL-01` 接入材料 lookup 后，再补真实 404：`MATERIAL_NOT_FOUND` 或公共底座批准的等价错误码，且错误 body 不泄露材料私有字段。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 shared-kernel 源码，故不跑 shared-kernel 三件套。

### 风险与服务状态

P0 阻断：未发现。

已知风险：

- 真实 OSS/safe URL provider 未接；`materialAccess.provider.safeUrlProvider='unconfigured'` 仍是预期状态。
- 当前 route 仍只验证 session 存在，不做材料归属和审核人授权；访问继续被 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED` 阻断。
- 真实 404 需要材料 lookup/provider 后续接入，本轮只在 handoff 和 contract 中明确“不伪造 404”。

服务状态：

- 本轮只改 contract 测试和 handoff，未改 runtime。合入后通常无需重启 API 3001；如老梁希望 smoke 验证主仓状态，可直接访问已重启的 3001：
  - `GET http://127.0.0.1:3001/api/v1/health` 应保持 HTTP 200，旧字段保留，material access diagnostics 不泄密。
  - `GET /api/v1/materials/<materialId>/admin` 无 header 为 401，带 header 当前仍为 403 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `feat/api-material-access-smoke-20260703` 且无未提交文件。

## 本轮交接：OSS Safe URL Provider Seam 与 Storage Reference Guard（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-oss-safe-url-provider-seam-20260703`
- 基线：本地 `main=2a2b7fe`，已包含 `95d12a8 merge: api material access route guard` 和后续小程序材料状态集成

公共底座判断：本轮继续处理文件材料安全访问，属于公共底座后台基础层。未修改 shared-kernel DTO shape、状态、权限码；未改三端页面；未做 Prisma migration；未接真实 OSS、未读取私有环境变量、未生成真实 signed URL。目标是固定后续真实 OSS 接入点，并用 guard 防止 domain/app 层直接碰或返回私有存储引用。

### 本轮改动

Safe URL provider seam：

- 新增 `apps/api/src/modules/foundation/files/material-safe-url.provider.ts`
  - 定义 `SAFE_MATERIAL_URL_PROVIDER` token。
  - 定义 `SafeMaterialUrlProviderPort` 和 `SafeMaterialUrlInput`。
  - 默认 `createSafeMaterialUrlProvider()` 返回 `UnconfiguredSafeMaterialUrlProvider`。
  - 未配置 provider 调用 `createSafeUrl()` 固定返回结构化 403：`MATERIAL_SAFE_URL_PROVIDER_UNCONFIGURED`。
  - 不读取 `process.env`，不引入真实密钥，不生成真实 signed URL。
- 更新 `apps/api/src/modules/foundation/files/material-access.module.ts`
  - 注册并导出 `SAFE_MATERIAL_URL_PROVIDER`。
  - 当前 route/service 仍不调用真实 OSS provider，避免假成功。

Diagnostics：

- 更新 `apps/api/src/modules/foundation/files/material-access.ts` 和 `apps/api/src/app.diagnostics.ts`
  - `materialAccess.provider` details additive 增加 `safeUrlProvider='unconfigured'`。
  - 保留旧字段 `provider/safeUrlProviderConfigured/controlledRouteConfigured/authorizationBoundary/returnsPrivateStorageFields/reason`。
  - diagnostics 不输出 object key、bucket、signed URL、secret、internalPath、storageRef 或真实存储配置。

Storage reference guard：

- 更新 `apps/api/test/disability-certification-production-guard.test.ts`
  - 锁住 safe URL provider token/port/factory 存在，默认实现为 unconfigured。
  - 锁住 provider seam 不读取私有 env，不暴露 `signedUrl` 公共字段。
  - 锁住 `storageRef/storageProvider/objectKey/bucket/signedUrl/internalPath` 只允许 Prisma repository/foundation 内部 seam 使用；shared-kernel contracts、admin/miniapp controllers/application services、domain service、material route controller/service 不得出现这些私有字段。
- 更新 `apps/api/test/rbac-session-seam-contract.test.ts`
  - 覆盖 `createSafeMaterialUrlProvider().createSafeUrl(...)` 返回结构化 403。
  - 覆盖错误 body 不泄露 storageRef/object key/bucket/signed URL/secret/internalPath。
- 更新 `apps/api/test/foundation-diagnostics-contract.test.ts`
  - 覆盖 safe URL provider 仍为 `unconfigured` 的 health-safe diagnostics shape。

### 输入/输出边界

- 后续真实 OSS 接入的输入应停留在 API foundation/repository 内部：`materialId`、内部 `storageProvider/storageRef`、可选 `fileName`。
- 后续真实 provider 的输出只能是短期安全访问 URL 或受控 API route 结果，不能把 object key、bucket、长期 signed URL、secret、internalPath 或 storageRef 返回给 app/domain/shared DTO。
- 当前残疾证 DTO shape 不变，`DisabilityCertificationMaterialDto.fileUrl` 仍是唯一公开展示字段；本轮不新增 shared-kernel 字段。

### 下一步拆分

1. `API-OSS-SAFE-URL-PROVIDER-REAL-01`
   - 文件范围：`apps/api/src/modules/foundation/files/*`、安全配置加载、provider diagnostics、material access service。
   - 输入：真实 OSS provider 配置、内部 storage reference、当前 `SafeMaterialUrlProviderPort`。
   - 输出：短期安全访问 URL 或受控 route response；不泄露私有字段。
   - 验证：provider contract、material route 401/403/404、安全字段 guard、API test/typecheck/lint/build、`git diff --check`。
2. `API-MATERIAL-ACCESS-AUTHZ-01`
   - 文件范围：foundation files service、RBAC/session seam、残疾证 certification/material lookup port。
   - 输出：求职者本人/平台审核人访问范围校验；未登录 401、无权限 403、材料不存在 404。
   - 验证：401/403/404 error shape、材料不泄密 guard、残疾证 acceptance contract。
3. `API-MATERIAL-STORAGE-REFERENCE-HARDEN-01`
   - 文件范围：Prisma mapper/repository、source guard、smoke doc。
   - 输出：私有存储引用只在 repository/foundation 内部流转；任何 app/domain/shared DTO 均不出现 private storage 字段。
   - 验证：source guard、Prisma contract、API test/typecheck/lint/build。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 shared-kernel 源码，故不跑 shared-kernel 三件套。

### 风险与服务状态

P0 阻断：未发现。当前 safe URL provider 是明确的未配置 seam，默认返回 403，避免外界误以为真实 OSS/safe URL 已完成。

已知风险：

- 真实 OSS/safe URL provider 未接；`materialAccess.provider.safeUrlProvider='unconfigured'` 是预期状态。
- 当前 route 仍只验证 session 存在，不做材料归属和审核人授权；访问继续被 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED` 阻断。
- 后续真实 provider 接入时必须继续保持 `storageRef/storageProvider` 不进入 app/domain/shared DTO。

服务状态：

- 本轮新增 provider 文件、module provider token 和 health diagnostics details。老梁合入 main 后建议重启 API 3001，并验证：
  - `GET http://127.0.0.1:3001/api/v1/health` HTTP 200，旧字段 `ok/service/sampleStatus` 保持，`materialAccess.provider.details.safeUrlProvider='unconfigured'`。
  - `GET /api/v1/materials/<materialId>/admin` 仍按当前 seam 返回未登录 401 或带 header 后 403，不能返回材料私有字段。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `feat/api-oss-safe-url-provider-seam-20260703` 且无未提交文件。

## 本轮交接：受控材料访问 Route Seam 与 Auth Boundary（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-material-access-route-guard-20260703`
- 基线：本地 `main=339aab8`，已包含 `232188a feat(api): add safe material access seam` 和 `6d9414b fix(api): reject sensitive material url query params` 的主线集成

公共底座判断：本轮继续处理文件材料安全访问，属于公共底座后台基础层。没有修改 shared-kernel DTO、状态、权限码或三端页面；不接真实 OSS、不读取私有环境变量、不生成 signed URL、不做 Prisma migration。当前目标只是在 API foundation 内预留受控 route/provider seam，并用测试锁住“未配置即不可访问、不能假鉴权成功、不能泄露私有存储字段”。

### 本轮改动

Controlled material route seam：

- 新增 `apps/api/src/modules/foundation/files/material-access.controller.ts`
  - 注册 `GET /api/v1/materials/:materialId/admin` 和 `GET /api/v1/materials/:materialId/miniapp` 两个受控 route 占位。
  - admin 入口必须先走 `AdminSessionService`，miniapp 入口必须先走 `MiniappSessionService`。
  - controller 不 import Prisma、不依赖残疾证 domain/repository、不直接返回材料数据。
- 新增 `apps/api/src/modules/foundation/files/material-access.service.ts`
  - `resolveControlledRoute()` 当前固定返回结构化 403：`MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`。
  - 这是明确的未配置 seam，不伪装真实鉴权/OSS provider 已完成。
- 新增 `apps/api/src/modules/foundation/files/material-access.module.ts` 并接入 `apps/api/src/app.module.ts`。
- 更新 `apps/api/src/modules/foundation/files/material-access.ts`
  - 新增 `MaterialAccessRouteRequest` 和 `MATERIAL_ACCESS_ROUTE_PROVIDER_DIAGNOSTIC`，表达 actor/source 边界与 route provider 未配置状态。

Diagnostics：

- 更新 `apps/api/src/app.diagnostics.ts`
  - `materialAccess.provider` details additive 增加：
    - `controlledRouteConfigured=false`
    - `authorizationBoundary='session-seam-only'`
  - 保留旧字段 `provider/safeUrlProviderConfigured/returnsPrivateStorageFields/reason`，health 旧响应字段保持兼容。
  - 不输出 object key、bucket、signed URL、secret、internalPath、storageRef 或真实存储配置。

Guard 与测试：

- 更新 `apps/api/test/disability-certification-production-guard.test.ts`
  - 锁住 foundation files route/module/service 存在。
  - 锁住 route controller 依赖 foundation auth/session seam，不绕过到 Prisma/domain/repository。
  - 锁住 route/controller/service 不出现 `objectKey/bucket/signedUrl/internalPath/storageRef`。
- 更新 `apps/api/test/rbac-session-seam-contract.test.ts`
  - 覆盖缺 admin/miniapp session 时返回结构化 401。
  - 覆盖带 session 访问材料 route 时仍返回结构化 403 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`，证明当前不会假装 provider 已可用。
  - 覆盖 401/403 error body 不泄露材料私有字段。
- 更新 `apps/api/test/foundation-diagnostics-contract.test.ts`
  - 覆盖 material access diagnostics 的 route/provider 未配置字段，并保持 health-safe shape。

### 三端消费边界

- 现有残疾证 DTO shape 不变，`DisabilityCertificationMaterialDto.fileUrl` 仍可承载已校验的展示 URL 或未来受控 API route。
- 当前新增 route 仅为后续真实 OSS/safe URL provider 的 API seam；返回 403 是预期行为，三端不要把它当成已可下载材料地址。
- 后续若将 `fileUrl` 指向 `/api/v1/materials/:materialId/...`，必须先完成真实访问授权：求职者本人、平台审核人、材料与认证申请归属校验。

### 下一步拆分

1. `API-OSS-SAFE-URL-PROVIDER-01`
   - 文件范围：`apps/api/src/modules/foundation/files/*`、残疾证 material mapper/repository、Prisma material storage reference 内部流转、foundation diagnostics。
   - 输出：真实 private storage reference 到短期安全访问 URL 或受控 route 响应的 provider；继续禁止 object key/signed URL/secret 直出。
   - 验证：material access route contract、残疾证 miniapp/admin/detail contract、production guard、API test/typecheck/lint/build、`git diff --check`。
2. `API-MATERIAL-ACCESS-AUTHZ-01`
   - 文件范围：foundation files service、RBAC/session seam、残疾证 certification/material lookup port。
   - 输出：求职者本人/平台审核人访问范围校验；未登录 401、无权限 403、材料不存在 404，错误 body 不泄密。
   - 验证：401/403/404 error shape、材料不泄密 guard、残疾证 acceptance contract。
3. `API-MATERIAL-STORAGE-REFERENCE-HARDEN-01`
   - 文件范围：Prisma mapper/repository、source guard、smoke doc。
   - 输出：私有存储引用只在 repository/foundation 内部流转；任何 app/domain/shared DTO 均不出现 private storage 字段。
   - 验证：source guard、Prisma contract、API test/typecheck/lint/build。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 shared-kernel 源码，故不跑 shared-kernel 三件套。

### 风险与服务状态

P0 阻断：未发现。当前 route 是明确的未配置 seam，默认返回 403，避免外界误以为真实材料访问/OSS provider 已完成。

已知风险：

- 真实 OSS/safe URL provider 未接；`materialAccess.provider` degraded 是预期状态。
- 当前 route 仅验证 session 存在，不做材料归属和审核人授权；已通过 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED` 阻断访问，不存在假成功。
- 后续把 `fileUrl` 切到受控 route 前，必须完成 `API-MATERIAL-ACCESS-AUTHZ-01` 和 `API-OSS-SAFE-URL-PROVIDER-01`。

服务状态：

- 本轮新增 API route/module 和 health diagnostics details。老梁合入 main 后建议重启 API 3001，并验证：
  - `GET http://127.0.0.1:3001/api/v1/health` HTTP 200，旧字段 `ok/service/sampleStatus` 保持，`materialAccess.provider.details.controlledRouteConfigured=false`。
  - `GET /api/v1/materials/<materialId>/admin` 无 admin header 返回结构化 401；带 admin header 返回结构化 403 `MATERIAL_ACCESS_PROVIDER_UNCONFIGURED`。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `feat/api-material-access-route-guard-20260703` 且无未提交文件。

## 本轮交接：残疾证材料安全访问 Seam 与 Diagnostics（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-safe-material-access-seam-20260703`
- 基线：本地 `main=bf56911`，已包含 `4565d55 merge: api session source diagnostics` 和小程序安全材料预览集成

公共底座判断：本轮涉及文件材料安全访问，属于公共底座后台基础层。现有 shared-kernel 残疾证材料 DTO 已是 `materialId/fileName/fileUrl/mimeType/fileSize/uploadedAt`，未包含 object key、bucket、signed URL、secret、internalPath 等私有字段；因此本轮不扩 DTO，只补 API foundation seam、diagnostics 和 source guard。未接真实 OSS/签名 URL，不新增权限码，不改状态机，不改三端页面，不做 Prisma migration。

### 本轮改动

Material access seam：

- 新增 `apps/api/src/modules/foundation/files/material-access.ts`
  - 新增 `isSafePublicMaterialUrl(fileUrl)`，集中校验公开展示 URL：
    - 允许 `http/https` 且 query key 不含 `signature/token/secret/objectKey` 类敏感参数。
    - 允许相对路径，供 dev/test 或未来受控路由使用。
    - 拒绝 `oss://`、私有协议和带签名/密钥参数的 URL。
  - 新增 `MaterialAccessDiagnostic` / `createMaterialAccessDiagnostic()`：
    - provider 当前为 `unconfigured` 或 `dev`。
    - `safeUrlProviderConfigured=false`。
    - `returnsPrivateStorageFields=false`。
    - 不读取真实 OSS 环境变量，不输出存储配置。
- 更新 `apps/api/src/modules/domain/disability-certification/disability-certification.domain-service.ts`
  - 残疾证提交材料 URL 校验复用 foundation `isSafePublicMaterialUrl`。
  - 保持原有错误结构和 DTO shape，不改变 miniapp/admin 调用。

Diagnostics：

- 更新 `apps/api/src/app.diagnostics.ts`
  - 新增 `materialAccess.provider` diagnostic。
  - health-safe details 仅输出 `provider/safeUrlProviderConfigured/returnsPrivateStorageFields/reason`。
  - 不输出 object key、bucket、signed URL、secret、internalPath、storageRef。
- root diagnostics 现在收集：
  - `resumeLead.persistence`
  - `auth.sessionSource`
  - `materialAccess.provider`

Guard 与测试：

- 更新 `apps/api/test/disability-certification-production-guard.test.ts`
  - 锁住 shared-kernel material DTO、Prisma mapper、foundation material access seam 不出现 `objectKey/bucket/signedUrl/internalPath`。
  - 锁住残疾证 domain submission validation 使用 foundation material access seam。
  - 老梁 CR 小修：相对材料 URL 也通过 dummy base 解析 query，拦截 `/materials/a.png?signature=abc`、`/materials/a.png?objectKey=x`、`/materials/a.png?signed_url=x` 等敏感参数；同时拒绝协议相对 URL `//host/path`，普通 `/materials/a.png` 和普通 HTTPS URL 仍允许。
- 更新 `apps/api/test/foundation-diagnostics-contract.test.ts`
  - 覆盖 `materialAccess.provider` 在 `dev/unconfigured` 下均为 degraded。
  - 覆盖 diagnostics 不泄露 `objectKey/bucket/signedUrl/secret/internalPath/storageRef`。
  - 覆盖 root diagnostics 聚合包含 material access 项。

### 三端消费边界

- 小程序 current/submissions 与平台 admin detail 继续消费 shared-kernel `DisabilityCertificationMaterialDto.fileUrl`。
- 当前 `fileUrl` 只能理解为“API 已校验过的展示 URL/受控路径占位”，不得被前端当作 OSS object key、bucket、内部路径或可长期复用 signed URL。
- 后续真实 OSS 接入应在 API 内部把私有存储引用转换成受控访问 URL 或受控下载路由，再填入现有 `fileUrl` 或后续公共底座批准的新安全字段。

### 下一步拆分

1. `API-OSS-SAFE-URL-PROVIDER-01`
   - 文件范围：`apps/api/src/modules/foundation/files/*`、残疾证 material mapper/repository、foundation diagnostics、handoff。
   - 输入：当前 `material-access.ts` seam、Prisma 私有存储字段、现有 material DTO。
   - 输出：真实 OSS/private storage provider 转换为短期安全访问 URL 或受控 API route；不把 object key/signed URL/secret 直出。
   - 验证：material access contract、残疾证 miniapp/admin/detail contract、production guard、API test/typecheck/lint/build、`git diff --check`。
2. `API-MATERIAL-ACCESS-ROUTE-01`
   - 文件范围：foundation files controller/service、RBAC/session seam、残疾证 materials mapper。
   - 输出：如选择受控 API 下载路由，需鉴权求职者本人/平台审核人访问范围；不改变三端业务 DTO 前先走公共底座判断。
   - 验证：401/403/404 error shape、材料不泄密 guard、残疾证 acceptance contract。
3. `API-MATERIAL-STORAGE-REFERENCE-HARDEN-01`
   - 文件范围：Prisma mapper/repository、source guard、smoke doc。
   - 输出：私有存储引用只在 repository/foundation 内部流转；任何 app/domain DTO 均不出现 private storage 字段。
   - 验证：source guard、Prisma contract、API test/typecheck/lint/build。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-miniapp-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-acceptance-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-error-shape-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-runtime-prisma-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 shared-kernel 源码，故不跑 shared-kernel 三件套。

### 风险与服务状态

P0 阻断：未发现。当前 DTO 已无敏感私有字段，本轮把安全 URL 校验和 provider diagnostics 收口到 foundation，未改变三端请求/响应 shape。

已知风险：

- 真实 OSS/signed URL provider 未接；`materialAccess.provider` 当前 degraded 是预期状态。
- 当前提交仍要求客户端提交可展示 URL 或受控路径，真实上传/对象存储接入拆到 `API-OSS-SAFE-URL-PROVIDER-01`。
- `fileUrl` 字段名历史上仍叫 URL；handoff 已明确它不能承载 object key、bucket、internalPath 或长期 signed URL。

服务状态：

- 本轮改 API runtime domain 校验和 health diagnostics。老梁合入 main 后建议重启 API 3001，并验证：
  - `GET http://127.0.0.1:3001/api/v1/health` 返回旧字段 `ok/service/sampleStatus`，并 additive 包含 `diagnostics[].key='materialAccess.provider'`。
  - 小程序提交材料中 `oss://...` 或带 `signature/objectKey/secret/token` query 的 URL 仍返回结构化 400。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `feat/api-safe-material-access-seam-20260703` 且无未提交文件。

## 本轮交接：Session Source Mode、Diagnostics Guard 与下一步真实来源拆分（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`fix/api-session-source-mode-20260703`
- 基线：本地 `main=619f1c6`，已包含 `02ac6c8 feat(api): add real session adapter seam` 的主线集成

公共底座判断：本轮涉及登录/session/RBAC 可诊断边界，属于公共底座后台基础层。未新增权限码、DTO、状态机或流程；未接真实 JWT/cookie/第三方登录；未引入密钥；未改三端页面；未改 Prisma schema/migration；未批量删除文件，未推送。

### 本轮改动

Session source mode：

- 更新 `apps/api/src/modules/foundation/auth/session-adapter.ts`
  - 新增显式环境变量：`NUNYI_API_SESSION_SOURCE_MODE=auto|header|real`。
  - `auto`：默认模式，保持当前验收行为，使用 header fallback，但 diagnostics 标记为 degraded 并说明仍是 fallback。
  - `header`：显式 dev/test header fallback，仍使用当前三端 header：
    - admin：`x-admin-session-account-id`
    - enterprise：`x-enterprise-session-company-id` + `x-enterprise-session-account-id`
    - miniapp：`x-miniapp-session-user-id`
  - `real`：真实 session source 尚未接入时不静默 fallback 到 header，当前返回无 session；调用方仍走现有结构化 401。
  - 非法值如 `jwt` 会在 provider factory 解析时报错，避免生产误配被当作可用登录。
- 更新 `apps/api/src/modules/foundation/auth/auth.module.ts`
  - `SESSION_ADAPTER` 通过 `createSessionAdapterForMode(resolveSessionSourceMode())` 生成。
  - 新增并导出 `SESSION_SOURCE_DIAGNOSTIC`，供 root diagnostics 聚合。
  - controller request/response shape 未变，业务 app service 不感知 mode。

Diagnostics：

- 更新 `apps/api/src/app.diagnostics.ts`
  - 新增 `auth.sessionSource` diagnostic provider。
  - 输出字段只包含：`mode`、`adapter`、`source`、`fallbackEnabled`、`realSessionEnabled`、`reason`。
  - 不输出 token、session secret、权限配置或内部角色表。
- 更新 `apps/api/src/app.module.ts`
  - root composition import `AuthModule`，让 `SESSION_SOURCE_DIAGNOSTIC` 进入 root diagnostics registry。
  - health 仍只依赖 foundation diagnostics registry；`foundation/health` 不 import domain，也不直接 import auth。

Guard 与测试：

- 更新 `apps/api/test/rbac-session-seam-contract.test.ts`
  - 覆盖 `auto/header/real` mode 解析。
  - 覆盖 `auto/header` 使用 header fallback、`real` 未配置时不 fallback。
  - 覆盖 diagnostics 不泄露 `token/sessionSecret/permissionConfig/internalRoleMap`。
  - 保留 apps 层不得散写 raw 权限字符串 guard。
- 更新 `apps/api/test/foundation-diagnostics-contract.test.ts`
  - 覆盖 `auth.sessionSource` 在 `auto/header` 下 degraded，在 `real` 未配置下 failed。
  - 覆盖 root diagnostics 同时收集 `resumeLead.persistence` 和 `auth.sessionSource`。
  - 保留 health 旧字段兼容和 foundation dependency guard。

### 已影响路径

自动受影响但请求/响应 shape 不变：

- 平台 admin：残疾证审核、企业入驻/职位审核等使用 `AdminSessionService` 的路径。
- 企业端：职位、入驻等使用 `EnterpriseSessionService` 的路径。
- 小程序：残疾证 current/submissions 等使用 `MiniappSessionService` 的路径。

当前默认未配置 env 时为 `auto`，仍可用现有 header fallback；显式 `real` 用于后续真实 source 验收前的安全失败模式。

### 下一步拆分

1. `API-REAL-SESSION-SOURCE-01`
   - 文件范围：`apps/api/src/modules/foundation/auth/*`、必要 root diagnostics/handoff。
   - 输入：`SESSION_ADAPTER`、`SESSION_SOURCE_DIAGNOSTIC`、当前 mode config。
   - 输出：接入真实 session source（内部 session store/JWT/cookie adapter 任选其一由后续公共底座判断），`real` 模式可解析 admin/enterprise/miniapp actor；`auto` 可按配置选择真实 source 或 header fallback。
   - 验证：RBAC contract、foundation diagnostics contract、残疾证 admin/miniapp contract、企业职位/入驻 contract、API test/typecheck/lint/build、`git diff --check`。
2. `API-RBAC-PERMISSION-MAPPING-02`
   - 文件范围：`packages/shared-kernel/src/permissions/*` 如需补契约、`apps/api/src/modules/foundation/auth/*`、相关 app service 权限断言。
   - 输出：平台/企业权限来源不再 hardcode 到 adapter fallback；真实 session source 提供角色/权限映射，不允许 apps 层 raw 权限字符串。
   - 验证：RBAC source guard、权限 contract、如触碰 shared-kernel 跑 shared-kernel typecheck/lint/build。
3. `API-SESSION-HEALTH-SMOKE-01`
   - 文件范围：API smoke doc/script、foundation diagnostics contract。
   - 输出：本地 3001 smoke 能确认 `auth.sessionSource` 在 `auto/header/real` 下的 health-safe 输出；不泄露 session/token。
   - 验证：foundation diagnostics contract、health smoke、API test/typecheck/lint/build。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-miniapp-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-audit-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 shared-kernel，故不跑 shared-kernel 三件套。

### 风险与服务状态

P0 阻断：未发现。默认 `auto` 不改变当前验收 header fallback；显式 `real` 由于真实 source 尚未接入，会返回结构化 401，不会误用 header fallback。

已知风险：

- 真实 JWT/cookie/session store 未接，`real` 模式当前用于安全失败与诊断，不可作为生产登录上线。
- `auto/header` 仍是 dev/test header fallback；合入后 health diagnostics 会明确标记 degraded。
- 当前权限映射仍使用 shared-kernel preset，真实 RBAC 配置来源拆后续。

服务状态：

- 本轮改 API runtime auth provider 与 health diagnostics。老梁合入 main 后建议重启 API 3001，并验证：
  - `GET http://127.0.0.1:3001/api/v1/health` 返回旧字段 `ok/service/sampleStatus`，并 additive 包含 `diagnostics[].key='auth.sessionSource'`。
  - 默认未设置 `NUNYI_API_SESSION_SOURCE_MODE` 时，现有三端 header fallback 仍可用。
  - 如显式设置 `NUNYI_API_SESSION_SOURCE_MODE=real`，缺真实 source 时业务路径返回结构化 401，health 中 `auth.sessionSource.status='failed'`。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `fix/api-session-source-mode-20260703` 且无未提交文件。

## 本轮交接：真实 Session Adapter Seam 与权限映射 Guard（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`fix/api-real-session-adapter-20260703`
- 基线：本地 `main=ccb5526`，已包含 `49812a2 merge: api rbac session seam`

公共底座判断：本轮涉及登录/session/RBAC seam，属于公共底座后台基础层。仅复用 `packages/shared-kernel` 现有 `PlatformPermissionCode/PlatformRoleCode`、`EnterprisePermissionCode/EnterpriseRoleCode` 与 `enterpriseAdminPermissions`，未新增权限码、DTO、状态机或流程。未接真实第三方登录、未引入真实密钥、未改三端页面、未改 Prisma schema/migration，未批量删除文件，未推送。

### 本轮改动

Foundation auth adapter：

- 新增 `apps/api/src/modules/foundation/auth/session-adapter.ts`
  - 定义 `SESSION_ADAPTER` token、`SessionAdapterPort`、admin/enterprise/miniapp session record shape。
  - 新增 `HeaderSessionAdapter`，显式保留当前 dev/test header fallback：
    - admin：`x-admin-session-account-id` 对应 `resolveAdmin({ accountId })`。
    - enterprise：`x-enterprise-session-company-id` + `x-enterprise-session-account-id` 对应 `resolveEnterprise({ companyId, accountId })`。
    - miniapp：`x-miniapp-session-user-id` 对应 `resolveMiniapp({ userId })`。
  - adapter 输出统一 `RequestContext` / actor / roles / permissions；后续真实 session 只替换 provider，不改 controller response shape。
- 更新 `AuthModule`
  - 注册 `SESSION_ADAPTER -> HeaderSessionAdapter`。
  - 保持导出 `AdminSessionService` / `EnterpriseSessionService` / `MiniappSessionService`。
- 更新 `AdminSessionService` / `EnterpriseSessionService` / `MiniappSessionService`
  - 通过统一 `SESSION_ADAPTER` 解析 current actor/current user。
  - 保留原有 401/403 code/message：`AUTH_ADMIN_SESSION_REQUIRED`、`AUTH_ENTERPRISE_SESSION_REQUIRED`、`AUTH_MINIAPP_SESSION_REQUIRED`、`AUTH_PERMISSION_DENIED`、`AUTH_COMPANY_SCOPE_MISMATCH`、`AUTH_REVIEWER_SCOPE_MISMATCH`。
  - 继续返回原有 `accountId/companyId/userId` 字段和 `requestContext`，不改变三端请求/响应 shape。

权限映射 guard：

- 更新 `apps/api/test/rbac-session-seam-contract.test.ts`
  - 覆盖 admin/enterprise/miniapp 三类 session 均通过 `HeaderSessionAdapter` 解析。
  - 覆盖 `AuthModule` 注册 `SESSION_ADAPTER`，三个 session service 通过统一 token 解析。
  - 覆盖 app service source guard：`apps/api/src/modules/apps/**/*.ts` 不允许写散落 raw 权限字符串，必须使用 shared-kernel 权限枚举或 adapter 映射。
  - 继续锁住 auth error shape 不泄露 `token/sessionSecret/permissionConfig/internalRoleMap`。

### 已接入与后续边界

已接入：

- Foundation auth 三类 session service 已统一走 `SessionAdapterPort`。
- 残疾证 admin review、miniapp current/submissions 继续经现有 app service 使用 session seam。
- 企业职位/入驻等现有调用 `EnterpriseSessionService` 的路径自动获得 adapter seam；controller header 名称不变。

未接入，拆后续：

1. `API-REAL-SESSION-SOURCE-01`
   - 将 `HeaderSessionAdapter` 替换或组合真实 session source，例如内部 session store/JWT/cookie adapter。
   - 输入：当前 `SESSION_ADAPTER` token、`RequestContext`、现有三端 header fallback。
   - 输出：真实 admin/enterprise/miniapp session 读取，dev/test fallback 显式开关化。
   - 验证：RBAC contract、残疾证 miniapp/admin contract、企业职位/入驻 contract、API test/typecheck/lint/build、`git diff --check`。
2. `API-RBAC-PERMISSION-MAPPING-02`
   - 将平台/企业角色到权限的映射从当前 hardcoded preset 迁到统一策略或配置源。
   - 输入：shared-kernel 权限枚举、当前 adapter seam。
   - 输出：业务 app service 不感知权限来源，不新增散落权限字符串。
   - 验证：RBAC source guard、权限 contract、如触碰 shared-kernel 跑 shared-kernel typecheck/lint/build。
3. `API-RBAC-SESSION-OBSERVABILITY-01`
   - 为 session adapter 增加诊断/health 可观测信息，不泄露 token/session/权限配置。
   - 输入：foundation diagnostics registry、当前 auth error shape。
   - 输出：可确认当前使用 real/fallback session source 的诊断项。
   - 验证：foundation diagnostics contract、RBAC contract、API test/typecheck/lint/build。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-miniapp-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-audit-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/job-posting-flow.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 shared-kernel，故不跑 shared-kernel 三件套。

### 风险与服务状态

P0 阻断：未发现。当前只是 session adapter seam，不接真实外部登录，不改三端 header 名称和 response shape。

已知风险：

- `HeaderSessionAdapter` 仍是 dev/test fallback，不代表真实登录；下一刀需要接真实 session source 或显式 mode。
- admin 当前仍默认 `Auditor + AuditRead/AuditReview`；enterprise 当前仍默认 `EnterpriseRoleCode.Admin + enterpriseAdminPermissions`。权限来源已被 seam 收口，但尚未接真实 RBAC 配置。
- guard 禁止 app service 写 raw 权限字符串；若后续确需新增权限码，应先走 shared-kernel/公共底座。

服务状态：

- 本轮改 API runtime auth provider。老梁合入 main 后建议重启 API 3001，并验证：
  - `GET http://127.0.0.1:3001/api/v1/health`
  - `GET /api/v1/miniapp/disability-certification/current` 使用现有 `x-miniapp-session-user-id` 仍能通过 current 路径。
  - 缺 session header 的 admin/enterprise/miniapp 路径仍返回结构化 401。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `fix/api-real-session-adapter-20260703` 且无未提交文件。

## 本轮交接：RBAC/Session Seam、Auth Error Shape 与下一刀拆分（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`fix/api-rbac-session-seam-20260703`
- 基线：本地 `main=6940b60`，已包含 `0b2c524 docs(api): finalize health gate runbook` 的主线集成

公共底座判断：本轮涉及权限/session seam，因此走公共底座判断。仅复用 `packages/shared-kernel` 现有 `PlatformPermissionCode/PlatformRoleCode`、`EnterprisePermissionCode/EnterpriseRoleCode`，未新增权限码、DTO 状态机或页面流程。未接真实外部登录、未引入真实密钥、未改三端页面、未改 Prisma schema/migration，未批量删除文件，未推送。

### 本轮改动

Foundation auth seam：

- 新增 `apps/api/src/modules/foundation/auth/request-context.ts`
  - 定义 `RequestActor`、`RequestContext`、`RequestActorType`、`RequestSource`、权限/角色 union。
  - 作为后续真实 session adapter 的统一 current actor/current user contract。
- 新增 `apps/api/src/modules/foundation/auth/auth-error-response.ts`
  - 统一 auth 401/403 输出 `{ success:false, error:{ code, message } }`。
  - 只暴露稳定 code/message，不泄露 token、sessionSecret、内部权限配置。
- 新增 `apps/api/src/modules/foundation/auth/miniapp-session.service.ts`
  - 仍读取现有 `x-miniapp-session-user-id` header 语义，不改变前端调用 shape。
  - 输出 miniapp `RequestContext`，缺 userId 返回 `AUTH_MINIAPP_SESSION_REQUIRED` 401。
- 更新 `AdminSessionService` / `EnterpriseSessionService`
  - 返回 `actor/requestContext/roles/permissions`。
  - 继续使用现有临时 header fallback。
  - 401/403 改为统一 auth error shape。
- 更新 `AuthModule`
  - 导出 `MiniappSessionService`。

残疾证接入 seam：

- 更新 `MiniappDisabilityCertificationApplicationService`
  - 通过 `MiniappSessionService.resolve()` 获取 current user，不再直接把 raw header userId 传入 domain。
  - Controller header 和响应 DTO 不变。
- 更新 `AdminDisabilityCertificationApplicationService`
  - 审核动作通过 `AdminSessionService.assertPermission(..., PlatformPermissionCode.AuditReview)` 走权限 seam。
  - 仍不接真实 RBAC adapter，不改变平台端调用 shape。
- 更新 `MiniappBffModule`
  - 引入 `AuthModule` 供 miniapp 残疾证 app service 注入 session seam。

测试与 guard：

- 新增 `apps/api/test/rbac-session-seam-contract.test.ts`
  - 覆盖 admin/miniapp current actor/request context shape。
  - 覆盖 `AuditReview` 权限 seam。
  - 覆盖 401/403 结构化错误，不泄露 token/session/内部权限配置。
  - Source guard 锁住 auth service 不直接 new Nest auth exception，必须走 `createAuthHttpException`。
- 更新残疾证相关 contract 测试构造，注入 `MiniappSessionService`。
- 更新 `apps/api/package.json`，把 `rbac-session-seam-contract.test.ts` 纳入 API test runner。

### 下一刀拆分

1. `API-REAL-SESSION-ADAPTER-01`
   - 文件范围：`apps/api/src/modules/foundation/auth/*`、admin/enterprise/miniapp BFF module wiring、API handoff。
   - 输入：当前 `RequestContext` seam、现有临时 headers、未来真实 session source。
   - 输出：真实 session adapter 接入 `AdminSessionService/MiniappSessionService/EnterpriseSessionService`，保留 dev/test header fallback 或显式验收模式；不改变三端 response shape。
   - 验证：`pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`、残疾证 miniapp/admin contract、企业职位/入驻 contract、API test/typecheck/lint/build、`git diff --check`。
   - 影响：改 API runtime，合入后需重启 API 3001；前端页面不改，但联调需要确认真实 session/header 注入。
2. `API-RBAC-PERMISSION-MAPPING-01`
   - 文件范围：`packages/shared-kernel/src/permissions/*` 如需补说明、`apps/api/src/modules/foundation/auth/*`、相关 app service 权限断言、API handoff。
   - 输入：现有 shared-kernel 权限码、当前 `assertPermission` seam。
   - 输出：平台/企业/小程序权限码映射进入统一策略；禁止业务 app service 写散落权限字符串。
   - 验证：RBAC seam contract、source guard、受影响业务 contract、shared-kernel typecheck/lint/build 如触碰、API test/typecheck/lint/build。
   - 影响：可能触碰 shared-kernel 说明或权限契约，需公共底座复核；合入后需重启 API 3001。
3. `API-RBAC-ERROR-HANDLER-01`
   - 文件范围：`apps/api/src/modules/foundation/auth/*`、公共异常过滤器或 app error mapper、API handoff。
   - 输入：当前 `createAuthHttpException` 和业务 error mapper。
   - 输出：将 auth 401/403 shape 推广到企业/职位/入驻等现存 auth 错误，不暴露 token/session/内部权限配置。
   - 验证：RBAC seam contract、job posting/company onboarding contract、API test/typecheck/lint/build、`git diff --check`。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/rbac-session-seam-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-audit-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-miniapp-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-error-shape-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-acceptance-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-runtime-prisma-contract.test.ts`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 shared-kernel，故不跑 shared-kernel 三件套。

### 风险与服务状态

P0 阻断：未发现。当前 seam 不接真实外部登录，不改 controller header 名称，不改三端页面调用 shape。

已知风险：

- Admin/enterprise/miniapp session 仍是临时 header fallback；真实 session adapter 下一刀接入。
- 当前 only 残疾证 miniapp/admin 路径使用新 seam；企业端职位/入驻等现有 session service 获得 request context 和结构化错误，但完整权限断言推广拆到后续。
- 真实 RBAC permission mapping 尚未落库/接配置中心，当前 admin 默认 `Auditor + AuditRead/AuditReview`，enterprise 默认 admin permissions，仅用于 seam。

服务状态：

- 本轮改 API runtime seam。老梁合入 main 后建议重启 API 3001，并验证：
  - `GET http://127.0.0.1:3001/api/v1/health`
  - `GET /api/v1/miniapp/disability-certification/current` 缺 `x-miniapp-session-user-id` 返回结构化 401。
  - `POST /api/v1/admin/disability-certification-audit-tasks/:id/reviews` 缺 `x-admin-session-account-id` 返回结构化 401。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `fix/api-rbac-session-seam-20260703` 且无未提交文件。

## 本轮交接：API 最终健康闸口、Smoke Runbook 与下一模块准备（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`fix/api-final-health-gate-20260703`
- 基线：本地 `main=49c57eb`，已包含 `3170f1b fix(api): guard disability certification list pagination` 的主线集成

公共底座判断：本轮不新增审核状态、DTO 状态机、权限码或页面流程。继续复用 `AuditType.DisabilityCertificate`、`AuditStatus.PlatformPending/Approved/Rejected`、简历 MVP 投递/面试/线索状态共享契约；`not_submitted` 仍只作为小程序 current view 态，不进入 DB/schema/history/log。未改企业端、平台端、小程序页面，未改 Prisma schema/migration，未接真实 OSS/RBAC/session/foundation audit-log，未批量删除文件，未推送。

### 最终健康闸口 CR 结论

复核范围：

- `apps/api/src/modules/apps/admin/disability-certifications/*`
- `apps/api/src/modules/apps/miniapp/disability-certification/*`
- `apps/api/src/modules/domain/disability-certification/*`
- `apps/api/src/modules/apps/disability-certification-error*.ts`
- `apps/api/scripts/disability-certification-smoke.ts`
- `apps/api/test/disability-certification-*`
- `apps/api/test/resume-mvp-freeze-boundary-guard.test.ts`
- `docs/tasks/api/disability-certification-smoke.md`

结论：

1. Controller 未绕过 application/domain；admin/miniapp controller 只注入 application service。
2. Application service 未直接依赖 Prisma/repository；残疾证业务编排通过 domain service。
3. 残疾证错误 shape 维持 `{ success:false, error:{ code, message } }`，400/404/409 有 contract 覆盖。
4. 材料 DTO 仍只返回展示元数据/URL，不返回 `storageRef/storageProvider/objectKey/signed URL/secret/oss://`。
5. `not_submitted` 只在 miniapp current view 装配，不进入 schema/migration/history/log。
6. 平台审核列表分页已有边界：`page/pageSize` 非整数、`<=0` 或 `pageSize>100` 返回结构化 400。
7. 简历 MVP guard 继续锁住 `continue_processing` 仅历史兼容、无 `no_show/爽约`、平台线索池主状态四态不外溢到小程序/企业端用户态。
8. Prisma read path 当前无明显 N+1；平台残疾证列表仍有 count/groupBy 下推 P1 债务，但不阻塞当前验收。

本轮未发现 API P0/P1 阻断。

### 本轮改动

Runbook 与 guard：

- 更新 `docs/tasks/api/disability-certification-smoke.md`
  - 补齐 `NUNYI_API_PERSISTENCE_MODE=auto|memory|prisma` 说明。
  - 补齐平台审核列表分页边界 smoke：`pageSize=20` 成功、`pageSize=101` 结构化 400。
  - 补齐简历/线索关键合同验证命令与四态合同说明。
  - 补齐下一模块拆分：RBAC/session seam、OSS safe material URL seam、foundation audit-log seam、Prisma count 优化。
- 更新 `apps/api/test/disability-certification-production-guard.test.ts`
  - 锁住 smoke/runbook 必须包含 pagination boundary、persistence mode、简历/线索 guard 和下一模块拆分任务名。

### 下一轮可执行拆分

1. `API-RBAC-SESSION-SEAM-01`
   - 文件范围：`apps/api/src/modules/foundation/auth/*`、残疾证 miniapp/admin application service、必要 shared-kernel 权限说明、`docs/tasks/api/task-handoff.md`。
   - 输入：现有 miniapp/admin 临时 header、`AdminSessionService`、shared-kernel 权限占位。
   - 输出：真实平台 admin session、求职者 session 与权限码接入 seam；不改变现有前端调用 response shape；保留明确 dev/test fallback。
   - 验证：`pnpm --filter @nuanyi/api exec tsx test/disability-certification-miniapp-contract.test.ts`、`pnpm --filter @nuanyi/api exec tsx test/disability-certification-audit-contract.test.ts`、`pnpm --filter @nuanyi/api exec tsx test/disability-certification-error-shape-contract.test.ts`、API test/typecheck/lint/build、`git diff --check`。
   - 重启：改 API runtime，合入后需要重启 API 3001。
2. `API-OSS-SAFE-MATERIAL-URL-SEAM-01`
   - 文件范围：`apps/api/src/modules/foundation/files/*` 或等价 file seam、残疾证 material mapper/repository、smoke runner/production guard、`docs/tasks/api/task-handoff.md`。
   - 输入：当前 material DTO、`fileUrl` 占位、Prisma 私有存储字段。
   - 输出：残疾证材料安全访问 seam，禁止 object key/signed URL/secret/内部路径直出；不接真实密钥。
   - 验证：`pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`、`pnpm --filter @nuanyi/api exec tsx test/disability-certification-acceptance-contract.test.ts`、`pnpm --filter @nuanyi/api exec tsx test/disability-certification-smoke-runner-contract.test.ts`、API test/typecheck/lint/build、`git diff --check`。
   - 重启：改 API runtime，合入后需要重启 API 3001。
3. `API-FOUNDATION-AUDIT-LOG-SEAM-01`
   - 文件范围：`apps/api/src/modules/foundation/audit-log/*` 或等价 audit seam、残疾证 submit/review 写路径、日志/状态历史 mapper、`docs/tasks/api/task-handoff.md`。
   - 输入：现有 statusHistory/operationLogs、`actor/action/from/to/reason/source`。
   - 输出：审核/状态变更操作日志进入 foundation audit-log 的最小落点；平台详情日志/状态历史 DTO 保持兼容。
   - 验证：`pnpm --filter @nuanyi/api exec tsx test/disability-certification-audit-contract.test.ts`、`pnpm --filter @nuanyi/api exec tsx test/disability-certification-runtime-prisma-contract.test.ts`、`pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts`、API test/typecheck/lint/build、`git diff --check`。
   - 重启：改 API 写路径/foundation runtime，合入后需要重启 API 3001。

仍保留 P1：`API-DISABILITY-CERTIFICATION-PRISMA-COUNT-01`，负责平台 tasks 列表 where/skip/take/count/groupBy 下推，保持 statusCounts 口径不变。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 shared-kernel，故不跑 shared-kernel 三件套。

### 服务状态

本轮只改 API 测试 guard 与 runbook/handoff 文档，不改 runtime 代码。老梁合入 main 后无需因本轮改动强制重启 API 3001；如要按最新 runbook 验收，可确认主仓包含本提交后运行：

- `GET http://127.0.0.1:3001/api/v1/health`
- `pnpm --filter @nuanyi/api exec tsx scripts/disability-certification-smoke.ts`
- `GET http://127.0.0.1:3001/api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=101` 应返回结构化 400

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `fix/api-final-health-gate-20260703` 且无未提交文件。

## 本轮交接：残疾证认证 Prisma count 准备、分页边界与 P1 拆分（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`fix/api-disability-certification-prisma-count-plan-20260703`
- 基线：本地 `main=8821334`，已包含 `0663b02 docs(api): record disability certification readiness plan` 的主线集成

公共底座判断：本轮不新增审核状态、DTO 状态机、权限码或页面流程。继续复用 `AuditType.DisabilityCertificate` 与 `AuditStatus.PlatformPending/Approved/Rejected`；`not_submitted` 仍只作为小程序 current view 态，不进入 DB/schema/history/log。未改企业端、平台端、小程序页面，未改 Prisma schema/migration，未接真实 OSS/RBAC/session/foundation audit-log，未批量删除文件，未推送。

### 本轮改动

分页边界：

- 更新 `apps/api/src/modules/apps/admin/disability-certifications/disability-certification.application-service.ts`
  - 平台残疾证审核列表 `page/pageSize` 在 admin application service 边界解析。
  - 默认仍为 `page=1&pageSize=20`。
  - 非整数、空/非法数字、`<=0`、`pageSize>100` 返回既有残疾证错误 shape 的 400。
  - 超出总页数的合法页返回空 `items`，保留稳定 `pagination`。
- 更新 `apps/api/test/disability-certification-audit-contract.test.ts`
  - 覆盖分页第一页/第二页/空页。
  - 覆盖非法 `page/pageSize` 结构化 400。

Prisma count 下推准备：

- 更新 `apps/api/test/disability-certification-production-guard.test.ts`
  - 锁住当前 statusCounts 口径：keyword/type/level/date 过滤后统计三态，`items` 再应用 status tab 与 pagination。
  - 锁住 admin 列表 `pageSize` 有 100 上限，避免下推前出现无界响应。
  - 明确当前 Prisma list 仍是 `findMany` 全量映射路径；本轮不做 repository port 大改，避免把 count/groupBy、分页和 read mapper 一次混进 runtime。

### Prisma count/groupBy 目标口径

下一刀 `API-DISABILITY-CERTIFICATION-PRISMA-COUNT-01` 建议输入输出：

- 输入：`keyword`、`disabilityType`、`disabilityLevel`、`submittedFrom/submittedTo`、`status`、`page`、`pageSize`。
- `baseWhere`：先应用 `auditType=disability_certificate` 与 keyword/type/level/date。
- `statusCounts`：基于 `baseWhere` 分别统计 `platform_pending/approved/rejected` 与 `total`，不受当前 status tab 影响。
- `itemsWhere`：`baseWhere + status`，再应用 `orderBy latestUpdatedAt desc/id desc`、`skip/take`。
- 输出：保持现有 `items/pagination/statusCounts` DTO shape，不把 Prisma row/type 泄漏到 controller/DTO。

### P1 并行任务拆分

1. `API-DISABILITY-CERTIFICATION-RBAC-SESSION-01`
   - Owner：API 小习，需与公共底座/RBAC 负责人确认权限码命名。
   - 输入：现有 miniapp/admin 临时 header、`AdminSessionService`、shared-kernel 权限占位。
   - 输出：平台 admin session、求职者 session 与权限码接入；dev/test fallback 或验收模式明确。
   - 验证：残疾证 miniapp/admin contract、错误 shape、API test/typecheck/lint/build。
   - 前端/API 重启：改 API 鉴权/session runtime，合入后需要重启 API 3001；前端无需改页面但需联调 header/session。
2. `API-DISABILITY-CERTIFICATION-OSS-SAFE-URL-01`
   - Owner：API 小习，需 OSS/文件底座 owner 提供安全 URL seam。
   - 输入：当前 material DTO、fileUrl 占位、Prisma 私有存储字段。
   - 输出：只返回可展示安全 URL/元数据；继续禁止 object key、签名参数、secret、内部路径泄露。
   - 验证：材料 DTO 安全 contract、production guard、smoke runner、API test/typecheck/lint/build。
   - 前端/API 重启：改 API runtime，需要重启 API 3001；三端页面按 URL 展示无需改契约时不重启前端。
3. `API-DISABILITY-CERTIFICATION-AUDIT-LOG-FOUNDATION-01`
   - Owner：API 小习，需 foundation audit-log owner 确认统一事件字段。
   - 输入：现有 statusHistory/operationLogs、`actor/action/from/to/reason/source`。
   - 输出：审核动作写入 foundation audit-log，同时保持平台详情日志/状态历史 DTO 兼容。
   - 验证：审核通过/驳回 contract、日志/状态历史顺序、foundation diagnostics/health、API test/typecheck/lint/build。
   - 前端/API 重启：改 API 写路径和 foundation runtime，需要重启 API 3001；前端不改页面。
4. `API-DISABILITY-CERTIFICATION-PRISMA-COUNT-01`
   - Owner：API 小习。
   - 输入：本轮锁定的 count 口径、repository port、Prisma application/material/history/log schema。
   - 输出：平台 tasks 列表 where/skip/take/count/groupBy 下推；保留 read mapper 和 DTO shape。
   - 验证：audit contract、Prisma runtime contract、production guard、API test/typecheck/lint/build、Prisma validate。
   - 前端/API 重启：改 API read runtime，需要重启 API 3001；不需要前端重启。

P2 保持：

- `API-RESUME-DISABILITY-CERTIFICATION-SYNC-01`：残疾证审核结果与简历 `disabilityInfo.disabilityAuthStatus` 联动。
- `API-DISABILITY-CERTIFICATION-SMOKE-CI-01`：只读 smoke helper 接入本地验收或 CI 可选 job，仍禁止默认写 seed 或执行 `--review`。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-audit-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 shared-kernel，故不跑 shared-kernel 三件套。

### 风险与服务状态

P0 阻断：未发现。残疾证认证平台列表已有分页上限和非法参数 400；Prisma count/groupBy 下推仍是 P1 生产化债，不阻塞当前 MVP 验收。

已知风险：

- 平台列表当前仍由 Prisma repository `findMany` 拉取后 domain 内存过滤、统计、分页；生产大数据量前必须执行 `API-DISABILITY-CERTIFICATION-PRISMA-COUNT-01`。
- `getLogs` 仍使用现有分页解析口径，本轮仅按任务范围处理平台 tasks 列表分页边界；后续可单独补日志分页 guard。

服务状态：

- 本轮改动包含 API runtime 边界校验。老梁合入 main 后建议重启 API 3001，并验证：
  - `GET http://127.0.0.1:3001/api/v1/health`
  - `GET http://127.0.0.1:3001/api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=20`
  - `GET http://127.0.0.1:3001/api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=101` 应返回结构化 400

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `fix/api-disability-certification-prisma-count-plan-20260703` 且无未提交文件。

## 本轮交接：残疾证认证生产 readiness 文档、边界 CR 与债务计划（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`fix/api-disability-certification-production-readiness-20260703`
- 基线：本地 `main=9853b51`，已包含 `88ae620 test(api): finalize disability certification smoke guards` 的主线集成

公共底座判断：本轮不新增审核状态、DTO 状态机、权限码或页面流程。继续复用 `AuditType.DisabilityCertificate` 与 `AuditStatus.PlatformPending/Approved/Rejected`；`not_submitted` 仍只作为小程序 current view 态，不进入 DB/schema/history/log。未改企业端、平台端、小程序页面，未改 Prisma schema/migration，未接真实 OSS/RBAC/session/foundation audit-log，未批量删除文件，未推送。

### 本轮改动

Runtime smoke 文档：

- 更新 `docs/tasks/api/disability-certification-smoke.md`
  - 补齐主仓 API 3001 重启后的 health 验证。
  - 补齐 `NUNYI_API_SMOKE_BASE_URL`、pending/approved user、admin account、auditTaskId 覆盖方式。
  - 明确只读 smoke 与 `--review` opt-in 边界。
  - 增加 400/404/409 常见排查与预期错误 code。
  - 继续强调不接真实密钥、不默认 seed 生产数据。

边界 CR guard：

- 增强 `apps/api/test/disability-certification-production-guard.test.ts`
  - 锁住 admin/miniapp controller 不 import Prisma、domain service 或 repository，只通过 application service 编排。
  - 锁住 admin/miniapp application service 不 import Prisma/repository，只通过 domain service 编排。
  - 锁住 smoke 文档必须包含 runtime env、400/404/409 排查和核心错误码。

### 严格 CR 结论

已复核范围：

- `apps/api/src/modules/apps/admin/disability-certifications/*`
- `apps/api/src/modules/apps/miniapp/disability-certification/*`
- `apps/api/src/modules/domain/disability-certification/*`
- `apps/api/scripts/disability-certification-smoke.ts`
- `apps/api/src/modules/apps/disability-certification-error*.ts`

结论：

1. Controller 未绕过 application/domain；当前 controller 只注入 application service。
2. Application service 未直接依赖 Prisma/repository；通过 domain service 编排。
3. 残疾证错误 shape 已统一为 `{ success:false, error:{ code, message } }`，400/404/409 有 contract 覆盖。
4. 材料 view DTO 仍只返回 `materialId/fileName/fileUrl/mimeType/fileSize/uploadedAt`，未返回 `storageRef/storageProvider/objectKey/signed URL/secret`。
5. Prisma read path 无 N+1：`findMany/findFirst` 使用 include 一次带出 materials/statusHistory/operationLogs。
6. P1 性能债：平台列表仍是 Prisma `findMany` 拉全量后在 domain 内存过滤、分页和 `statusCounts` 统计；当前 MVP 可验收，生产大数据量前需下推 where/skip/take/count/groupBy。

本轮未发现 API P0 阻断。

### 后续任务清单

P1：

1. `API-DISABILITY-CERTIFICATION-PRISMA-COUNT-01`
   - 将平台 tasks 列表的 `where`、`skip/take`、`count`、`statusCounts` 下推 Prisma。
   - 保持 `statusCounts` 口径：应用 keyword/type/level/date 后统计三态，`items` 再应用 status。
2. `API-DISABILITY-CERTIFICATION-RBAC-SESSION-01`
   - 接平台 admin session、求职者 session 与权限码。
   - 替换临时 header，保留 dev/test fallback 或明确验收模式。
3. `API-DISABILITY-CERTIFICATION-OSS-SAFE-URL-01`
   - 接真实对象存储安全访问 URL。
   - DTO 继续禁止 object key、签名参数、secret、内部路径泄露。
4. `API-DISABILITY-CERTIFICATION-AUDIT-LOG-FOUNDATION-01`
   - 将领域内 statusHistory/operationLog 接入 foundation audit-log。
   - 保持现有平台详情/日志 DTO 兼容。

P2：

1. `API-RESUME-DISABILITY-CERTIFICATION-SYNC-01`
   - 残疾证审核通过/驳回后同步简历 `disabilityInfo.disabilityAuthStatus`。
   - 需与简历 shared-kernel DTO 和小程序简历读写契约一起评审。
2. `API-DISABILITY-CERTIFICATION-SMOKE-CI-01`
   - 将只读 smoke helper 接入本地验收或 CI 可选 job。
   - 仍禁止默认写 seed 或执行 `--review`。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 shared-kernel，故不跑 shared-kernel 三件套。

### 服务状态

本轮只改 API 测试 guard 与文档/handoff；未改 runtime 代码。老梁合入 main 后无需因本轮改动强制重启 API 3001；如果要使用最新 smoke 文档和 guard 结果做验收，可确认主仓已经包含本提交后运行：

- `GET http://127.0.0.1:3001/api/v1/health`
- `pnpm --filter @nuanyi/api exec tsx scripts/disability-certification-smoke.ts`

如需审核写动作，必须确认 dev/test seed 后再运行 `--review`。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `fix/api-disability-certification-production-readiness-20260703` 且无未提交文件。

## 本轮交接：残疾证认证 smoke runner、错误 shape 与债务登记（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`fix/api-disability-certification-smoke-health-final-20260703`
- 基线：本地 `main=39bb988`，已包含 `42851ad test(api): strengthen disability certification acceptance contracts` 的主线集成

公共底座判断：本轮不新增审核状态、权限、DTO 状态机或页面流程。继续复用 `AuditType.DisabilityCertificate` 与 `AuditStatus.PlatformPending/Approved/Rejected`；`not_submitted` 仍只作为小程序 current view 态，不进入 DB/schema/history/log。未改企业端、平台端、小程序页面，未改 Prisma schema/migration，未接真实 OSS/RBAC/session/foundation audit-log，未批量删除文件，未推送。

### 本轮改动

Smoke runner：

- 新增 `apps/api/scripts/disability-certification-smoke.ts`
  - 默认只读 smoke：`health`、小程序 pending/approved current、平台 tasks、detail、logs、status-history。
  - 审核写动作必须显式 `--review` 才会执行；默认不会发起 `POST reviews`，避免误改生产/验收数据。
  - 支持 env 覆盖：
    - `NUNYI_API_SMOKE_BASE_URL`
    - `NUNYI_API_SMOKE_PENDING_USER_ID`
    - `NUNYI_API_SMOKE_APPROVED_USER_ID`
    - `NUNYI_API_SMOKE_ADMIN_ACCOUNT_ID`
    - `NUNYI_API_SMOKE_AUDIT_TASK_ID`
  - smoke 响应 guard 会检查 object key、storageRef、signature、secret、`oss://` 等敏感字段不泄露。
- 更新 `docs/tasks/api/disability-certification-smoke.md`
  - 写清执行命令、默认只读、`--review` 风险边界和 dev/test seed 前置。
- 新增 `apps/api/test/disability-certification-smoke-runner-contract.test.ts`
  - 锁住 runner 默认不包含 POST。
  - 锁住 `--review` 才包含审核写动作。
  - 锁住 smoke 文档引用 runner 命令和只读默认。

错误 shape 冻结：

- 新增 `apps/api/src/modules/apps/disability-certification-error-response.ts`
  - 残疾证认证领域错误统一输出 `{ success:false, error:{ code, message } }`。
  - 400/404/409 分别映射到 Nest `BadRequestException/NotFoundException/ConflictException`，但 response body 为统一 API error shape。
- 更新 `apps/api/src/modules/apps/disability-certification-error.mapper.ts`
  - `InvalidQuery/InvalidReviewResult/InvalidSubmission/RejectReasonRequired` -> 400。
  - `AuditTaskNotFound` -> 404。
  - `SubmissionConflict/TerminalAuditTask` -> 409。
- 新增 `apps/api/test/disability-certification-error-shape-contract.test.ts`
  - 覆盖 miniapp/admin 400/404/409。
  - 覆盖错误 body 不泄露证件号、object key、storageRef、signature、secret、`oss://`。

API test runner：

- `apps/api/package.json` 纳入新增 error-shape 和 smoke-runner contract。

### Smoke 使用

只读 smoke：

```bash
pnpm --filter @nuanyi/api exec tsx scripts/disability-certification-smoke.ts
```

审核写动作 smoke：

```bash
pnpm --filter @nuanyi/api exec tsx scripts/disability-certification-smoke.ts --review
```

`--review` 只允许对 dev/test seed 或明确验收数据使用。若需要 seed，仍必须显式设置 `NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION=1` 后重启 API；生产默认不要开启 seed。

### P0 阻断与生产化债务

P0 阻断：

- 暂未发现阻断切残疾证认证联调/验收的 API P0。当前 API 已具备小程序 current/submissions、平台 tasks/detail/review/logs/status-history、Prisma runtime、smoke runner、错误 shape guard。

生产化债务：

1. 真实 RBAC/session：当前仍使用临时 header；后续需接统一平台 session、求职者 session 与权限码。
2. OSS/安全 URL：当前只返回展示 URL/元数据，不接真实对象存储签名；后续需接安全 URL 生成与过期策略，且继续禁止 object key/secret 泄露。
3. Foundation audit-log：当前仍是残疾证领域内 status history/operation log seam；后续迁移到公共 audit-log，同时保持现有 DTO 兼容。
4. Prisma count 优化：平台列表 `statusCounts` 当前仍是 repository 读出后 domain 统计；大数据量需下推 Prisma count/groupBy。
5. 简历联动：残疾证认证通过/驳回与简历 `disabilityInfo.disabilityAuthStatus` 的同步仍待简历集成刀处理。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-error-shape-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-smoke-runner-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-miniapp-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-audit-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-acceptance-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

本轮未触碰 shared-kernel，故不跑 shared-kernel 三件套。

### 服务状态

本轮新增 API smoke helper、错误响应 helper，并修改残疾证认证错误 mapper/test runner。隔离 worktree 未重启主测 API 3001；老梁合入 main 后建议重启 API 3001，并验证：

- `GET http://127.0.0.1:3001/api/v1/health`
- 只读 smoke helper：`pnpm --filter @nuanyi/api exec tsx scripts/disability-certification-smoke.ts`

如需要验证审核写动作，先确认使用 dev/test seed，再运行带 `--review` 的 smoke helper。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `fix/api-disability-certification-smoke-health-final-20260703` 且无未提交文件。

## 本轮交接：残疾证认证验收合同、分页统计与观测 seam（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`fix/api-disability-certification-acceptance-contract-20260703`
- 基线：本地 `main=86b5916`，已包含 `6fb278d test(api): guard disability certification production boundaries` 的主线集成

公共底座判断：本轮涉及残疾证认证列表 DTO、查询参数、状态历史/日志展示字段，已在 `packages/shared-kernel` 做 additive 契约扩展。继续复用 `AuditType.DisabilityCertificate` 与 `AuditStatus.PlatformPending/Approved/Rejected`；没有新增审核状态、权限或业务流程。`not_submitted` 仍只在小程序 current 未提交视图出现，不写入 DB/schema/status-history/log。未改企业端/平台端/小程序页面，未改 Prisma schema/migration，未接真实 OSS/RBAC/session/foundation audit-log，未批量删除文件，未推送。

### 本轮改动

验收级 contract：

- 新增 `apps/api/test/disability-certification-acceptance-contract.test.ts`
  - 覆盖小程序提交后平台列表可见、平台详情材料安全字段、平台通过/驳回后小程序 current 同步变化。
  - 覆盖 logs/status-history 按 `createdAt` 升序稳定返回。
  - 覆盖 `not_submitted` 不进入 status-history/log。
  - 覆盖缺小程序 header、非法材料、重复审核、非 pending 审核、not found 等结构化错误。
- 增强 `apps/api/test/disability-certification-audit-contract.test.ts`
  - 锁住平台列表 `statusCounts` 响应 shape。
  - 锁住 `disabilityType/disabilityLevel` 查询过滤。
  - 锁住 status-history/log 的 `actor/action/fromStatus/toStatus/reason/source` 观测字段。

Shared-kernel/API 契约：

- `DisabilityCertificationAuditQueryDto` 新增 `disabilityType/disabilityLevel` 查询参数。
- 新增 `DisabilityCertificationAuditStatusCountsDto` 与 `DisabilityCertificationAuditListResponseDto`。
- `DisabilityCertificationAuditStatusHistoryDto` additive 增加 `action/actorId/actorType/reason/source`。
- `DisabilityCertificationAuditLogEntryDto` additive 增加 `action/actorId/actorType/fromStatus/toStatus/reason/source`。
- 平台列表仍保留旧 `items/pagination` 字段，新增 `statusCounts`；旧字段含义不变。

运行时口径：

- `AdminDisabilityCertificationApplicationService.list()` 返回 `items/pagination/statusCounts`。
- `statusCounts` 统计口径：先应用 `keyword/disabilityType/disabilityLevel/submittedFrom/submittedTo`，再统计三态与 total；`items` 再额外应用 `status` 过滤和分页。
- `DisabilityCertificationDomainService.list()` 增加类别/等级过滤与统计。
- in-memory seed、提交、审核会写入观测字段。
- Prisma mapper 不新增 DB 字段，基于现有 operation/status-history 推导观测字段，避免迁移风险。

### Endpoint / DTO 边界

- `GET /api/v1/admin/disability-certification-audit-tasks`
  - 新增查询：`disabilityType?`、`disabilityLevel?`
  - 响应：`{ items, pagination, statusCounts }`
- `GET /api/v1/admin/disability-certification-audit-tasks/:id`
  - `statusHistory[]` additive 暴露 `actor/action/reason/source`
- `GET /api/v1/admin/disability-certification-audit-tasks/:id/logs`
  - `logs[]` additive 暴露 `actor/action/fromStatus/toStatus/reason/source`
- `GET /api/v1/miniapp/disability-certification/current`
  - 审核后 current 读取最新状态；`not_submitted` 仍仅为无记录 view state

材料安全边界未变：响应 DTO 只返回 `materialId/fileName/fileUrl/mimeType/fileSize/uploadedAt`；不返回 object key、storageRef、signed URL、secret、内部存储路径。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-acceptance-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-audit-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `pnpm --filter @nuanyi/shared-kernel typecheck`
- `pnpm --filter @nuanyi/shared-kernel lint`
- `pnpm --filter @nuanyi/shared-kernel build`
- `git diff --check`

### 服务状态

本轮改了 API runtime DTO/domain/application service 与 shared-kernel 契约。隔离 worktree 未重启主测 API 3001；老梁合入 main 后需要重启 API 3001，并验证：

- `GET http://127.0.0.1:3001/api/v1/health`
- `GET http://127.0.0.1:3001/api/v1/admin/disability-certification-audit-tasks`
- `GET http://127.0.0.1:3001/api/v1/admin/disability-certification-audit-tasks?disabilityType=肢体残疾`
- `GET http://127.0.0.1:3001/api/v1/miniapp/disability-certification/current`（带 `x-miniapp-session-user-id`）

### 风险 / 后续生产化债

1. 平台列表 `statusCounts` 目前在 repository 读出后由 domain 内存统计；真实大数据量下需下推 Prisma count/groupBy，另列 `API-DISABILITY-CERTIFICATION-PRISMA-COUNT-01`。
2. 观测字段仍是残疾证领域内 history/log seam，未接真实 foundation audit-log。
3. 真实 RBAC/session、真实 OSS 文件服务、简历 `disabilityInfo.disabilityAuthStatus` 联动仍是后续债务。
4. Prisma schema 未新增日志观测列；当前 mapper 根据已有 operation/history 推导，满足 MVP 展示，后续 audit-log 统一化时再迁移。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `fix/api-disability-certification-acceptance-contract-20260703` 且无未提交文件。

## 本轮交接：残疾证认证生产边界守卫与 smoke 文档（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`fix/api-disability-certification-production-guard-20260703`
- 基线：本地 `main=e81c111`，已包含 `de77a8a feat(api): switch disability certification to prisma runtime`

公共底座判断：本轮不新增审核状态、DTO、权限、日志类型或页面流程，只给残疾证认证 runtime Prisma 切换补生产边界 guard、dev smoke 文档和 health/startup 回归测试。继续复用 `AuditType.DisabilityCertificate` 与 `AuditStatus.PlatformPending/Approved/Rejected`；`not_submitted` 仍仅为小程序 current view 态，不写入 DB/schema/history/log。未改企业端/平台端/小程序页面，未改 Prisma schema/migration，未接真实 OSS/RBAC/session/foundation audit-log，未批量删除文件，未推送。

### 本轮改动

新增生产边界 guard：

- `apps/api/test/disability-certification-production-guard.test.ts`
  - 锁住 dev seed 必须显式 `NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION=1` 才开启。
  - 锁住 seed 只在 `decision.provider === 'prisma'` 时执行。
  - 锁住 Prisma runtime mapper 不返回 `storageRef/storageProvider` 等私有存储字段。
  - 锁住 `not_submitted` 只出现在小程序 current view，schema/migration 不包含该值。
  - 锁住 production Prisma runtime source 不包含 `oss://`、`signature=`、`secret=` 等敏感 URL/密钥痕迹。
  - 锁住 diagnostics collect 失败时 `/health` 旧字段仍保持 HTTP 层可返回的兼容结果。

增强 runtime Prisma contract：

- `apps/api/test/disability-certification-runtime-prisma-contract.test.ts`
  - 覆盖非法 `NUNYI_API_PERSISTENCE_MODE` 返回稳定启动错误。
  - 覆盖默认不 seed：未显式开关时找不到 `disability-certification-audit-dev-pending`。
  - 覆盖审核通过后重复审核返回 `ConflictException`，保证通过/驳回只允许 pending 态。

新增 smoke 文档：

- `docs/tasks/api/disability-certification-smoke.md`
  - 记录主仓重启后验证 `GET current`、admin tasks/detail、review、logs、status-history 的 headers、路径和预期。
  - 明确 `NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION=1` 默认关闭，dev/test smoke 才开启。
  - 明确材料响应不返回 object key、signed URL、secret、内部存储路径。

API test runner：

- `apps/api/package.json` 将 production guard 纳入 `pnpm --filter @nuanyi/api test`。

### 本轮验证

已执行并通过：

- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-runtime-prisma-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-production-guard.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

### 服务状态

本轮只改 API 测试、dev smoke 文档和 test runner；未改 runtime 代码。但由于上一刀 runtime provider 已合入且本轮交接用于主仓验收，老梁合入后仍建议重启 API 3001，并验证：

- `GET http://127.0.0.1:3001/api/v1/health`
- `GET http://127.0.0.1:3001/api/v1/miniapp/disability-certification/current`
- `GET http://127.0.0.1:3001/api/v1/admin/disability-certification-audit-tasks`

如要验证 seed smoke，需显式设置 `NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION=1` 后重启 API；生产/默认环境不要开启。

### 风险 / 后续生产化债

1. 本轮未接真实 RBAC/session/foundation audit-log；仍沿用临时 header 和领域内 history/log。
2. 本轮未接真实 OSS 文件服务；继续只返回材料元数据和安全 URL。
3. 本轮未执行真实数据库 `migrate deploy`；依赖前序残疾证 Prisma migration 已按主仓策略应用。
4. 与简历 `disabilityInfo.disabilityAuthStatus` 的联动仍未写入，后续简历集成刀处理。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `fix/api-disability-certification-production-guard-20260703` 且无未提交文件。

## 本轮交接：残疾证认证 runtime Prisma 切换与 dev smoke seam（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-disability-certification-runtime-prisma-20260703`
- 基线：本地 `main=00d1820` 已包含 `6f03a30 feat(api): add disability certification prisma schema seam`

公共底座判断：本轮只把已合入的残疾证认证 shared-kernel/API 契约接入真实 Prisma repository runtime provider，不新增审核状态、DTO、权限或页面能力。继续复用 `AuditType.DisabilityCertificate` 与 `AuditStatus.PlatformPending/Approved/Rejected`；`not_submitted` 仍仅为小程序 current view 态，不写入 DB。未改企业端/平台端/小程序页面，未改 Prisma schema/migration，未接真实 OSS/RBAC/session/foundation audit-log，未批量删除文件，未推送。

### Runtime provider 切换

已将残疾证认证读写路径切到统一 async repository port：

- `DISABILITY_CERTIFICATION_REPOSITORY`：domain service 唯一注入点。
- `DisabilityCertificationRepository`：dev/in-memory fallback，保留既有 demo 数据。
- `DisabilityCertificationPrismaRepository`：真实 Prisma provider，覆盖小程序 current/submissions 与平台审核 tasks/detail/review/logs/status-history。
- `DisabilityCertificationDomainModule`：集中做 provider 选择；controller/application service 不感知 Prisma。

Provider 模式：

- `NUNYI_API_PERSISTENCE_MODE=auto`（默认）：配置 `DATABASE_URL` 且 Prisma delegates 完整时使用 Prisma，否则 fallback in-memory。
- `NUNYI_API_PERSISTENCE_MODE=memory`：强制 in-memory。
- `NUNYI_API_PERSISTENCE_MODE=prisma`：禁止静默 fallback；缺 `DATABASE_URL` 或残疾证 Prisma delegates 不完整时结构化启动失败。

写入语义：

- 小程序提交/重提：application upsert、materials replace、status history create、operation log create 在 Prisma transaction 内完成。
- 平台通过/驳回：application update、status history create、operation log create 在 Prisma transaction 内完成。
- 平台列表/详情/日志/状态历史和小程序 current 均从同一个 provider 读取，保证写后读一致。

### Dev seed / smoke seam

新增显式关闭默认的 dev/test seed seam：

- 开关：`NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION=1`
- 仅当 provider 选择为 Prisma 时执行；生产默认不 seed，不污染正式数据。
- 种子账号/headers：
  - 小程序 pending 用户：`x-miniapp-session-user-id: user-disability-dev-pending`
  - 小程序 approved 用户：`x-miniapp-session-user-id: user-disability-dev-approved`
  - 平台审核账号：`x-admin-session-account-id: admin-disability-dev`
- 可验证路径：
  - `GET /api/v1/miniapp/disability-certification/current`
  - `GET /api/v1/admin/disability-certification-audit-tasks`
  - `POST /api/v1/admin/disability-certification-audit-tasks/disability-certification-audit-dev-pending/reviews`

材料安全边界未变：Prisma schema 可保存私有存储引用，但 mapper/DTO/contract 只返回 `materialId/fileName/fileUrl/mimeType/fileSize/uploadedAt`，不返回 object key、签名、密钥。

### 关键文件

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/disability-certification/disability-certification.repository.ts` | 抽出 async repository port，in-memory fallback 实现 submit/review 原子写入语义。 |
| `apps/api/src/modules/domain/disability-certification/disability-certification.prisma-repository.ts` | Provider factory、delegate guard、Prisma repository runtime port、dev seed helper。 |
| `apps/api/src/modules/domain/disability-certification/disability-certification.module.ts` | 集中选择 Prisma/fallback provider，并按显式 env 开关执行 dev seed。 |
| `apps/api/src/modules/domain/disability-certification/disability-certification.domain-service.ts` | async 化 domain orchestration，组装完整 history/log 后交给 repository 原子写入。 |
| `apps/api/src/modules/apps/admin/disability-certifications/*` | async 化平台审核 BFF path，路由和 DTO 不变。 |
| `apps/api/src/modules/apps/miniapp/disability-certification/*` | async 化小程序 current/submissions BFF path，路由和 DTO 不变。 |
| `apps/api/test/disability-certification-runtime-prisma-contract.test.ts` | 新增 provider switch + runtime write/read + dev seed smoke contract。 |
| `apps/api/package.json` | 将 runtime Prisma contract 纳入 API test。 |

### 本轮验证

已执行并通过：

- `DATABASE_URL=postgresql://nuanyi:nuanyi@localhost:5432/nuanyi pnpm exec prisma validate --schema prisma/schema.prisma`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-runtime-prisma-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-audit-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-miniapp-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/disability-certification-prisma-contract.test.ts`
- `pnpm --filter @nuanyi/api test`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

### 服务状态

本轮改了 API runtime provider、domain、controller/application async path。隔离 worktree 未重启主测 API 3001；老梁合入 main 后需要重启 API 3001，并验证：

- `GET http://127.0.0.1:3001/api/v1/health`
- `GET http://127.0.0.1:3001/api/v1/miniapp/disability-certification/current`（带 `x-miniapp-session-user-id`）
- `GET http://127.0.0.1:3001/api/v1/admin/disability-certification-audit-tasks`

### 风险 / 后续生产化债

1. 本轮未执行真实数据库 `migrate deploy`；依赖上一刀残疾证 Prisma migration 已在主仓 DB 按老梁策略应用。
2. dev seed 必须显式设置 `NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION=1`，默认不写示例数据。
3. 真实 session/RBAC/foundation audit-log 仍未接入，继续作为 hardening 任务。
4. 真实 OSS 文件服务仍未接入；后续接入时必须继续保持 DTO 不泄露 object key/signature/secret。
5. 与简历 `disabilityInfo.disabilityAuthStatus` 的联动仍未写入，后续简历集成刀处理。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `feat/api-disability-certification-runtime-prisma-20260703` 且无未提交文件。

## 本轮交接：残疾证认证 Prisma schema 与持久化 seam（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-disability-certification-prisma-schema-20260703`
- 基线：本地 `main=f7e9bcd`，已包含 `2e8d433 feat(api): add miniapp disability certification contract`

公共底座判断：本轮涉及残疾证认证审核状态、材料、状态历史、日志和 Prisma 持久化 seam，复用既有 shared-kernel `AuditType.DisabilityCertificate` 与 `AuditStatus.PlatformPending/Approved/Rejected`，没有新增审核状态机。`not_submitted` 仍仅为小程序 current view 态，不进入 DB schema/migration。未改企业端/平台端/小程序页面，未接真实 OSS/RBAC/session/foundation audit-log，未批量删除文件，未推送。

### Prisma schema / migration

新增 migration：

- `prisma/migrations/20260703010000_disability_certification_schema/migration.sql`

新增表：

| 表 | 用途 |
| --- | --- |
| `disability_certification_applications` | 残疾证认证申请主表；含 `auditTaskId`、`auditType`、`userId`、申请人快照、残疾类别/等级、证件号/脱敏证件号、平台审核三态、提交/审核/更新时间、审核人、风控结果。 |
| `disability_certification_materials` | 残疾证材料展示元数据；含 `fileName/fileUrl/mimeType/fileSize/uploadedAt`，预留 `storageProvider/storageRef` 私有存储引用但 mapper 不返回。 |
| `disability_certification_status_histories` | 残疾证认证状态历史；只写 `platform_pending/approved/rejected` 三态。 |
| `disability_certification_operation_logs` | 领域操作日志；覆盖用户提交、平台审核通过、平台审核驳回。 |

索引：

- `disability_certification_applications(auditType,status,latestUpdatedAt desc)` 支撑平台审核列表。
- `disability_certification_applications(userId,latestUpdatedAt desc)` 支撑小程序 current 最新申请读取。
- `disability_certification_applications(reviewerId,reviewedAt desc)` 支撑审核人/审核时间查询。
- 各 material/history/log 表按 `applicationId + time desc/asc` 查询历史和详情。

### 持久化 seam

新增：

- `apps/api/src/modules/domain/disability-certification/disability-certification.prisma-repository.ts`

包含内容：

- `DisabilityCertificationPrismaRepository`
- `DisabilityCertificationPrismaClient` / transaction 形状
- `DisabilityCertificationRepositoryPort`
- `disabilityCertificationPrismaInclude` / `disabilityCertificationPrismaOrderBy`
- Prisma row-like mapper：`mapPrismaDisabilityCertificationRowToTask`

覆盖能力：

- 平台 read：`list`、`findById`
- 小程序 read：`findLatestByUserId`
- 写 seam：`submit` 使用 `upsert + deleteMany/createMany materials + status history + operation log`，用于提交/驳回后重提。
- 写 seam：`review` 使用 application update + status history + operation log。

Provider 状态：

- 本刀未切 runtime provider，当前 controller/domain 仍走 in-memory/dev repository。
- 下一刀 `API-DISABILITY-CERTIFICATION-RUNTIME-PRISMA-SWITCH-01` 负责在 module/provider 层接入 Prisma repository，保留必要 dev fallback。

材料安全边界：

- schema 可保存私有存储引用 `storageProvider/storageRef`，用于后续真实文件服务。
- mapper/DTO 只输出 `materialId/fileName/fileUrl/mimeType/fileSize/uploadedAt`，contract test 锁住不输出 `storageRef`、object key、signature、secret。

### 关键文件

| 文件 | 内容 |
| --- | --- |
| `prisma/schema.prisma` | 新增四个 `DisabilityCertification*` model。 |
| `prisma/migrations/20260703010000_disability_certification_schema/migration.sql` | 非破坏性新增表/索引/外键。 |
| `apps/api/src/modules/domain/disability-certification/disability-certification.prisma-repository.ts` | 新增 Prisma adapter/mapper/seam。 |
| `apps/api/test/disability-certification-prisma-contract.test.ts` | 覆盖 schema/migration、adapter query/write shape、材料敏感字段不外泄。 |
| `apps/api/package.json` | 将残疾证 Prisma contract 纳入 API test。 |

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `DATABASE_URL=postgresql://nuanyi:nuanyi@localhost:5432/nuanyi pnpm exec prisma validate --schema prisma/schema.prisma` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/disability-certification-prisma-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过，已包含残疾证 Prisma contract。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

### 服务状态

本轮改 Prisma schema/migration 和 API domain seam/test，但未切 runtime provider，隔离 worktree 未重启主测 API 3001。老梁合入 main 后如仅应用 schema/seam，API 3001 仍建议重启以加载新代码，并验证：

- `GET http://127.0.0.1:3001/api/v1/health`
- 现有 `GET /api/v1/miniapp/disability-certification/current`
- 现有 `GET /api/v1/admin/disability-certification-audit-tasks`

### 风险 / 后续生产化债

1. runtime provider 尚未切 Prisma，主测接口仍是 in-memory 行为；下一刀队列 A：`API-DISABILITY-CERTIFICATION-RUNTIME-PRISMA-SWITCH-01`。
2. migration 未在真实 Postgres 上执行 `migrate deploy`；本轮完成 `prisma validate` 和 SQL/source contract，合入前后由老梁按主仓 DB 策略执行迁移。
3. `storageRef` 只允许作为私有存储引用，不进入 DTO/view；后续接 OSS 时需继续由 mapper/source guard 锁住。
4. 真实 session/RBAC/foundation audit-log 仍未接入；后续 hardening 任务继续补。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `feat/api-disability-certification-prisma-schema-20260703` 且无未提交文件。

## 本轮交接：小程序残疾证认证契约与 API 最小纵向流（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-disability-certification-miniapp-contract-20260703`
- 基线：本地 `main=b5ec7e6`，已包含 `41827ae merge: api disability certification audit contract`

公共底座判断：本轮新增小程序求职者侧残疾证认证 current/submit/resubmit DTO、材料边界、状态展示 meta 和 API 纵向流，命中共享状态/DTO/材料/流程，已落在 `packages/shared-kernel` + API `domain/disability-certification` + miniapp BFF。未改企业端/平台端/小程序页面，未改 Prisma schema/migration，未接真实 OSS/RBAC/session/foundation audit-log，未批量删除文件，未推送。

### 公共契约

复用平台审核三态：

- `AuditStatus.PlatformPending`：求职者提交/重新提交后进入待审核。
- `AuditStatus.Approved`：平台审核通过。
- `AuditStatus.Rejected`：平台审核驳回，可重新提交。

新增求职者侧视图态：

- `not_submitted`：仅用于 `MiniappDisabilityCertificationCurrentDto.status` 表示当前用户尚无残疾证认证记录；不作为新的审核状态机状态写入。

新增/扩展 shared-kernel 契约：

- `MiniappDisabilityCertificationStatus`
- `MiniappDisabilityCertificationStatusMetaDto`
- `miniappDisabilityCertificationStatusMetaMap`
- `MiniappDisabilityCertificationCurrentDto`
- `SubmitMiniappDisabilityCertificationMaterialDto`
- `SubmitMiniappDisabilityCertificationRequestDto`
- `MiniappDisabilityCertificationSubmissionResultDto`
- `MiniappDisabilityCertificationErrorCode`

材料安全边界：

- 返回字段沿用 `DisabilityCertificationMaterialDto`：`materialId/fileName/fileUrl/mimeType/fileSize/uploadedAt`。
- API 校验拒绝 `oss://` 等非 HTTP(S)/相对路径材料 URL，拒绝 query key 含 `signature/token/secret/objectKey` 的 URL。
- DTO 和错误响应不返回原始残疾证号、OSS object key、签名、密钥。

### API 路径

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/api/v1/miniapp/disability-certification/current` | 读取当前求职者残疾证认证状态；scope 暂取 `x-miniapp-session-user-id`。 |
| `POST` | `/api/v1/miniapp/disability-certification/submissions` | 提交/重新提交残疾证认证；未提交或已驳回可提交，提交后进入 `platform_pending`。 |

错误契约：

- 缺少小程序用户身份、缺残疾类别、缺证件编号、缺材料、非法材料 URL：结构化 400。
- 当前记录为 `platform_pending` 或 `approved` 时重复提交：结构化 409。
- 驳回态重新提交：复用原 audit task/application，追加状态历史和操作日志，状态回到 `platform_pending`，清空 `rejectReason/reviewerId/reviewedAt`。

### 关键文件

| 文件 | 内容 |
| --- | --- |
| `packages/shared-kernel/src/contracts/index.ts` | 新增小程序残疾证认证 current/submit/resubmit DTO、视图态和 meta。 |
| `packages/shared-kernel/type-tests/admin-contracts.typecheck.ts` | 增加小程序残疾证认证 DTO/meta/error type-test。 |
| `packages/shared-kernel/README.md` | 记录小程序残疾证认证契约和材料安全边界。 |
| `apps/api/src/modules/domain/disability-certification/*` | 扩展 in-memory repository/domain：按 user 读 current，提交/驳回后重提，状态历史和操作日志写入，材料安全校验。 |
| `apps/api/src/modules/apps/miniapp/disability-certification/*` | 新增 miniapp BFF application service/controller/dto。 |
| `apps/api/src/modules/apps/miniapp-bff/miniapp-bff.module.ts` | 接入 `DisabilityCertificationDomainModule` 和小程序残疾证认证 controller/service。 |
| `apps/api/test/disability-certification-miniapp-contract.test.ts` | 覆盖未提交、提交待审核、已通过、驳回后重提、非法材料/缺必填、敏感字段不外泄、controller response。 |
| `apps/api/package.json` | 将小程序残疾证认证 contract 纳入 API test。 |

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/shared-kernel typecheck` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel lint` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel build` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/disability-certification-miniapp-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过，已包含小程序残疾证认证 contract。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

### 服务状态

本轮改了 API runtime、controller、domain、DTO 契约和 shared-kernel。隔离 worktree 未重启主测 API 3001；老梁合入 main 后需要重启 API 3001，并验证：

- `GET http://127.0.0.1:3001/api/v1/health`
- `GET http://127.0.0.1:3001/api/v1/miniapp/disability-certification/current`（带 `x-miniapp-session-user-id`）

### 风险 / 后续生产化债

1. 本刀未落 Prisma schema/migration/adapter/UOW；当前小程序提交/重提仍走 in-memory/dev repository，后续需补 `API-DISABILITY-CERTIFICATION-PRISMA-01`。
2. 未接真实小程序 session/RBAC；当前沿用临时 `x-miniapp-session-user-id`。
3. 未接真实 OSS/文件服务；当前仅接受和返回安全 URL/元数据，后续接文件服务时必须继续避免 object key、签名、密钥外泄。
4. 未接 foundation audit-log；本刀仍是领域内状态历史和操作日志，后续需接统一审计日志。
5. 与简历 `disabilityInfo.disabilityAuthStatus` 的联动暂未写入；后续 Prisma/简历集成刀需同步认证通过状态。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `feat/api-disability-certification-miniapp-contract-20260703` 且无未提交文件。

## 本轮交接：残疾证审核公共契约与 API 最小纵向流（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-disability-certification-audit-contract-20260703`
- 基线：本地 `main=f92addb`

公共底座判断：本轮新增跨端审核状态使用、DTO、材料、状态历史、日志和平台权限消费，必须走 `packages/shared-kernel` 与 API domain/apps。实际落点为 shared-kernel 契约 + API `domain/disability-certification` + admin BFF；未改企业端/平台端/小程序页面，未改 Prisma schema/migration，未接真实 RBAC/session/audit-log，未接对象存储真实密钥，未批量删除文件，未推送。

### 公共契约

复用既有公共底座：

- 审核类型：`AuditType.DisabilityCertificate`
- 审核状态：`AuditStatus.PlatformPending`、`AuditStatus.Approved`、`AuditStatus.Rejected`
- 权限占位：`PlatformPermissionCode.AuditRead`、`PlatformPermissionCode.AuditReview`

新增/扩展 shared-kernel DTO：

- `DisabilityCertificationAuditListItemDto`
- `DisabilityCertificationAuditDetailDto`
- `DisabilityCertificationMaterialDto`
- `DisabilityCertificationAuditStatusHistoryDto`
- `DisabilityCertificationAuditLogEntryDto`
- `DisabilityCertificationAuditQueryDto`
- `ReviewDisabilityCertificationAuditRequestDto`
- `DisabilityCertificationAuditActionResultDto`
- `DisabilityCertificationAuditLogsDto`

材料边界：只返回 `materialId/fileName/fileUrl/mimeType/fileSize/uploadedAt`，不返回 OSS object key、真实密钥或临时签名细节。

### API 路径

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/api/v1/admin/disability-certification-audit-tasks` | 残疾证审核列表；支持 `keyword/status/submittedFrom/submittedTo/page/pageSize`。 |
| `GET` | `/api/v1/admin/disability-certification-audit-tasks/:auditTaskId` | 残疾证审核详情，含材料与状态历史。 |
| `POST` | `/api/v1/admin/disability-certification-audit-tasks/:auditTaskId/reviews` | 审核通过/驳回；body 为 `{ result:'approved'|'rejected', rejectReason?: string }`。 |
| `GET` | `/api/v1/admin/disability-certification-audit-tasks/:auditTaskId/logs` | 审核日志读取，分页。 |
| `GET` | `/api/v1/admin/disability-certification-audit-tasks/:auditTaskId/status-history` | 状态历史读取。 |

错误契约：

- 非法 `status`、非法 `result`、驳回缺原因或原因超过 100 字：结构化 400。
- `auditTaskId` 不存在：结构化 404。
- 非 `platform_pending` 状态重复通过/驳回：结构化 409。
- 临时 admin scope 仍取 `x-admin-session-account-id`；`reviewerId` 如传入必须与 header account 一致。

### 关键文件

| 文件 | 内容 |
| --- | --- |
| `packages/shared-kernel/src/contracts/index.ts` | 新增残疾证审核 DTO、query、review action result、日志/状态历史契约。 |
| `packages/shared-kernel/type-tests/admin-contracts.typecheck.ts` | 增加残疾证审核 DTO shape、三态、审核权限码 type-test。 |
| `apps/api/src/modules/domain/disability-certification/*` | 新增 in-memory repository、domain service、错误码和 Nest module；集中处理查询、详情、通过/驳回、日志/状态历史。 |
| `apps/api/src/modules/apps/admin/disability-certifications/*` | 新增 admin BFF application service/controller/dto，提供 read/action endpoint。 |
| `apps/api/src/modules/apps/disability-certification-error.mapper.ts` | domain error 到 Nest 400/404/409 映射。 |
| `apps/api/test/disability-certification-audit-contract.test.ts` | 覆盖列表/详情/通过/驳回/重复审核冲突/非法 query/缺驳回原因/日志历史/材料 DTO shape/controller 响应。 |
| `packages/shared-kernel/README.md`、`docs/prd/2026-06-26-业务对象字段字典.md`、`docs/prd/2026-06-26-三端页面字段清单.md` | 同步残疾证审核契约、API 路径和材料边界。 |

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/shared-kernel typecheck` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel lint` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel build` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/disability-certification-audit-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过，已包含残疾证审核 contract。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

### 服务状态

本轮改了 API runtime、controller、domain、DTO 契约和 shared-kernel。隔离 worktree 未重启主测 API 3001；老梁合入 main 后需要重启 API 3001，并验证 `GET http://127.0.0.1:3001/api/v1/health` + 至少一个残疾证审核目标 endpoint。

### 风险 / 后续生产化债

1. 本刀未落 Prisma schema/migration/adapter；当前残疾证审核数据为 in-memory/dev repository，后续需补 `API-DISABILITY-CERTIFICATION-PRISMA-01`。
2. 未接真实 RBAC/session；当前沿用临时 `x-admin-session-account-id` 和 reviewer scope guard，后续接平台权限码 `platform:audit:read/review`。
3. 未接 foundation audit-log；本刀仅有领域内状态历史和操作日志 DTO，后续需接统一审计日志。
4. 材料 URL 为占位元数据，不包含真实对象存储密钥；后续接文件服务时必须保持只返回可展示/可访问的安全 URL。
5. 暂未把小程序残疾证提交真实入口接入本 domain；本刀只完成平台审核 read/action 最小纵向流。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `feat/api-disability-certification-audit-contract-20260703` 且无未提交文件。

## 本轮交接：简历 MVP API 冻结闸口（2026-07-03）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`chore/api-resume-mvp-freeze-gate-20260703`
- 基线：`origin/main=98bbcbc`

本轮只做简历/投递/面试/平台线索池 MVP 主线冻结巡检、source/contract guard 和 API handoff。未改运行时代码，未改 shared-kernel 状态/DTO/权限/日志，未改 Prisma schema/migration，未改企业端/平台端/小程序页面，未接平台线索写事务，未批量删除文件，未推送。

### 冻结结果

已复核并冻结的主线范围：

1. 小程序当前简历读写契约：`MiniappResumeApplicationService` 与 `resume-lead-miniapp-application-contract.test.ts` 已覆盖当前简历读取、保存、完成度、敏感字段不外泄。
2. 小程序投递 precheck/create：已覆盖岗位不存在、岗位未发布、简历未完整、重复投递、成功投递生成 `leadStatus=pending_assignment`。
3. 企业收到简历读/动作接口：已覆盖企业 scope、列表/详情、`availableActions`、`mark_suitable`、`mark_not_suitable`、`invite_interview`，并锁住 `continue_processing` 仅作 legacy 迁移来源、不作为新写入目标。
4. 面试读/动作接口：已覆盖企业端列表/详情与 cancel/mark-pending-interview/complete/pass/not-pass/reinvite，小程序列表/详情与 accept/reject；面试状态机固定九态，无 `no_show`/爽约。
5. 平台线索池 read/action 契约：已覆盖列表/详情、SLA 展示字段、assign/reassign/follow/multiple follow/complete；主状态固定为 `pending_assignment/pending_follow/following/completed`，完单原因独立存储。
6. 简历学历/工作年限字段字典：shared-kernel 源头仍为 `resumeEducationOptions` / `resumeWorkYearsOptions`，不包含“/不限”；“全部”只能作为 UI 空 query/清空选择，不进入业务枚举。

### 新增守卫

| 文件 | 内容 |
| --- | --- |
| `apps/api/test/resume-mvp-freeze-boundary-guard.test.ts` | 新增冻结边界 guard：锁住简历学历/年限精确枚举、面试九态且无 `no_show`/爽约、简历匹配当前六态 meta、线索池四个 MVP 主状态 meta、旧线索状态必须保持 `Legacy` 标注；同时断言企业投递/面试 query 不暴露平台线索池状态，平台线索池 query 才允许组合 `ApplicationStatus | DeliveryLeadStatus`。 |
| `apps/api/package.json` | 将冻结 guard 纳入 `pnpm --filter @nuanyi/api test`，防止后续回流。 |

### 非阻断生产化债务

1. Prisma 写事务仍未覆盖所有平台线索 assign/follow/complete 写路径；MVP 可用 in-memory/dev fallback 和既有读 adapter，生产化需继续推进 UOW。
2. session/RBAC 仍以临时 header/scope 为主，未接真实 session store、企业/平台/小程序权限模型。
3. foundation audit-log、完整状态历史深化、平台代录留痕仍是生产化任务，不阻塞简历 MVP API 冻结。
4. Prisma read path 的全量 count、分页与大数据量性能仍需生产化优化；当前 contract 已锁 scope guard 和 mapper 边界。
5. `ApplicationStatus.ContinueProcessing` 与旧线索状态仍保留 legacy/deprecated 兼容，冻结守卫要求其不能重新成为当前写入目标或跨端用户态。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/shared-kernel typecheck` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel lint` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel build` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-mvp-freeze-boundary-guard.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过，已包含新增冻结 guard。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

### 服务状态

本轮只改测试和 handoff，不改 API runtime、DTO、controller、domain、mapper、环境变量或 Prisma schema/migration。无需重启主测 API 3001；老梁合入 main 后如只验收冻结 guard，可不重启服务。

### 风险 / 未完成事项

1. 本轮没有发现阻断简历 MVP 交付的 P0 API 缺口；下一业务主线可切到残疾人认证真实接入。
2. 冻结 guard 允许 legacy/deprecated 状态继续存在于兼容层；如后续要彻底删除 legacy 枚举，需要单独 deprecation/migration 任务。
3. 本轮是 API 层冻结闸口，不替代企业端、平台端、小程序端自己的页面验收与 handoff。

### Git 状态

完成 commit 后，`git status --short --branch` 应为 `chore/api-resume-mvp-freeze-gate-20260703...origin/main [ahead 1]` 且无未提交文件。

## 本轮交接：职位薪资月数契约 + Prisma contract 拆分（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-job-salary-months-contract-20260702`
- 基线：`origin/main=5f0a819`

本轮命中共享 DTO、Prisma 和职位流程，已按公共底座检查走 `packages/shared-kernel` → API domain/apps → Prisma schema/migration → 文档/交接。未改企业端/平台端/小程序页面，未改业务状态机、权限、日志或平台线索写事务，未批量删除文件，未推送。

### P1：API-JOB-SALARY-MONTHS-CONTRACT-01

提交：`8ae7126 feat(api): add job salary months contract`

CR 退回修复：`fix(api): reject negotiable salary legacy fields`

- 问题：企业 app service 在显式 `salaryMode='negotiable'` 分支静默清空旧 `salaryMin/salaryMax`，导致 domain 无法识别非法 payload。
- 修复：显式 negotiable 分支保留 `salaryMin/salaryMax/salaryMonths` 原值传入 domain，由 domain 统一返回结构化 400；仅 `salaryMode` 未显式传入的 legacy `salaryNegotiable === true` / `salaryText === '面议'` 路径继续兼容为面议。
- 测试：`apps/api/test/job-posting-flow.test.ts` 增加 enterprise app service 边界断言，覆盖 `salaryMode='negotiable' + salaryMin/salaryMax` 和 `salaryMonths` 非空均返回 400。

新薪资契约：

- 非面议职位优先使用 `salaryRange: { min, max, months }`，`min/max` 单位仍为人民币元整数，`months` 允许 12-24。
- 旧 `salaryMin` / `salaryMax` 保留读兼容；旧写入缺 `salaryRange.months` 时 API 归一为默认 12 薪。
- `salaryMode='negotiable'` 时 `salaryRange` / `salaryMin` / `salaryMax` / `salaryMonths` 不允许携带有效值，异常 payload 返回结构化 400，不返回 500。
- `JobPostingDto` / `JobPostingAuditTaskDto` / 小程序职位 DTO 均可返回 `salaryRange`、`salaryMin`、`salaryMax`、`salaryMonths`，平台审核可稳定展示月数。

Prisma / migration：

- `prisma/schema.prisma`：`Job` 新增 `salaryMonths Int?`。
- `prisma/migrations/20260702010000_job_salary_months/migration.sql`：非破坏性 `ALTER TABLE "jobs" ADD COLUMN "salaryMonths" INTEGER;`。
- `apps/api/src/modules/domain/jobs/job-posting.prisma-mapper.ts`：range 写入 `salaryMonths`，negotiable 写 `null`；旧行 `salaryMonths=null` 时读出默认 12 并组装 `salaryRange`。

关键文件：

| 文件 | 内容 |
| --- | --- |
| `packages/shared-kernel/src/contracts/index.ts` | 新增 `JobSalaryRangeDto` 和 `JOB_SALARY_MONTHS_MIN/MAX/DEFAULT`，扩展职位提交/返回/审核 DTO。 |
| `apps/api/src/modules/domain/jobs/job-posting.domain-service.ts` | 统一薪资归一和校验：range 校验 min/max/months，negotiable 禁止携带范围。 |
| `apps/api/src/modules/apps/enterprise/jobs/*` | 企业写入 adapter 接收 `salaryRange`，保留旧字段兼容，并把异常 payload 交由 domain 映射成 400。 |
| `apps/api/src/modules/apps/miniapp/jobs/*` | 小程序职位列表/详情透出 `salaryRange` / `salaryMonths`。 |
| `apps/api/src/modules/domain/jobs/job-posting.repository.ts` | in-memory audit task projection 透出薪资月数，平台审核读模型不丢字段。 |
| `apps/api/test/job-posting-flow.test.ts` | 覆盖 range months、默认 12、12/24 边界、非法 months、面议携带范围 400、旧数据读兼容、Prisma mapper。 |
| `apps/api/test/resume-lead-prisma-contract.test.ts` | 补 `jobs.salaryMonths` schema/migration history guard。 |
| `docs/prd/2026-06-26-业务对象字段字典.md`、`docs/prd/2026-06-26-三端页面字段清单.md`、`docs/tech/2026-06-25-暖益MVP技术方案.md`、`packages/shared-kernel/README.md` | 同步薪资月数字段口径。 |

### P2：API-RESUME-LEAD-PRISMA-CONTRACT-SPLIT-03

提交：`5e585d1 refactor(api): split resume lead prisma contract runners`

| 文件 | 内容 |
| --- | --- |
| `apps/api/test/resume-lead-prisma-contract.test.ts` | 保留旧聚合入口，顺序调用 read/write/schema runner。 |
| `apps/api/test/resume-lead-prisma-read-contract.test.ts` | 拆出 read wiring、mapper/persistence、read adapter contract。 |
| `apps/api/test/resume-lead-prisma-write-contract.test.ts` | 拆出 application create/status/invite interview 写事务和 fallback wiring contract。 |
| `apps/api/test/resume-lead-prisma-schema-contract.test.ts` | 拆出 schema 与 migration history contract，包含本轮 `salaryMonths` guard。 |

拆分后行数：聚合 15 行、read 807 行、write 289 行、schema 175 行。P2 只改测试文件，不改 runtime/schema/shared-kernel。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/shared-kernel typecheck` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel lint` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel build` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/job-posting-flow.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-read-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-write-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-schema-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-contract.test.ts` | 通过。 |
| `DATABASE_URL=postgresql://nuanyi:nuanyi@localhost:5432/nuanyi pnpm exec prisma validate --schema prisma/schema.prisma` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

### 服务状态

本轮改了 API runtime、shared-kernel 契约和 Prisma schema/migration。隔离 worktree 未重启主测 API 3001；老梁合入 main 后需要重启 API 3001，并验证 `GET http://127.0.0.1:3001/api/v1/health` + 至少一个企业职位保存/小程序职位读取目标接口。

### 风险 / 未完成事项

1. migration 为新增 nullable 列，非破坏性；真实数据库如已有历史 range 职位，读模型会按默认 12 薪兼容，未做批量 backfill。
2. 旧写入 `salaryMin/salaryMax` 暂继续兼容并默认 12，后续企业端 adapter 应统一提交 `salaryRange.months`。
3. `resume-lead-prisma-read-contract.test.ts` 仍较长，但已从旧聚合拆出 read/write/schema 三类 runner，失败定位更清晰；进一步 read 内二级拆分可另起健康闸口任务。

### Git 状态

完成 handoff 提交后，本轮分支应包含三个提交，`git status --short --branch` 应为 `feat/api-job-salary-months-contract-20260702...origin/main [ahead 3]` 且无未提交文件。

## 本轮交接：API 健康闸口结构守卫与可读性收口（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`refactor/api-health-gate-structure-20260702`
- 基线：从远端 `origin/main` 开分支；开工时确认 `origin/main=654d48b`，收尾前 rebase 到最新 `origin/main=cddfa6b`

本轮只做 API 测试/source guard 与 resume lead service 内部可读性重构：未改企业端/平台端/小程序，未新增业务功能，未改业务状态机、共享 DTO、权限、日志或流程口径，未改 Prisma schema/migration，未批量删除文件，未推送。

公共底座判断：本轮没有新增/修改共享状态、跨端 DTO、权限、流程或日志语义；仅增强已有 source guard 和重命名内部构造逻辑，因此不触碰 shared-kernel。

### 任务 1：API-DOMAIN-FACADE-STRUCTURE-GUARD-02

提交：`e979ff5 test(api): strengthen domain boundary source guards`

| 文件 | 内容 |
| --- | --- |
| `apps/api/test/support/source-test-support.ts` | 新增通用 source-test helper，集中 workspace 文件/目录解析、递归列 TS 文件、行数统计，减少 diagnostics/structure guard 重复 setup。 |
| `apps/api/test/foundation-diagnostics-contract.test.ts` | 改为复用 source-test helper；继续锁住 `foundation/diagnostics` 与 `foundation/health` 不 import domain，root/app composition 承载 domain diagnostic 聚合。 |
| `apps/api/test/resume-lead-domain-structure-guard.test.ts` | 改为复用 source-test helper，并新增 `foundation` 全目录边界检查，防止 foundation 反向依赖 domain。 |

### 任务 2：API-RESUME-LEAD-SERVICE-READABILITY-01

提交：`2a7868c refactor(api): name interview invite record builder`

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/applications/resume-lead.application-domain-service.ts` | 将企业邀约面试时构造 `pending_confirmation` interview record 的内联对象提取为 `buildPendingConfirmationInterview`，保留原字段、ID、状态历史和 remark 语义。 |

当前行数：

- `apps/api/src/modules/domain/applications/resume-lead.domain-service.ts`：555 行。
- `apps/api/src/modules/domain/applications/resume-lead.application-domain-service.ts`：547 行。
- `apps/api/test/support/source-test-support.ts`：40 行。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-domain-structure-guard.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-enterprise-application-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

本轮未触碰 shared-kernel，未跑 shared-kernel typecheck/lint/build；未触碰 Prisma schema/migration，未跑 `prisma validate`。

### 服务状态

本轮包含一个 API domain runtime 内部 helper 提取，但不改变接口、状态机、DTO 或持久化语义。隔离 worktree 未重启主测 API 3001；老梁合入 main 后建议按常规重启 API 3001 并检查 `GET http://127.0.0.1:3001/api/v1/health`，再跑一次 resume lead contract 或命中企业邀约面试路径做烟测。

### 风险 / 未完成事项

1. `buildPendingConfirmationInterview` 只在 application domain service 内部复用，未跨文件抽共享 builder，避免扩大改动面；后续若 interview reinvite 也要统一 builder，可另起小刀。
2. source guard 是宽松结构守卫，不替代行为 contract；行为仍由 resume lead contract、enterprise application contract 和 Prisma contract 覆盖。
3. `resume-lead-prisma-contract.test.ts` 仍是测试侧最大文件，后续可继续做 Prisma read/write/schema 二级拆分。

### Git 状态

本轮完成后分支应包含：

1. `e979ff5 test(api): strengthen domain boundary source guards`
2. `2a7868c refactor(api): name interview invite record builder`
3. 本 handoff 提交

完成 commit 后，`git status --short --branch` 应为 `refactor/api-health-gate-structure-20260702...origin/main [ahead 3]` 且无未提交文件。

## 本轮交接：API 健康闸口测试/guard 收口任务包（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`refactor/api-health-gate-test-support-20260702`
- 基线：本地 `main` 的 `82b3181 docs(mp): record health gate cleanup verification`

本轮只做测试组织和 source/contract guard：未改生产代码，未改业务状态机口径，未新增状态/权限/DTO，未接平台线索写事务，未改前端，未改 Prisma schema/migration，未让 foundation import domain，未推送。

### 任务 1：API-RESUME-LEAD-TEST-SUPPORT-SPLIT-01

提交：`5c25e76 refactor(api): extract resume lead test support`

| 文件 | 内容 |
| --- | --- |
| `apps/api/test/support/resume-lead-test-support.ts` | 新增 resume lead contract test support，集中 `createDomain`、workspace file/directory reader、Prisma model 断言、`PrismaReadyReadBoundaryRepository`、`RecordingReadRepository`、`RecordingWriteRepository`。 |
| `apps/api/test/resume-lead-*-contract.test.ts` | 五个拆分后的 resume lead contract 文件改为 import 共享 support，保留各自单文件 runner 与原断言语义。 |

验收覆盖：

- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-miniapp-application-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-enterprise-application-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-interview-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-admin-leads-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-contract.test.ts`
- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts`

### 任务 2：API-FOUNDATION-DIAGNOSTICS-REGISTRY-HARDEN-01

提交：`9152197 test(api): harden diagnostics registry contracts`

| 文件 | 内容 |
| --- | --- |
| `apps/api/test/foundation-diagnostics-contract.test.ts` | 新增 `assertDiagnosticItemShape`，明确锁住 `key/status/details` shape；加强 registry 多 provider 收集、root composition 聚合 `resumeLead.persistence`、health collect 失败旧字段兼容与 degraded item 断言。 |

边界仍保持：`foundation/diagnostics` 与 `foundation/health` 不 import domain，domain diagnostic 聚合只在 root/app composition 层。

### 任务 3：API-RESUME-DOMAIN-FACADE-GUARD-01

提交：`f3dbe3d test(api): guard resume lead facade structure`

| 文件 | 内容 |
| --- | --- |
| `apps/api/test/resume-lead-domain-structure-guard.test.ts` | 新增 source guard：断言 `resume-lead.domain-service.ts` 行数小于 700，application/interview split service 文件存在，关键 application/interview public methods 仍委托新 service，关键 implementation 不回流 facade。 |
| `apps/api/package.json` | 将 `resume-lead-domain-structure-guard.test.ts` 纳入 `pnpm --filter @nuanyi/api test`。 |

当前行数：

- `apps/api/src/modules/domain/applications/resume-lead.domain-service.ts`：555 行。
- `apps/api/test/support/resume-lead-test-support.ts`：170 行。
- `apps/api/test/resume-lead-domain-structure-guard.test.ts`：79 行。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-domain-structure-guard.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-miniapp-application-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-enterprise-application-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-interview-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-admin-leads-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-prisma-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过，已包含新增 facade guard。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

本轮未触碰 shared-kernel，未跑 shared-kernel typecheck/lint/build；未触碰 Prisma schema/migration，未跑 `prisma validate`。

### 服务状态

本轮为纯测试文件、test support 和 package test 脚本变更，不影响 API runtime。主测 API 3001 无需因本轮重启；若老梁集成后想复核，可沿用已启动服务检查 `GET http://127.0.0.1:3001/api/v1/health`。

### 风险 / 未完成事项

1. facade guard 是 source-level 宽松检查，避免 1000+ 行回流和 application/interview implementation 回流；它不替代行为 contract，行为仍由 resume lead contract runner 覆盖。
2. `resume-lead-prisma-contract.test.ts` 仍较大，后续可再做 Prisma read/write/schema 二级拆分；本轮只抽共享 support，避免混入更多重排。
3. API `lint` 当前只扫 `src/**/*.{ts,tsx}`，测试文件主要由 `tsx` runner 和 `typecheck` 覆盖；如后续要 lint test，可另起配置任务。

### Git 状态

本轮完成后分支应包含三个小步提交：

1. `5c25e76 refactor(api): extract resume lead test support`
2. `9152197 test(api): harden diagnostics registry contracts`
3. `f3dbe3d test(api): guard resume lead facade structure`

完成 handoff 提交后，`git status --short --branch` 应为 `refactor/api-health-gate-test-support-20260702` clean。

## 本轮交接：API 健康闸口代码优化任务包（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-health-compat-diagnostics-20260702`
- 基线：接续 `218cb08 feat(api): expose diagnostics in health`

本轮只做低风险结构优化与测试组织拆分：未改业务状态机口径，未新增 `continue_processing` 当前态，未新增 `no_show/爽约`，投递线索池主状态仍只允许 `pending_assignment/pending_follow/following/completed`。未改 shared-kernel、Prisma schema/migration、根依赖/lockfile、企业端、平台端、小程序页面，未接新业务写事务，未推送。

### 任务 1：API-RESUME-DOMAIN-SERVICE-SPLIT-APPLICATION-01

提交：`52dd232 refactor(api): split application resume lead service`

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/applications/resume-lead.application-domain-service.ts` | 新增投递/企业简历匹配动作 domain service，承载 miniapp precheck/create、企业 application list/read、mark suitable/not suitable/invite interview 编排。 |
| `apps/api/src/modules/domain/applications/resume-lead.domain-service.ts` | 保持 controller 依赖的公开方法兼容，将 application 相关方法委托给新 service，减少 facade 职责。 |
| `apps/api/test/resume-lead-contract.test.ts` | 沿用既有 contract 覆盖，证明 public API 行为未变。 |

行数变化：`resume-lead.domain-service.ts` 从约 1161 行降至 792 行；新增 `resume-lead.application-domain-service.ts` 529 行。

### 任务 2：API-RESUME-DOMAIN-SERVICE-SPLIT-INTERVIEW-01

提交：`ddc6898 refactor(api): split interview resume lead service`

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/applications/resume-lead.interview-domain-service.ts` | 新增面试读写/状态流转/reinvite domain service，集中面试九态和再次邀约编排。 |
| `apps/api/src/modules/domain/applications/resume-lead.domain-service.ts` | 继续保持 facade public methods 兼容，将 interview 相关方法委托给新 service。 |
| `apps/api/test/resume-lead-contract.test.ts` | 沿用既有面试状态机与 HTTP action/read contract 覆盖，锁住无爽约、终态/半终态可再次邀约回 `pending_confirmation`。 |

行数变化：`resume-lead.domain-service.ts` 从 792 行降至 555 行；新增 `resume-lead.interview-domain-service.ts` 386 行。

### 任务 3：API-RESUME-LEAD-CONTRACT-TEST-SPLIT-01

提交：本提交 `refactor(api): split resume lead contract tests`

本轮只拆测试组织，不改业务行为。原聚合文件保留为兼容入口，继续供现有 `pnpm --filter @nuanyi/api test` 和派工命令执行。

| 文件 | 内容 |
| --- | --- |
| `apps/api/test/resume-lead-contract.test.ts` | 从 2088+ 行大文件变为 17 行聚合 runner，依次执行各领域 contract。 |
| `apps/api/test/resume-lead-miniapp-application-contract.test.ts` | 小程序简历与投递创建 contract。 |
| `apps/api/test/resume-lead-enterprise-application-contract.test.ts` | 企业收到的简历列表/详情和企业 application action contract。 |
| `apps/api/test/resume-lead-interview-contract.test.ts` | 面试状态机、动作 HTTP、读接口、persistence boundary contract。 |
| `apps/api/test/resume-lead-prisma-contract.test.ts` | Prisma mapper/read adapter/read wiring/write UOW/write wiring/schema/migration/persistence mode contract。 |
| `apps/api/test/resume-lead-admin-leads-contract.test.ts` | 平台投递线索池列表/详情与线索四态动作 contract。 |

拆分后行数：

- `resume-lead-contract.test.ts`：17 行。
- `resume-lead-miniapp-application-contract.test.ts`：368 行。
- `resume-lead-enterprise-application-contract.test.ts`：350 行。
- `resume-lead-interview-contract.test.ts`：576 行。
- `resume-lead-prisma-contract.test.ts`：1379 行。
- `resume-lead-admin-leads-contract.test.ts`：323 行。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 通过，输出 `resume lead api contract regression passed`。 |
| `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts` | 通过，输出 `foundation diagnostics contract passed`。 |
| `pnpm --filter @nuanyi/api test` | 通过，覆盖 company onboarding、job posting、foundation diagnostics、resume lead 聚合 contract。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过，`tsc --noEmit` exit 0。 |
| `pnpm --filter @nuanyi/api lint` | 通过，`eslint "src/**/*.{ts,tsx}"` exit 0。 |
| `pnpm --filter @nuanyi/api build` | 通过，`tsc -p tsconfig.build.json` exit 0。 |
| `git diff --check` | 通过。 |

本轮未触碰 shared-kernel，未跑 shared-kernel typecheck/lint/build；未触碰 Prisma schema/migration，未跑 `prisma validate`。

### 服务状态

任务 1/2 改了 API domain runtime 文件；任务 3 为纯测试组织拆分。集成到主测后建议重启 API 3001，并验证：

1. `GET http://127.0.0.1:3001/api/v1/health` 返回 HTTP 200，旧字段和 diagnostics additive 字段保持。
2. 至少执行一次 resume lead 聚合 contract 或命中一个企业 application / interview read/action endpoint，确认 facade 委托路径正常。

本轮在隔离 worktree 内未重启主测 3001。

### 风险 / 未完成事项

1. `ResumeLeadDomainService` 已从约 1161 行降至 555 行，但仍保留 repository seed、平台线索动作、部分共享 helper 与 facade 委托；后续可继续按 `resume-domain-structure-prep.md` 拆 `LeadCommandService/LeadReadService` 和 shared helper。
2. 测试拆分为领域文件后，部分测试 helper/import 仍由原大文件机械复制，后续可做 `API-RESUME-LEAD-TEST-SUPPORT-CLEANUP-01` 抽公共 test support，避免 helper 多处复制；本刀不再混入额外重构。
3. Prisma contract 分组仍有 1300+ 行，原因是 mapper/read/write/schema/migration/persistence mode 均集中在 Prisma 主题下；后续可再按 read/write/schema 二级拆分。

### Git 状态

本轮完成后应包含三个小步提交：

1. `52dd232 refactor(api): split application resume lead service`
2. `ddc6898 refactor(api): split interview resume lead service`
3. 本提交 `refactor(api): split resume lead contract tests`

完成第三刀 commit 后，`git status --short --branch` 应为 `feat/api-health-compat-diagnostics-20260702` clean。

## 本轮交接：API-HEALTH-RESPONSE-COMPAT-DIAGNOSTICS-01（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-health-compat-diagnostics-20260702`
- 基线：本地 `main` 的 `4636b96 feat(api): wire diagnostic registry providers`

本轮只做 `/api/v1/health` 兼容可观测输出：保留旧字段 `ok/service/sampleStatus`，新增 additive `diagnostics` 字段；未让 `foundation/health` import domain，未改变 resume lead persistence mode 行为，未改 Prisma schema/migration，未改 shared-kernel，未改企业端/平台端/小程序，未接平台线索 assign/follow/complete 写事务，未新增业务状态/权限/DTO，未推送。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/foundation/health/health.controller.ts` | `HealthController` 注入 foundation `DIAGNOSTIC_REGISTRY`，`getHealth()` 改为 async，并在旧字段外 additive 返回 `diagnostics: DiagnosticItem[]`；registry collect 失败时返回 `foundation.diagnostics` degraded item，避免 health 500。 |
| `apps/api/src/modules/foundation/health/health.module.ts` | 保留 foundation health module 的自洽导入，增加 `DiagnosticsModule`。当前主 `AppModule` 由 root composition 直接挂载 `HealthController`，以使用 root 聚合后的 registry。 |
| `apps/api/src/app.module.ts` | 将 `HealthController` 挂到 root module controllers，确保 `/api/v1/health` 使用 root `ROOT_DIAGNOSTIC_REGISTRY`，可以收集 `resumeLead.persistence`。不再在 root imports 中导入 `HealthModule`，避免拿到 foundation diagnostics 的空默认 registry。 |
| `apps/api/test/foundation-diagnostics-contract.test.ts` | 扩展 health contract/source test：旧字段兼容、diagnostics 包含 `resumeLead.persistence`、collect 失败不 500、`foundation/health` 不 import domain、root composition 挂载 health controller。 |
| `docs/tasks/api/task-handoff.md` | 记录本轮 health additive 输出、验证、风险和服务状态。 |

### Health Response Shape

旧字段保持：

- `ok: true`
- `service: "nuanyi-api"`
- `sampleStatus: "submitted"`

新增字段：

- `diagnostics: DiagnosticItem[]`

`DiagnosticItem` 使用既有 foundation 契约：

- `key`
- `status: "ok" | "degraded" | "failed"`
- `details?`

示例：

```json
{"ok":true,"service":"nuanyi-api","sampleStatus":"submitted","diagnostics":[{"key":"resumeLead.persistence","status":"degraded","details":{"mode":"auto","databaseUrlConfigured":false,"readProvider":"memory","writeProvider":"memory"}}]}
```

如果 registry collect 抛错，health 仍返回 200 风格 body，并将 `diagnostics` 降级为：

```json
[{"key":"foundation.diagnostics","status":"degraded","details":{"reason":"diagnostics collect failed"}}]
```

### 依赖方向

`HealthController` 只 import foundation diagnostics token/contract；`foundation/health/*` 不 import `modules/domain`。`resumeLead.persistence` 的 domain 适配仍在 `apps/api/src/app.diagnostics.ts` root/app composition 层。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

附加本地 controller 级输出检查：

```bash
pnpm --filter @nuanyi/api exec tsx -e "import { HealthController } from './src/modules/foundation/health/health.controller'; void (async () => { const body = await new HealthController({ collect: async () => [{ key: 'resumeLead.persistence', status: 'degraded', details: { mode: 'auto', databaseUrlConfigured: false, readProvider: 'memory', writeProvider: 'memory' } }] }).getHealth(); console.log(JSON.stringify(body)); })();"
```

输出：

```json
{"ok":true,"service":"nuanyi-api","sampleStatus":"submitted","diagnostics":[{"key":"resumeLead.persistence","status":"degraded","details":{"mode":"auto","databaseUrlConfigured":false,"readProvider":"memory","writeProvider":"memory"}}]}
```

本轮未触碰 shared-kernel，未跑 shared-kernel typecheck/lint/build；未触碰 Prisma schema/migration，未跑 `prisma validate`。

### 服务状态

本轮改了 API health controller 与 root module route/controller 接线：集成到主测后需要重启 API 3001。

建议重启后验证：

1. `GET http://127.0.0.1:3001/api/v1/health` 返回 HTTP 200。
2. body 保留 `ok/service/sampleStatus`。
3. body 新增 `diagnostics`，且包含 `key="resumeLead.persistence"` 的 item。

### 风险 / 未完成事项

1. `diagnostics` 当前只暴露 registry 收集结果，不改变 `ok` 字段；即使 persistence fallback 为 `degraded`，health 的 `ok` 仍保持旧兼容语义。
2. collect 失败时本轮选择 degraded item 而不是让 health 500；这保证健康端点兼容可用，但真实 diagnostic 异常需要后续日志/监控补充。
3. `HealthModule` 仍保留为 foundation 自洽模块，但主 `AppModule` 直接挂载 `HealthController` 以使用 root registry；后续若统一 module composition，可再做 `API-HEALTH-MODULE-COMPOSITION-CLEANUP-01`。

### 下一刀建议

1. `API-HEALTH-DIAGNOSTICS-HTTP-SMOKE-01`：在可控端口启动隔离 API，补 HTTP 层 smoke 或 e2e helper，验证实际 `/api/v1/health` body。
2. `API-DIAGNOSTIC-CONTRIBUTOR-COMPOSITION-01`：当第二个业务 diagnostic 接入时，抽 root composition helper，减少 AppModule providers 增长。
3. `API-LEAD-PRISMA-WRITE-ACTIONS-01`：继续平台线索写事务主线，和 health diagnostics 输出分开推进。

### Git 状态

提交前 `git status --short --branch` 应仅包含本轮允许文件：`app.module.ts`、foundation health controller/module、foundation diagnostics contract test 和本文档；完成 commit 后需保持 `feat/api-health-compat-diagnostics-20260702` worktree clean。

## 本轮交接：API-FOUNDATION-DIAGNOSTIC-REGISTRY-WIRING-01（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-foundation-diagnostic-registry-wiring-20260702`
- 基线：本地 `main` 的 `4939dde feat(api): add foundation diagnostic registry`

本轮只做 diagnostics registry wiring：通过 root/app composition 层把 resume lead persistence diagnostic 适配为 foundation `DiagnosticProvider` 并注册进 `DIAGNOSTIC_REGISTRY`；未让 `foundation/health` import domain，未改变 `/api/v1/health` 响应 shape，未改 resume lead persistence mode 行为，未改 Prisma schema/migration，未改 shared-kernel，未改企业端/平台端/小程序，未接平台线索写事务，未新增业务状态/权限/DTO，未推送。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/app.diagnostics.ts` | 新增 root/app composition 层 diagnostic 适配：`createResumeLeadPersistenceDiagnosticProvider`、`createRootDiagnosticProviders`、`ROOT_DIAGNOSTIC_PROVIDERS`、`ROOT_DIAGNOSTIC_REGISTRY`；该文件可 import domain diagnostic token，避免 foundation 反向依赖 domain。 |
| `apps/api/src/app.module.ts` | 接入 `DiagnosticsModule`，并在 root module providers 中注册 `ROOT_DIAGNOSTIC_PROVIDERS` 与 `ROOT_DIAGNOSTIC_REGISTRY`，让 registry 收集 root 聚合后的 provider。 |
| `apps/api/test/foundation-diagnostics-contract.test.ts` | 扩展 contract/source test：覆盖 resume lead persistence diagnostic provider 的 `memory/auto/prisma` key/status/details、registry 收集 root provider、health 旧字段兼容、foundation diagnostics/health 不 import domain、composition 层承担 domain wiring。 |
| `docs/tasks/api/task-handoff.md` | 记录本轮 wiring、验证、风险和服务状态。 |

### Diagnostic Shape

Resume lead persistence diagnostic item：

- `key`: `resumeLead.persistence`
- `status`: 当 read/write provider 均为 `prisma` 时为 `ok`；任一侧为 `memory` 时为 `degraded`
- `details`: `mode`、`databaseUrlConfigured`、`readProvider`、`writeProvider`，以及可选 `readFallbackReason` / `writeFallbackReason`

当前 `/api/v1/health` 未扩展 diagnostics 字段，旧字段仍保持：

- `ok`
- `service`
- `sampleStatus`

### 依赖方向

本轮新增的 domain 聚合发生在 `apps/api/src/app.diagnostics.ts` root/app composition 层。`apps/api/src/modules/foundation/diagnostics/*` 与 `apps/api/src/modules/foundation/health/health.controller.ts` 均不 import `modules/domain`，contract test 已锁住该方向。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

本轮未触碰 shared-kernel，未跑 shared-kernel typecheck/lint/build；未触碰 Prisma schema/migration，未跑 `prisma validate`。

### 服务状态

本轮改了 API runtime module/provider 接线：集成到主测后需要重启 API 3001。

建议重启后验证：

1. `GET /api/v1/health` 返回 200，且仍包含旧字段 `ok/service/sampleStatus`。
2. 如后续暴露 diagnostics endpoint 或 health additive 字段，再验证 `resumeLead.persistence` 的 `key/status/details` 与当前 contract 一致。

### 风险 / 未完成事项

1. Registry 已能在 root/app 层收集 resume lead persistence diagnostic，但本轮没有把 diagnostics 输出到 `/api/v1/health` 或新 endpoint；可观测展示仍需下一刀。
2. `status=degraded` 仅表达 persistence provider fallback/混用，不改变启动成功与否；`prisma` 模式禁止 fallback 的行为仍由既有 persistence mode guard 负责。
3. 当前注册方式在 root module 中覆盖 `DIAGNOSTIC_PROVIDERS` 与 `DIAGNOSTIC_REGISTRY`，适合 MVP 单聚合点；后续若多个业务域都注册 diagnostic，应抽统一 multi-provider composition 工具或 diagnostic contributor registry。

### 下一刀建议

1. `API-HEALTH-RESPONSE-COMPAT-DIAGNOSTICS-01`：以 additive 字段把 diagnostics 暴露到 health 或专门 diagnostic endpoint，保留旧字段并补 HTTP smoke。
2. `API-DIAGNOSTIC-CONTRIBUTOR-COMPOSITION-01`：当第二个 domain diagnostic 接入时，抽 root composition helper，避免 AppModule providers 继续膨胀。
3. `API-LEAD-PRISMA-WRITE-ACTIONS-01`：继续平台线索写事务主线，和 health diagnostics 展示分开推进。

### Git 状态

提交前 `git status --short --branch` 应仅包含本轮允许文件：`app.diagnostics.ts`、`app.module.ts`、foundation diagnostics contract test 和本文档；完成 commit 后需保持 `feat/api-foundation-diagnostic-registry-wiring-20260702` worktree clean。

## 本轮交接：API-FOUNDATION-DIAGNOSTIC-REGISTRY-PREP-01（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-foundation-diagnostic-registry-prep-20260702`
- 基线：本地 `main` 的 `a24f08d fix(api): sync application lead status writes`

本轮只在 API foundation 层新增 diagnostics registry 契约/provider 准备层和对应测试；未改 `/api/v1/health` 响应 shape，未让 `foundation/health` import domain，未改 resume lead persistence 行为，未改 Prisma schema/migration，未改 shared-kernel，未改企业端/平台端/小程序，未新增业务状态/权限/DTO，未接新业务接口，未推送。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/foundation/diagnostics/diagnostics.registry.ts` | 新增 `DiagnosticItem`、`DiagnosticProvider`、`DiagnosticRegistry`、`DIAGNOSTIC_REGISTRY`、`DIAGNOSTIC_PROVIDERS` 和 `createDiagnosticRegistry`，支持同步/异步 provider 聚合收集。 |
| `apps/api/src/modules/foundation/diagnostics/diagnostics.module.ts` | 新增 `DiagnosticsModule`，提供空 provider 列表和 registry provider，作为后续 root/app 聚合业务 diagnostic 的 foundation 落点。 |
| `apps/api/src/modules/foundation/diagnostics/index.ts` | 导出 diagnostics registry 契约、token 和 module。 |
| `apps/api/test/foundation-diagnostics-contract.test.ts` | 新增 contract/source test：覆盖多个 diagnostic provider 聚合、foundation diagnostics 源码不 import `modules/domain`/`../domain`、现有 `HealthController.getHealth()` 返回保持兼容。 |
| `apps/api/package.json` | 将新增 diagnostics contract 纳入 `pnpm --filter @nuanyi/api test`。 |
| `docs/tasks/api/task-handoff.md` | 记录本轮 registry 准备层、验证、风险和服务状态。 |

### Diagnostics Registry 契约

当前 foundation 契约：

1. `DiagnosticItem`：`key`、`status: ok | degraded | failed`、可选 `details`。
2. `DiagnosticProvider`：`collect(): DiagnosticItem | Promise<DiagnosticItem>`。
3. `DiagnosticRegistry`：`collect(): Promise<DiagnosticItem[]>`。
4. `DIAGNOSTIC_PROVIDERS` 默认是空数组，后续业务模块可在 app/root 聚合层注册 provider，避免 `foundation/health` 直接依赖 `domain`。

本轮没有把 registry 接入 health 输出，因此 `/api/v1/health` 的既有字段仍是：

- `ok`
- `service`
- `sampleStatus`

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/foundation-diagnostics-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

本轮未触碰 shared-kernel，未跑 shared-kernel typecheck/lint/build；未触碰 Prisma schema/migration，未跑 `prisma validate`。

### 服务状态

本轮新增 API foundation runtime module 文件，但未改 `AppModule` import、health controller 输出、路由、环境变量或 provider runtime 接线；隔离工位未重启主测 API 3001。

集成到主测后通常不需要为本刀单独重启；若后续把 `DiagnosticsModule` 接入 `AppModule` 或 `/api/v1/health` 输出，则需要重启 API 3001，并验证 `GET /api/v1/health` 仍返回 200 且旧字段兼容。

### 风险 / 未完成事项

1. Registry 目前是准备层，默认 provider 列表为空；`RESUME_LEAD_PERSISTENCE_DIAGNOSTIC` 尚未注册进 registry，health 也尚未展示 diagnostics。
2. Nest 多模块追加 provider 的机制本轮未做复杂封装；下一刀建议在 app/root 聚合层注册业务 diagnostic provider，继续避免 foundation 反向 import domain。
3. `HealthController` 仍保留历史 `sampleStatus` 字段；本轮只锁住兼容，不扩修 health 语义。

### 下一刀建议

1. `API-FOUNDATION-DIAGNOSTIC-REGISTRY-WIRING-01`：在 root/app 聚合层接入 `DiagnosticsModule`，注册 resume lead persistence diagnostic provider，再决定 health 是否展示 diagnostics。
2. `API-HEALTH-RESPONSE-COMPAT-DIAGNOSTICS-01`：若要扩展 `/api/v1/health`，采用 additive 字段，保留旧字段并补 HTTP smoke。
3. `API-LEAD-PRISMA-WRITE-ACTIONS-01`：继续平台线索写事务主线，但不要和 diagnostics wiring 混在一刀。

### Git 状态

提交前 `git status --short --branch` 应仅包含本轮允许文件：foundation diagnostics 模块、API diagnostics contract test、`apps/api/package.json` test script 和本文档；完成 commit 后需保持 `feat/api-foundation-diagnostic-registry-prep-20260702` worktree clean。

## 本轮交接：API-APPLICATION-LEAD-STATUS-SYNC-01（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-application-lead-status-sync-20260702`
- 基线：本地 `main` 的 `f3a56b6 refactor(mp): split first adapter facades`，已包含 API persistence mode guard 合入点 `ec342a4 feat(api): guard resume lead persistence mode`

本轮只修企业 application 状态写路径与平台线索池 denormalized 展示状态同步；未改 Prisma schema/migration，未改 shared-kernel，未改企业端/平台端/小程序，未接平台线索 assign/follow/complete 写事务，未新增状态枚举，未推送。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/applications/resume-lead.prisma-write-repository.ts` | `updateApplicationStatus` 和 `inviteEnterpriseApplicationInterview` 的 Prisma transaction 在更新 `applications` 与 `application_status_histories` 后，追加 `applicationLead.updateMany({ where: { applicationId }, data: { applicationStatus, updatedAt } })`，同步平台线索池读取的 denormalized `applicationStatus`。 |
| `apps/api/test/resume-lead-contract.test.ts` | 扩展 Prisma write UOW contract，覆盖 `mark_suitable`、`mark_not_suitable`、`invite_interview` 三类企业状态写入都包含 lead status sync，并断言不会修改 `leadStatus`、`completionReason`、`followRecords` 等线索主状态/完单/跟进字段。 |
| `docs/tasks/api/task-handoff.md` | 记录本轮状态同步策略、验证、风险和服务状态。 |

### 事务与兼容策略

企业状态写事务顺序：

1. `application.update`
2. `applicationStatusHistory.create`
3. `applicationLead.updateMany`
4. `invite_interview` 额外继续 `interview.create`
5. `invite_interview` 额外继续 `interviewStatusHistory.create`

`applicationLead.updateMany` 只写：

- `applicationStatus: application.status`
- `updatedAt: application.updatedAt`

历史数据若缺少对应 lead，`updateMany` 返回 0 条更新并继续完成企业 action，不阻断 application 状态迁移和面试邀约；这是为了避免老数据/迁移前数据没有 lead 时让企业端动作失败。该策略只保证“有 lead 时同步”，不会自动补建历史缺失 lead。

本轮未改 in-memory fallback；现有 domain fallback 的 `syncLeadApplicationStatus()` 仍负责内存路径同步。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

本轮未触碰 shared-kernel，未跑 shared-kernel typecheck/lint/build；未触碰 Prisma schema/migration，未跑 `prisma validate`。

### 服务状态

本轮改 API runtime 写仓储路径：集成到主测后需要重启 API 3001。

建议重启后验证：

1. `GET /api/v1/health` 返回 200。
2. 执行一个企业 application action，例如 mark suitable / mark not suitable / invite interview。
3. 平台线索池 read endpoint 读取同一 application 对应 lead，确认 `applicationStatus` 已更新，且 `leadStatus` 仍保持线索池四态，不被企业 action 改写。

### 风险 / 未完成事项

1. 缺失 lead 的历史 application 不会在本轮自动补 lead；`updateMany` no-op 只避免企业动作被老数据阻断。后续如要补齐历史数据，应单独做 backfill/repair 任务。
2. 本轮只同步企业 application 状态动作；平台线索 assign/follow/complete 的 Prisma 写事务仍未接，按原计划后续单刀推进。
3. 未连接真实 Postgres 做端到端写入 smoke；本轮用 fake delegate contract 锁住 transaction payload 和顺序。

### 下一刀建议

1. `API-LEAD-PRISMA-WRITE-ACTIONS-01`：接平台线索 assign/follow/complete 写事务与 follow record 原子写入。
2. `API-FOUNDATION-DIAGNOSTIC-REGISTRY-01`：把 persistence diagnostic 纳入 health/diagnostic 统一展示。
3. `API-APPLICATION-LEAD-BACKFILL-PLAN-01`：如主测/存量数据存在 application 无 lead，规划只读审计与非破坏性补数据方案。

### Git 状态

提交前 `git status --short --branch` 应仅包含本轮允许文件：Prisma write repository、API contract test 和本文档；完成 commit 后需保持 `feat/api-application-lead-status-sync-20260702` worktree clean。

## 本轮交接：API-PERSISTENCE-MODE-GUARD-01（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-persistence-mode-guard-20260702`
- 基线：本地 `main` 的 `55f249e docs(api): fix structure prep whitespace`

本轮只接入 resume lead read/write provider 的显式 persistence mode 和 domain diagnostic provider；未删除 in-memory fallback，未改默认 dev 行为，未改 Prisma schema/migration，未改 shared-kernel，未改企业端/平台端/小程序，未接新业务写路径，未推送。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/applications/resume-lead.persistence.ts` | 新增 persistence mode 决策/diagnostic helper：`createResumeLeadReadRepositoryProviderForMode`、`createResumeLeadWriteRepositoryProviderForMode`、`createResumeLeadPersistenceDiagnostic`、`RESUME_LEAD_PERSISTENCE_DIAGNOSTIC`。 |
| `apps/api/src/modules/domain/applications/applications.module.ts` | read/write provider 改用 mode-aware factory；导出 persistence diagnostic token。 |
| `apps/api/test/resume-lead-contract.test.ts` | 增加 `auto/memory/prisma`、非法 mode、无 `DATABASE_URL`、delegate 缺失、dev fallback、`prisma` 模式不静默 fallback 的 contract 覆盖。 |
| `docs/tasks/api/task-handoff.md` | 记录本轮 provider guard、验证、风险、服务状态和 git 状态。 |

### Persistence Mode 行为

环境变量：`NUNYI_API_PERSISTENCE_MODE=auto|memory|prisma`

| 模式 | 行为 |
| --- | --- |
| 未设置 / `auto` | 默认开发模式；`DATABASE_URL` 配置且 delegates 完整时使用 Prisma，否则 fallback in-memory。 |
| `memory` | 强制 read/write provider 返回 `null`，使用 in-memory dev path；diagnostic 标记 `persistence mode forces memory`。 |
| `prisma` | 禁止静默 fallback；缺 `DATABASE_URL`、read delegate 不完整或 write delegate 不完整时 provider factory 抛结构化 Error，阻止误以为写库成功。 |

Diagnostic：

1. `createResumeLeadPersistenceDiagnostic` 返回 mode、`databaseUrlConfigured`、read/write provider 类型和 fallback reason。
2. `ApplicationsDomainModule` 导出 `RESUME_LEAD_PERSISTENCE_DIAGNOSTIC` token。
3. 本轮未让 `HealthModule` 直接 import domain，避免违反公共底座 `foundation` 不依赖 `domain` 的方向；后续若要 `/health` 展示该信息，应先做 foundation diagnostic registry 或由 app/root module 聚合。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

本轮未触碰 shared-kernel，未跑 shared-kernel typecheck/lint/build；未触碰 Prisma schema/migration，未跑 `prisma validate`。

### 服务状态

本轮改 API runtime provider 边界：集成到主测后需要重启 API 3001。

建议重启后验证：

1. 默认未设置 `NUNYI_API_PERSISTENCE_MODE` 且无 `DATABASE_URL` 时，`GET /api/v1/health` 仍返回 200，dev fallback 不坏。
2. `NUNYI_API_PERSISTENCE_MODE=memory` 时 API 可启动，read/write provider 走 in-memory。
3. `NUNYI_API_PERSISTENCE_MODE=prisma` 且缺 `DATABASE_URL` 或 Prisma Client delegates 缺失时，API 启动/health 集成应显式失败，不静默 fallback。

### 风险 / 未完成事项

1. Diagnostic token 已在 domain module 暴露，但 `/health` 还未展示；直接让 `foundation/health` import domain 会违反依赖方向，后续应做统一 diagnostic registry 或 root/app 聚合。
2. `prisma` 模式下 provider factory 抛 Error，会阻止模块正常启动；这符合禁止静默 fallback 的目标，但主测启用该模式前必须保证 `DATABASE_URL` 和 Prisma Client delegates 完整。
3. 未连真实 Postgres 跑 `prisma` 模式启动 smoke；本轮用 fake delegates contract 锁住行为。

### 下一刀建议

1. `API-FOUNDATION-DIAGNOSTIC-REGISTRY-01`：建立 foundation diagnostic registry，让 domain 模块注册 diagnostic，health 统一展示且不反向依赖 domain。
2. `API-READ-PAGINATION-PRISMA-APPLICATIONS-01`：先迁企业 application list 的 `skip/take/count`。
3. `API-INTERVIEW-ACTIONS-PRISMA-WRITE-01` 或 `API-LEAD-PRISMA-WRITE-ACTIONS-01`：继续写事务主线，但不要和结构拆分混在一刀。

### Git 状态

提交前 `git status --short --branch` 仅包含本轮允许文件：resume lead persistence helper、ApplicationsDomainModule provider 接线、API contract test 和本文档；完成 commit 后需保持 `feat/api-persistence-mode-guard-20260702` worktree clean。

## 本轮交接：API-RESUME-DOMAIN-STRUCTURE-PREP-01（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-resume-domain-structure-prep-20260702`
- 基线：本地 `main` 的 `75aead6 feat(api): add application status prisma writes`

本轮只做结构优化准备和最小安全改动；未大拆 `ResumeLeadDomainService`，未接新的业务写事务，未改 shared-kernel 状态/DTO，未改企业端/平台端/小程序，未改 Prisma schema/migration，未做残疾人认证契约，未推送。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `docs/tasks/api/resume-domain-structure-prep.md` | 新增结构拆分规格文档，定义 `ResumeProfileDomainService`、`ApplicationCommandService` / `ApplicationReadService`、`InterviewCommandService` / `InterviewReadService`、`LeadCommandService` / `LeadReadService`、transition/history/id/pagination helper 的目标边界、迁移顺序、测试保护点和禁止混入项。 |
| `apps/api/src/modules/domain/applications/resume-lead.prisma-read-repository.ts` | 新增只读 helper：`createResumeLeadReadPaginationPlan` 规范化未来 Prisma list `skip/take` 规格；新增 `resolveResumeLeadPersistenceMode` 解析 `NUNYI_API_PERSISTENCE_MODE=auto|memory|prisma`，为后续 health/startup guard 做入口。不改变现有 provider runtime fallback。 |
| `apps/api/test/resume-lead-contract.test.ts` | 增加分页 plan 和 persistence mode helper 的 contract 覆盖，锁住 page/pageSize 规范化、非法 mode 结构化失败入口和现有 provider fallback 行为。 |
| `docs/tasks/api/task-handoff.md` | 记录本轮结构准备、验证、风险、服务状态和 git 状态。 |

### 结构拆分规格结论

后续拆分顺序建议：

1. 先抽无运行时副作用的 helper：pagination、id factory、history factory。
2. 再抽 read service：application/interview/lead read service；每个 endpoint 单独迁移。
3. 再抽 command service：application/interview/lead command service；每次只迁移一个写入口并保留 status history/follow record 测试。
4. 最后让 `ResumeLeadDomainService` 退化为 facade 或被 app service 直接替换。

禁止在结构拆分分支混入新业务写路径、状态/DTO/schema/RBAC/session/audit-log/残疾人认证/前端改动。

### 分页与 persistence mode 准备

本轮选择 A 方案：只抽分页契约准备，不改变 runtime 查询行为。

已锁定：

1. `createResumeLeadReadPaginationPlan({ page, pageSize })` 输出 `skip/take/page/pageSize`。
2. `page < 1` 回退 1，`pageSize > 100` 上限 100。
3. 后续真实下推时，Prisma adapter 应使用 `skip/take/count`，in-memory fallback 保持 `pageItems`。

Persistence mode：

1. 当前 provider 仍保持 `DATABASE_URL` / delegate guard 为空时返回 `null`，dev in-memory 不坏。
2. 新增 `resolveResumeLeadPersistenceMode` 只做解析，不接 runtime。
3. 后续 `API-PERSISTENCE-MODE-GUARD-01` 应在 `prisma` 模式下禁止 provider 静默 null，并在 startup/health 显示失败。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

本轮未改 API runtime 查询行为，未跑完整 `pnpm --filter @nuanyi/api test`；已额外跑 API build。未触碰 shared-kernel，未跑 shared-kernel typecheck/lint/build。

### 服务状态

本轮新增文档、测试和只读 helper；未改变 controller 路由、provider runtime、domain runtime 查询/写入行为，未启动或重启主测 API 3001。集成后通常不需要为本刀单独重启；若后续把 persistence mode helper 接入 provider/health，则需要重启 API 3001 并验证 `/api/v1/health`。

### 风险 / 未完成事项

1. `ResumeLeadDomainService` 仍是 1100+ 行，本轮只给拆分路线和测试护栏，没有实际大拆。
2. Prisma read list 仍未下推 `skip/take/count`，真实大数据性能风险仍存在；已新增分页 plan helper，下一刀可逐 endpoint 迁移。
3. Persistence mode 仍未接 runtime provider/health，生产/验收静默 fallback 风险仍存在；后续 `API-PERSISTENCE-MODE-GUARD-01` 必须接入。
4. 未连真实 Postgres 验证分页性能；本轮无 schema/migration。

### 下一刀建议

1. `API-PERSISTENCE-MODE-GUARD-01`：接入 `NUNYI_API_PERSISTENCE_MODE` 到 provider/health，`prisma` 模式禁止静默 fallback。
2. `API-READ-PAGINATION-PRISMA-APPLICATIONS-01`：先迁企业 application list，把 Prisma `skip/take/count` 下推并保持 fallback。
3. `API-RESUME-DOMAIN-HELPERS-EXTRACT-01`：先抽 pagination/id/history helper，要求纯搬迁、无业务行为变化。

### Git 状态

提交前 `git status --short --branch` 仅包含本轮允许文件：API Prisma read repository helper、API contract test、结构规格文档和本文档；完成 commit 后需保持 `feat/api-resume-domain-structure-prep-20260702` worktree clean。

## 本轮交接：API-APPLICATION-STATUS-PRISMA-WRITE-01（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-application-status-prisma-write-20260702`
- 实际基线：当前 API worktree 已提交的 `1de7790 feat(api): add application prisma write uow`

基线说明：派工口径说明上一刀已进入最新本地 `main`；但本 worktree 只读确认时，公共 git 引用中的 `main` 仍停在 `a2420b6 docs(lead): record integration and dispatch next tasks`，未包含 `1de7790/343b82b` 对应切片。为不丢失本刀依赖的 write UOW 基础，本轮从当前已包含上一刀代码的 API 基线继续切新分支，未写 `main`，未跨目录写，未整分支 merge。

本轮只改企业侧 application 动作写事务、API contract test 和本文档；未改企业端/平台端/小程序页面，未改 shared-kernel DTO/状态机，未改 Prisma schema/migration，未接 RBAC/session/foundation audit-log，未做残疾人认证契约，未推送。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/applications/resume-lead.prisma-write-repository.ts` | 扩展 Prisma write repository port：新增 `updateApplicationStatus` 与 `inviteEnterpriseApplicationInterview`；在 `$transaction` 内写 application update、application status history；邀约时再写 interview create、interview status history create；provider delegate guard 增加 `application.update`、`interview.create`、`interviewStatusHistory.create`。 |
| `apps/api/src/modules/domain/applications/resume-lead.domain-service.ts` | 企业 `mark_suitable` / `mark_not_suitable` / `invite_interview` 改为 async 写路径；状态迁移仍集中在 domain helper；有 read repository 时先按 company scope 读取当前 application，有 write repository 时走 Prisma UOW，无 provider 时保留原 in-memory fallback。 |
| `apps/api/src/modules/apps/enterprise/applications/application.application-service.ts` | 企业 application 三个动作改 async/await，错误映射保持结构化 4xx。 |
| `apps/api/src/modules/apps/enterprise/applications/application.controller.ts` | `POST /enterprise/applications/:applicationId/actions/mark-suitable`、`mark-not-suitable`、`invite-interview` 改 async，避免 Promise 被包进响应。 |
| `apps/api/test/resume-lead-contract.test.ts` | 扩展 write UOW contract：锁住 transaction 顺序、payload、provider guard、read+write provider 组合、provider null fallback、scope/error 不漂；同步更新相关企业动作/面试准备测试为 async。 |
| `docs/tasks/api/task-handoff.md` | 记录本轮写事务、验证、风险、服务状态和 git 状态。 |

### 已交付写路径

企业侧 application 动作已接入 Prisma write repository：

1. `POST /api/v1/enterprise/applications/:applicationId/actions/mark-suitable`
2. `POST /api/v1/enterprise/applications/:applicationId/actions/mark-not-suitable`
3. `POST /api/v1/enterprise/applications/:applicationId/actions/invite-interview`

事务顺序由 contract 锁定：

1. `mark_suitable` / `mark_not_suitable`
   - `application.update`
   - `applicationStatusHistory.create`
2. `invite_interview`
   - `application.update`
   - `applicationStatusHistory.create`
   - `interview.create`
   - `interviewStatusHistory.create`

Fallback / provider 边界：

1. 有 `RESUME_LEAD_PRISMA_READ_REPOSITORY` 时，动作前置按 company scope 读取当前 application，避免生产写路径依赖 dev in-memory 当前态。
2. 有 `RESUME_LEAD_PRISMA_WRITE_REPOSITORY` 时，企业状态动作走 Prisma transaction。
3. provider 为 `null` 时保留现有 in-memory dev 写入。
4. Controller/前端不感知 Prisma adapter 或 fallback。

### 本轮未切范围

按派工边界，本轮未做：

1. 平台线索 assign/follow/complete 写事务与 follow record 原子写入。
2. 企业/小程序面试动作 accept/reject/cancel/pending_interview/complete/pass/not_pass/reinvite 的 Prisma 写事务。
3. RBAC/session/foundation audit-log。
4. Prisma schema/migration。
5. shared-kernel DTO/状态机。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

本轮未触碰 Prisma schema/migration，原则上不需要 `prisma validate`；未触碰 shared-kernel，未跑 shared-kernel typecheck/lint/build。

### 服务状态

本轮改 API runtime domain/app service/controller 写路径，但未启动或重启主测 API 3001。

集成到主测后需要重启 API 3001，并验证：

1. `GET /api/v1/health` 返回 200。
2. 至少一个企业 action endpoint 返回预期 2xx 或结构化 4xx，建议优先验证：
   - `POST /api/v1/enterprise/applications/:applicationId/actions/mark-suitable`
   - `POST /api/v1/enterprise/applications/:applicationId/actions/invite-interview`

### 风险 / 未完成事项

1. 未连真实 Postgres 跑写入 smoke；本轮通过 fake Prisma transaction contract 锁住顺序和 payload。
2. Prisma write path 本轮不更新 `application_leads.applicationStatus` denormalized 字段；平台线索写同步/原子更新留给 `API-LEAD-PRISMA-WRITE-ACTIONS-01` 或后续 application-lead sync 切片。
3. `invite_interview` 的 `roundIndex` 暂按当前 interviewId 末尾序号解析，适配现有 in-memory id 生成；真实历史多轮邀约/并发 roundIndex 仍需后续写事务以数据库计数或唯一约束冲突重试收口。
4. 如果主集成未执行 `prisma generate` 或 Prisma Client 不含新模型 delegates，write provider 会返回 `null` 并走 in-memory fallback。
5. 当前 git `main` 引用与派工口径存在差异，组长合入前需确认主集成 `main` 已包含上一刀 write UOW 等价提交。

### 下一刀建议

1. `API-INTERVIEW-ACTIONS-PRISMA-WRITE-01`：面试 accept/reject/cancel/pending_interview/complete/pass/not_pass/reinvite 写入 interview update/history transaction。
2. `API-LEAD-PRISMA-WRITE-ACTIONS-01`：平台线索 assign/follow/complete + follow record transaction，并处理 application lead denormalized status 同步。
3. 主集成环境执行 `prisma generate`，重启 API 3001，跑企业 application action 写入 smoke。

### Git 状态

提交前 `git status --short --branch` 仅包含本轮允许文件：企业 application action API/domain/write repository、API contract test 和本文档；完成 commit 后需保持 `feat/api-application-status-prisma-write-20260702` worktree clean。

## 本轮交接：API-APPLICATION-PRISMA-WRITE-UOW-01（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-application-prisma-write-uow-20260702`
- 基线：本地 `main` 的 `a370e93 docs(lead): record api read wiring merge`

前置说明：上一刀 `6a7ab89` 已由老梁以 `343b82b` 合入本地 `main`；本轮从最新本地 `main` 新切分支，未整分支 merge 旧任务分支，未在 `main` 上写入。

本轮只改 API 投递创建写路径最小 UOW、provider、API contract test 和本文档；未改企业端、平台端、小程序页面，未改 shared-kernel DTO/状态机，未改 Prisma schema/migration，未接 RBAC/session/foundation audit-log，未做残疾人认证契约，未推送。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/applications/resume-lead.prisma-write-repository.ts` | 新增独立 Prisma write repository adapter 与 `RESUME_LEAD_PRISMA_WRITE_REPOSITORY` token；提供 `createApplicationWithLead`，在同一 `$transaction` 内写 `Application`、`ApplicationStatusHistory`、`ApplicationLead`。 |
| `apps/api/src/modules/domain/applications/resume-lead.domain-service.ts` | 将 `createMiniappApplication` 拆为准备业务对象 + 写入；有 write repository 时走 Prisma UOW，provider 为 `null` 时保留原 in-memory fallback。 |
| `apps/api/src/modules/domain/applications/applications.module.ts` | 新增 write repository provider，注入 `ResumeLeadDomainService`；运行时缺 delegates 或无 `DATABASE_URL` 时返回 `null`。 |
| `apps/api/src/modules/apps/miniapp/applications/*` | `POST /api/v1/miniapp/applications` create 改 async/await，避免 Promise 被包进响应；precheck 不动。 |
| `apps/api/test/resume-lead-contract.test.ts` | 增加 Prisma write UOW contract 和 wiring contract：覆盖 transaction 顺序、application/status history/lead create payload、provider fallback、无 provider 时 in-memory 仍可用。 |
| `docs/tasks/api/task-handoff.md` | 记录本轮写事务切片、验证、风险和 git 状态。 |

### 已交付写路径

本轮已接入：

1. `POST /api/v1/miniapp/applications`
2. Domain 方法：`createMiniappApplication`
3. Prisma UOW 方法：`createApplicationWithLead`

原子写入内容：

1. `applications`
2. `application_status_histories`
3. `application_leads`

事务顺序由 contract 锁定：

1. `application.create`
2. `applicationStatusHistory.create`
3. `applicationLead.create`

Fallback 边界：

1. 有 `RESUME_LEAD_PRISMA_WRITE_REPOSITORY` 时投递创建走 Prisma transaction。
2. provider 为 `null` 时保留现有 in-memory dev 写入。
3. Controller/前端不感知 fallback。

### 本轮未切范围

按最小可审切片收口，以下写路径未在本刀切 Prisma：

1. 企业 `mark_suitable` / `mark_not_suitable` application status update + history。
2. 企业 `invite_interview` application status update + interview + interview status history。
3. 企业/小程序面试动作：accept/reject/cancel/pending_interview/complete/pass/not_pass/reinvite。
4. 平台线索动作：assign/follow/complete 与 follow record 写入。

原因：这些动作需要把现有同步 domain 写路径进一步拆成 Prisma update + history/follow record 原子事务；若本刀一起切，会把 application/interview/lead 多条状态更新和错误映射混成大改。下一刀建议单独推进。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

本轮未触碰 Prisma schema/migration，未跑 `prisma validate`；未触碰 shared-kernel，未跑 shared-kernel typecheck/lint/build。

### 服务状态

本轮改 API runtime provider/domain/controller 写路径，但未启动或重启主测 API 3001。

集成到主测后需要重启 API 3001，并验证：

1. `GET /api/v1/health` 返回 200。
2. `POST /api/v1/miniapp/applications/precheck` 返回预期结果。
3. `POST /api/v1/miniapp/applications` 在有完整简历和可投职位时返回 2xx；重复投递返回结构化错误。

### 风险 / 未完成事项

1. 未连真实 Postgres 跑写入 smoke；本轮通过 fake Prisma transaction contract 锁住 UOW 顺序和 payload。
2. 当前真实 precheck 的 resume/job 源仍来自 in-memory/dev repository；本刀只把最终 application/lead 写事务适配出来，后续还需把 resume/job read source 生产化，否则真实库投递闭环仍依赖 dev source。
3. 如果主集成未执行 `prisma generate` 或 Prisma Client 不含 `application/applicationStatusHistory/applicationLead` delegates，write provider 会返回 `null` 并走 in-memory fallback。
4. 面试动作和平台线索动作仍未 Prisma 写入。
5. RBAC/session/foundation audit-log 仍未接入。

### 下一刀建议

1. `API-APPLICATION-STATUS-PRISMA-WRITE-01`：企业 mark suitable/not suitable + invite interview 写入 application update/history/interview/history transaction。
2. `API-LEAD-PRISMA-WRITE-ACTIONS-01`：平台线索 assign/follow/complete + follow record transaction。
3. 主集成环境执行 `prisma generate`，重启 API 3001，跑投递创建写入 smoke。

### Git 状态

提交前 `git status --short --branch` 仅包含本轮允许文件：API 投递创建写 UOW/provider、miniapp application create async 接线、API contract test 和本文档；完成 commit 后需保持 `feat/api-application-prisma-write-uow-20260702` worktree clean。

## 本轮交接：API-INTERVIEW-PRISMA-READ-WIRING-01（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-interview-prisma-read-wiring-20260702`
- 基线：本地 `main` 的 `695c7ab docs(lead): record api read adapter merge`

前置说明：上一刀 `d1e1604` 已由老梁以 `d5fbb03` 合入本地 `main`；本轮从最新本地 `main` 新切分支，未整分支 merge 旧任务分支，未在 `main` 上写入。

本轮只改 API read-only domain/BFF/controller 接线、API contract test 和本文档；未改企业端、平台端、小程序页面，未改 shared-kernel DTO/状态机，未改 Prisma schema/migration，未做写事务/UOW，未接 RBAC/session/foundation audit-log，未做残疾人认证契约，未推送。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/applications/resume-lead.domain-service.ts` | 新增 read-only async 方法：企业投递 list/detail、企业面试 list/detail、小程序面试 list/detail、平台线索池 list/detail；优先使用 `ResumeLeadPrismaReadRepositoryPort`，为空时回退现有 in-memory 同步读逻辑。写方法不动。 |
| `apps/api/src/modules/domain/applications/applications.module.ts` | `ResumeLeadDomainService` 改为 factory provider，注入 `ResumeLeadRepository` 与 `RESUME_LEAD_PRISMA_READ_REPOSITORY`；provider 为 `null` 时 domain 自动 fallback。 |
| `apps/api/src/modules/apps/enterprise/applications/*` | 企业投递 GET list/detail 改 async，调用 read-only domain path；mark suitable / mark not suitable / invite interview 写动作保持原同步路径。 |
| `apps/api/src/modules/apps/enterprise/interviews/*` | 企业面试 GET list/detail 改 async，调用 read-only domain path；cancel/complete/pass/not_pass/reinvite 写动作保持原同步路径。 |
| `apps/api/src/modules/apps/miniapp/interviews/*` | 小程序面试 GET list/detail 改 async，调用 read-only domain path；accept/reject 写动作保持原同步路径。 |
| `apps/api/src/modules/apps/admin/application-leads/*` | 平台线索池 GET list/detail 改 async，调用 read-only domain path；assign/follow/complete 写动作保持原同步路径；补 read 错误映射为结构化 4xx。 |
| `apps/api/test/resume-lead-contract.test.ts` | 增加 Prisma read wiring contract：覆盖有 adapter 时走 adapter、provider null 时走 in-memory、scope guard 不丢、空态/NotFound 错误不漂；同步更新读接口测试为 async。 |
| `docs/tasks/api/task-handoff.md` | 记录本轮接线、验证、风险、服务状态和 git 状态。 |

### 已接入的 Read Endpoint

本轮 read-only HTTP/BFF path 已接入 `RESUME_LEAD_PRISMA_READ_REPOSITORY`：

1. `GET /api/v1/enterprise/applications`
2. `GET /api/v1/enterprise/applications/:applicationId`
3. `GET /api/v1/enterprise/interviews`
4. `GET /api/v1/enterprise/interviews/:interviewId`
5. `GET /api/v1/miniapp/interviews`
6. `GET /api/v1/miniapp/interviews/:interviewId`
7. `GET /api/v1/admin/application-leads`
8. `GET /api/v1/admin/application-leads/:leadId`

Fallback 边界：

1. Fallback 只在 `ResumeLeadDomainService` / app service provider 边界发生。
2. Controller 和前端不感知 Prisma adapter 或 in-memory fallback。
3. 写动作仍使用原 `ResumeLeadRepositoryPort` 同步 in-memory/dev 写路径，未混入 Prisma 写事务。

Scope / 错误语义：

1. 企业投递/企业面试 read path 仍先校验 enterprise scope，并把 `companyId` 传入 read repository。
2. 小程序面试 read path 仍先校验 candidate scope，并把 `userId` 传入 read repository。
3. 平台线索池 read path 仍先校验 admin scope。
4. Detail 空态保持结构化 404：`Application not found` / `Interview not found` / `Lead not found`。
5. 非法面试状态 query 仍返回结构化 400，不返回 500。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

本轮未触碰 Prisma schema/migration，未跑 `prisma validate`；未触碰 shared-kernel，未跑 shared-kernel typecheck/lint/build。

### 服务状态

本轮改 API runtime controller/application/domain wiring，但未启动或重启主测 API 3001。

集成到主测后需要重启 API 3001，并验证：

1. `GET /api/v1/health` 返回 200。
2. 至少一个 read endpoint 返回预期 2xx 或结构化 4xx，建议优先验证：
   - `GET /api/v1/enterprise/interviews`
   - `GET /api/v1/miniapp/interviews`
   - `GET /api/v1/admin/application-leads`

### 风险 / 未完成事项

1. 未连真实 Postgres 跑 read endpoint smoke；本轮通过 fake read repository contract 证明 wiring 会走 adapter，真实库查询仍需主集成环境验证。
2. `RESUME_LEAD_PRISMA_READ_REPOSITORY` 仍依赖运行时 delegates 检查；如果主集成未执行 `prisma generate` 或 Prisma Client 不含新模型，provider 会返回 `null` 并走 in-memory fallback。
3. 平台线索池 city/JSON 条件实际效果仍需有库验证。
4. 写路径仍未 Prisma 化；投递创建、面试动作、线索动作的真实持久化需后续 UOW/transaction 切片。
5. RBAC/session/foundation audit-log 仍未接入。

### 下一刀建议

1. 在主集成环境执行 `prisma generate`，重启 API 3001，跑 read endpoint smoke，确认 provider 不再 fallback。
2. 推进 `API-APPLICATION-PRISMA-WRITE-UOW-01`：只做投递/面试/线索写事务和 status history/follow record 原子写入。
3. 再拆 `API-RBAC-SESSION-READ-SCOPE-01` 与 `API-FOUNDATION-AUDIT-LOG-WIRING-01`。

### Git 状态

提交前 `git status --short --branch` 仅包含本轮允许文件：API read-only domain/BFF/controller、API contract test 和本文档；完成 commit 后需保持 `feat/api-interview-prisma-read-wiring-20260702` worktree clean。

## 本轮交接：API-INTERVIEW-PRISMA-READ-ADAPTER-01（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-interview-prisma-read-adapter-20260702`
- 基线：本地 `main` 的 `75be6af docs(lead): record api migration merge and dispatch`

前置说明：`54c807d fix(api): add job prisma migration history` 已合入当前本地 `main`；本轮从该主线新切分支，未整分支 merge 旧任务分支，未在 `main` 上写入。

本轮只改 API domain read mapper/adapter、API contract test 和本文档；未改企业端、平台端、小程序页面，未改 shared-kernel DTO/状态机，未改 Prisma schema/migration，未做写事务、RBAC/session、foundation audit-log，未做残疾人认证契约，未推送。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/applications/resume-lead.prisma-read-repository.ts` | 新增独立 async Prisma read repository adapter：企业投递 read、企业/求职者面试 read、平台线索池 read；只依赖结构化 `application/interview/applicationLead.findMany/findFirst`，返回 domain/read model，不泄漏 Prisma 类型到 controller/DTO。 |
| `apps/api/src/modules/domain/applications/resume-lead.prisma-mapper.ts` | 扩展 Application / ApplicationLead row-like mapper、include/orderBy、where builder；复用已有 Interview mapper，统一把 Prisma row 转 `ApplicationRecord`、`InterviewReadModel`、`ApplicationLeadRecord + ApplicationRecord`。 |
| `apps/api/src/modules/domain/applications/applications.module.ts` | 新增并导出 `RESUME_LEAD_PRISMA_READ_REPOSITORY` provider token；有 `DATABASE_URL` 且 Prisma Client 运行时具备所需 delegates 时返回 read adapter，否则返回 `null`，现有 in-memory dev path 不受影响。 |
| `apps/api/test/resume-lead-contract.test.ts` | 增加 Prisma read adapter contract：覆盖企业投递 list/detail、企业面试 list/detail、求职者面试 list/detail、平台线索池 list/detail、mapper、空态、scope where、provider fallback。 |
| `docs/tasks/api/task-handoff.md` | 记录本轮改动、验证、风险和 git 状态。 |

### Adapter / Query 边界

已落地的真实 Prisma read adapter 方法：

1. `listEnterpriseApplicationReadModels(companyId, filter)`
2. `getEnterpriseApplicationReadModel(companyId, applicationId)`
3. `listEnterpriseInterviewReadModels(companyId, filter)`
4. `getEnterpriseInterviewReadModel(companyId, interviewId)`
5. `listCandidateInterviewReadModels(userId, filter)`
6. `getCandidateInterviewReadModel(userId, interviewId)`
7. `listAdminLeadReadModels(filter)`
8. `getAdminLeadReadModel(leadId)`

Scope 守卫：

1. 企业投递和企业面试 read where 均带 `companyId`。
2. 求职者面试 read where 带 `application.userId`。
3. 平台线索池 read 不走无约束 controller 入口，本轮只提供 adapter/provider 边界；后续接 admin async read service 时仍需由 admin scope 先验后调用。

Provider 边界：

1. 新 token：`RESUME_LEAD_PRISMA_READ_REPOSITORY`。
2. 当前 provider 只在 `DATABASE_URL` 存在且 Prisma Client 运行时暴露 `application/interview/applicationLead` delegates 时返回 adapter。
3. 若本地未生成最新 Prisma Client 或无数据库配置，provider 返回 `null`；现有 HTTP/BFF/controller 不感知 fallback，继续走同步 in-memory domain。

### 未切换 HTTP 的原因

当前 `ResumeLeadRepositoryPort` 和 `ResumeLeadDomainService` 的 read/write 方法仍是同步接口，企业端/小程序端/平台端 BFF controller 也按同步 domain service 编排。Prisma Client read 是 async；如果本刀强行切 HTTP，会连带改 controller/application service/domain 大面积 async 化，并容易把写事务、RBAC/session、audit-log 混进来。

本轮因此只落 production-ready read adapter 与 Nest provider 边界，保持 controller 不感知 fallback。下一刀可单独做 `API-INTERVIEW-PRISMA-READ-WIRING-01`：把 read-only BFF service/domain read path async 化，并接入 provider；写路径继续留在后续 transaction/UOW 任务。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

本轮未触碰 Prisma schema/migration，未跑 `prisma validate`；未触碰 shared-kernel，未跑 shared-kernel typecheck/lint/build。

### 服务状态

本轮改 API runtime domain provider/adapter 代码，但未启动或重启主测 API 3001。

集成到主测后建议重启 API 3001，并验证：

1. `GET /api/v1/health` 返回 200。
2. 至少一个现有 read endpoint 返回预期 2xx 或结构化 4xx。

注意：本刀 HTTP read endpoint 仍未切到 Prisma adapter；重启主要用于确认 provider/module 初始化无异常。

### 风险 / 未完成事项

1. 未连真实 Postgres 跑 Prisma 查询；adapter 行为通过 fake Prisma client contract 锁住 query shape、mapper、空态和 provider fallback。
2. 当前生成的 Prisma Client 类型在本地 typecheck 中尚未暴露新 delegates，因此 provider 使用 `unknown` 运行时结构检查；集成前建议执行 `prisma generate` 或确认 CI 生成链路。
3. 平台线索池 `city` 过滤基于 `resumeSnapshot.jobExpectations` Json 查询，真实 Postgres JSON 查询效果需要有库集成验证。
4. HTTP/BFF read path 尚未 async 化接 adapter；页面联调仍会看到 in-memory 数据，真实库接线需下一刀。
5. 未做写事务、RBAC/session、foundation audit-log。

### 下一刀建议

1. `API-INTERVIEW-PRISMA-READ-WIRING-01`：只切 read path async provider，不混写事务；企业投递、企业面试、小程序面试、平台线索池 read endpoint 改走 `RESUME_LEAD_PRISMA_READ_REPOSITORY`，provider 为 `null` 时保留 dev in-memory fallback。
2. 在主集成环境跑 `prisma generate` + 有数据的 Postgres read smoke test。
3. 后续再拆 `API-APPLICATION-PRISMA-WRITE-UOW-01`、`API-RBAC-SESSION-READ-SCOPE-01`、`API-FOUNDATION-AUDIT-LOG-WIRING-01`。

### Git 状态

提交前 `git status --short --branch` 仅包含本轮允许文件：API domain mapper/adapter/module、API contract test 和本文档；完成 commit 后需保持 `feat/api-interview-prisma-read-adapter-20260702` worktree clean。

## 本轮交接：API-JOB-PRISMA-MIGRATION-DRIFT-01（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`fix/api-job-prisma-migration-drift-20260702`
- 基线：本地 `main` 的 `180a4a6 docs(lead): record api schema merge and next dispatch`

前置说明：上一刀 `ceeb81a` 已由老梁以 `1f90e48` 合入本地 `main`；本轮从最新本地 `main` 新切分支，未整分支 merge 旧任务分支，未在 `main` 上写入。

本轮只改 Prisma migration history、API contract test 和本文档；未改企业端、平台端、小程序页面，未改 shared-kernel DTO/状态机，未接 interview read adapter，未做写事务/RBAC/session/audit-log，未改根依赖/lockfile，未推送。

### Drift 背景与处理

问题：`schema.prisma` 已包含 `Job`、`JobAuditTask`、`JobAuditHistory`、`JobOperationLog`，但 `prisma/migrations` 历史此前只有：

1. `20260626024117_init`：仅创建 `SystemHealthcheck`。
2. `20260702000000_interview_application_schema`：创建 applications/interviews/application_leads，并外键引用 `jobs`。

因此空库按 migration 目录顺序重放时，`20260702000000_interview_application_schema` 会引用尚未创建的 `jobs` 表。

本轮新增：

- `prisma/migrations/20260701000000_job_posting_schema/migration.sql`

命名时间戳 `20260701000000` 保证它排序在 `20260702000000_interview_application_schema` 之前，不删除、不重命名既有 migration 文件。

### 新增 Migration 内容

新增 migration 与当前 `schema.prisma` 的 Job 相关模型对齐：

| 表 | 内容 |
| --- | --- |
| `jobs` | Job 主表，包含薪资、职位要求、地址、状态、审核任务引用、软删除/归档和更新时间字段。 |
| `job_audit_tasks` | 职位审核任务快照表，包含审核类型、职位/企业冗余字段、状态、驳回原因、审核人和时间字段。 |
| `job_audit_histories` | 职位审核状态历史，关联 `job_audit_tasks` 和 `jobs`。 |
| `job_operation_logs` | 职位操作日志，关联 `job_audit_tasks` 和 `jobs`。 |

新增索引覆盖当前 schema 中的 `@@index`：

1. `jobs`: company/status/published/currentAuditTask/deleted/jobGroup 相关索引。
2. `job_audit_tasks`: auditType+status+latestUpdatedAt、jobId、companyId+latestUpdatedAt。
3. `job_audit_histories`: auditTaskId+createdAt、jobId+createdAt。
4. `job_operation_logs`: auditTaskId+createdAt、jobId+createdAt。

新增外键：

1. `job_audit_tasks.jobId -> jobs.id`
2. `job_audit_histories.auditTaskId -> job_audit_tasks.id`
3. `job_audit_histories.jobId -> jobs.id`
4. `job_operation_logs.auditTaskId -> job_audit_tasks.id`
5. `job_operation_logs.jobId -> jobs.id`

### Contract / 顺序守卫

更新 `apps/api/test/resume-lead-contract.test.ts` 的 `runPrismaMigrationHistoryContract`：

1. 校验存在 `job_posting_schema` migration。
2. 校验存在 `interview_application_schema` migration。
3. 校验 `job_posting_schema` 目录名排序早于 `interview_application_schema`。
4. 校验 job migration 至少包含：
   - `CREATE TABLE "jobs"`
   - `CREATE TABLE "job_audit_tasks"`
   - `CREATE TABLE "job_audit_histories"`
   - `CREATE TABLE "job_operation_logs"`
5. 校验 interview/application migration 仍可引用 `"jobs"("id")`。
6. 增加轻量 SQL 顺序扫描：按 migration 文件顺序逐 statement 扫描，任何 `REFERENCES "xxx"` 出现时，`xxx` 必须已经在前序 statement/migration 中 `CREATE TABLE`。

红灯记录：新增测试后先失败，错误为 `Expected a job_posting_schema migration before application migrations`；补 `20260701000000_job_posting_schema` 后通过。

### 公共底座判断

本轮命中公共底座 checklist：职位、投递/面试/线索持久化迁移顺序会影响主链路可落库。

检查结论：

1. 不新增、不修改业务状态、DTO 或状态机。
2. 不改变 controller/application/domain runtime 行为。
3. 不把 Prisma 类型泄漏到 controller/DTO。
4. 本轮不更新 shared-kernel README，原因是共享契约未变。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `prisma/migrations/20260701000000_job_posting_schema/migration.sql` | 新增 Job/job audit 表、索引、外键 migration，排序早于 interview/application migration。 |
| `apps/api/test/resume-lead-contract.test.ts` | 增加 migration history/order contract，锁住 Job 表在 application/interview migration 引用前已创建。 |
| `docs/tasks/api/task-handoff.md` | 记录 drift 处理、验证、风险和 git 状态。 |

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 先红后绿；红灯为缺 `job_posting_schema` migration，补 migration 后通过。 |
| `DATABASE_URL=postgresql://nuanyi:nuanyi@localhost:5432/nuanyi pnpm exec prisma validate --schema prisma/schema.prisma` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

本机未执行真实 `prisma migrate dev/deploy` 空库重放，原因：当前环境未检测到可用 `psql` / `pg_isready`，无法确认本地 Postgres 服务。替代验证为 Prisma schema validate + migration SQL 顺序 contract，已覆盖本轮核心风险：application/interview migration 外键引用 `jobs` 时前序 migration 已创建 `jobs`。

shared-kernel 未触碰，未跑 shared-kernel typecheck/lint/build。

### 服务状态

本轮只改 Prisma migration 和测试，未改 API runtime provider/controller/domain 执行路径，未重启主测 API 3001。

集成到主测后本轮本身不强制重启；若老梁执行 migration 或后续接真实 Prisma adapter，需要重启 API 3001，并验证：

1. `GET /api/v1/health` 返回 200。
2. 至少一个职位或面试 read endpoint 返回预期 2xx 或结构化 4xx。

### 风险 / 未完成事项

1. 未真实连 Postgres 执行空库 migration 重放；需在主集成或 CI 有 Postgres 时补一次 `prisma migrate deploy`/等效验证。
2. 新增 job migration 与当前 `schema.prisma` 对齐，但没有补旧数据库中已手工存在表的 baseline 标记策略；如果目标库已经有这些表且 Prisma migration history 未记录，本次 migration 可能需要 DBA/老梁采用 baseline 或 resolved 策略，避免重复建表。
3. 本刀未接 interview read adapter、未做写事务、未接 RBAC/session/audit-log。

### 下一刀建议

1. 在有 Postgres 的主集成/CI 环境跑空库 migration replay：`prisma migrate deploy --schema prisma/schema.prisma`。
2. 推进 `API-INTERVIEW-PRISMA-READ-ADAPTER-01`，基于 mapper + schema 实现四个 scoped interview read repository port。
3. 后续单独处理 Prisma write UOW、RBAC/session、foundation audit-log。

### Git 状态

提交前 `git status --short --branch` 仅包含本轮允许文件：Prisma migration、API contract test 和本文档；完成 commit 后需保持 `fix/api-job-prisma-migration-drift-20260702` worktree clean。

## 本轮交接：API-INTERVIEW-PRISMA-SCHEMA-01（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-interview-prisma-schema-20260702`
- 基线：本地 `main` 的 `d3b846a docs(lead): record latest integration and dispatch`

前置说明：上一刀 `d7397dd` 已由老梁以 `b0a0b7c` 合入本地 `main`；本轮从最新本地 `main` 新切分支，未整分支 merge 旧任务分支，未在 `main` 上写入。

本轮只改 Prisma schema/migration、API contract test 和本文档；未改企业端、平台端、小程序页面，未改 shared-kernel DTO/状态机，未接真实 Prisma repository adapter，未切 Nest provider，未改 controller 路由，未改根依赖/lockfile，未推送。

### Schema 清单

本轮在 `prisma/schema.prisma` 新增 6 个模型，表名通过 `@@map` 固定：

| Prisma Model | DB 表 | 说明 |
| --- | --- | --- |
| `Application` | `applications` | 求职者投递/企业邀约主记录；含 `userId`、`companyId/companyName`、`jobId/jobGroupId/jobTitle`、`resumeSnapshotId`、`resumeSnapshot Json`、`status`、`statusSource`、`sourceOperator`、`submittedAt`、`viewedAt`、`createdAt/updatedAt`。 |
| `ApplicationStatusHistory` | `application_status_histories` | 投递/简历匹配状态历史；含 `fromStatus`、`toStatus`、`sourceType`、`operatorId`、`remark`、`createdAt`。 |
| `Interview` | `interviews` | 面试记录；含 `applicationId`、`roundIndex`、`status`、`interviewTime`、`interviewMethod`、`interviewAddress`、`contactName/contactMobile`、`remark`、`createdBy/updatedBy`、`createdAt/updatedAt`。 |
| `InterviewStatusHistory` | `interview_status_histories` | 面试状态历史；含 `fromStatus`、`toStatus`、`sourceType`、`operatorId`、`remark`、`createdAt`。 |
| `ApplicationLead` | `application_leads` | 平台投递线索池主记录；含 `source`、求职者/企业/职位冗余展示字段、`applicationStatus`、`leadStatus`、`statusStartedAt`、`assignedTo/assignedStaffId`、`nextFollowAt`、`priority`、`latestRemark`、`completionReason`。 |
| `ApplicationLeadFollowRecord` | `application_lead_follow_records` | 线索跟进记录；含 `contactTarget`、`contactResult`、`note`、`demandTags Json`、`nextFollowAt`、`operatorId`、`createdAt`。 |

关系：

1. `Application.jobId -> Job.id`，并在 `Job` 增加 `applications` relation。
2. `ApplicationStatusHistory.applicationId -> Application.id`。
3. `Interview.applicationId -> Application.id`。
4. `InterviewStatusHistory.interviewId -> Interview.id`。
5. `ApplicationLead.applicationId -> Application.id`，一条 application 唯一对应一条 lead。
6. `ApplicationLead.jobId -> Job.id`，并在 `Job` 增加 `leads` relation。
7. `ApplicationLeadFollowRecord.leadId -> ApplicationLead.id`。

### 索引与约束

新增索引用于支撑上一刀 scoped read repository port 和平台线索池列表：

| 表 | 索引/约束 |
| --- | --- |
| `applications` | `@@unique([userId, jobGroupId])` 防同一逻辑岗位重复投递；`@@index([companyId, status, updatedAt desc])`；`@@index([companyId, updatedAt desc])`；`@@index([userId, submittedAt desc])`；`@@index([jobId])`。 |
| `application_status_histories` | `@@index([applicationId, createdAt desc])`；`@@index([toStatus, createdAt desc])`。 |
| `interviews` | `@@unique([applicationId, roundIndex])` 支持多轮面试；`@@index([applicationId, updatedAt desc])`；`@@index([status, updatedAt desc])`。 |
| `interview_status_histories` | `@@index([interviewId, createdAt desc])`；`@@index([toStatus, createdAt desc])`。 |
| `application_leads` | `@@unique([applicationId])`；`@@index([leadStatus, statusStartedAt desc])`；`@@index([companyId, leadStatus, updatedAt desc])`；`@@index([userId, createdAt desc])`；`@@index([jobId])`。 |
| `application_lead_follow_records` | `@@index([leadId, createdAt desc])`；`@@index([operatorId, createdAt desc])`。 |

### Migration

新增 migration：

- `prisma/migrations/20260702000000_interview_application_schema/migration.sql`

该 migration 只做非破坏性新增：

1. `CREATE TABLE` 新增 6 张业务表。
2. `CREATE INDEX` / `CREATE UNIQUE INDEX` 新增索引和唯一约束。
3. `ALTER TABLE ... ADD CONSTRAINT` 新增到 `jobs`、`applications`、`interviews`、`application_leads` 的外键。

未做：

1. 不删除任何表/字段。
2. 不重命名任何表/字段。
3. 不修改已有 `jobs` / job audit 表字段。
4. 不生成或修改 Prisma Client。

### 公共底座判断

本轮命中公共底座 checklist：投递、面试、线索、状态历史、跨端 read model 持久化边界。

检查结论：

1. 不新增、不修改业务状态；继续使用 shared-kernel 既有 `ApplicationStatus`、`InterviewStatus`、`DeliveryLeadStatus` 和 `ApplicationLeadSource` 机器值。
2. 不新增、不修改跨端 DTO；上一刀 API/shared-kernel read/action DTO 继续有效。
3. 不把 Prisma 类型泄漏到 controller/DTO；`resumeSnapshot Json` 用于稳定承载当前 `ResumeRecord` 快照，后续 adapter 仍通过 mapper 转为 domain read model。
4. 本轮不更新 shared-kernel README，原因是共享契约未变。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `prisma/schema.prisma` | 新增 `Application`、`ApplicationStatusHistory`、`Interview`、`InterviewStatusHistory`、`ApplicationLead`、`ApplicationLeadFollowRecord` 模型及关系/索引。 |
| `prisma/migrations/20260702000000_interview_application_schema/migration.sql` | 新增非破坏性建表/索引/外键 migration。 |
| `apps/api/test/resume-lead-contract.test.ts` | 增加 `runInterviewPrismaSchemaContract`，从 `prisma/schema.prisma` 校验核心模型、字段、索引和 table mapping；先红灯为缺 `Application` 模型，补 schema 后通过。 |
| `docs/tasks/api/task-handoff.md` | 记录本轮 schema、索引、migration 风险、验证和下一刀建议。 |

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 先红后绿；红灯为缺 `Application` Prisma model，补 schema 后通过。 |
| `DATABASE_URL=postgresql://nuanyi:nuanyi@localhost:5432/nuanyi pnpm exec prisma format --schema prisma/schema.prisma` | 通过并格式化 schema。 |
| `DATABASE_URL=postgresql://nuanyi:nuanyi@localhost:5432/nuanyi pnpm exec prisma validate --schema prisma/schema.prisma` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

shared-kernel 未触碰，未跑 shared-kernel typecheck/lint/build。

### 服务状态

本轮只改 Prisma schema/migration 和测试，未改 API runtime provider/controller/domain 执行路径，未重启主测 API 3001。

集成到主测后本轮本身不强制重启；如果老梁要执行 migration 或下一刀接入真实 Prisma adapter，需要重启 API 3001，并验证：

1. `GET /api/v1/health` 返回 200。
2. 至少一个面试 read endpoint 返回预期 2xx 或结构化 4xx，例如 `GET /api/v1/enterprise/interviews` 或 `GET /api/v1/miniapp/interviews`。

### Migration 风险 / 未完成事项

1. 既有 migration history 风险：当前仓库历史 migration 只创建 `SystemHealthcheck`，但 `schema.prisma` 已包含 `Job` / job audit 模型；本轮新增 migration 外键引用 `jobs` 表，默认目标主库已经具备 jobs 相关表。若从空库按当前 migrations 全量重放，仍需先补齐既有 Job/job audit migration drift，这不是本刀范围。
2. 本刀未接真实 Prisma repository adapter；in-memory repository 仍是运行时主路径。
3. 本刀未实现写事务/unit-of-work；投递创建、邀约、状态迁移、线索创建仍需后续用事务包裹。
4. 本刀未接 RBAC/session；scope 仍由现有临时 header 流程承担。
5. 本刀未接 foundation audit-log；状态历史表不是完整操作审计。

### 下一刀建议

1. `API-JOB-PRISMA-MIGRATION-DRIFT-01`：核对并补齐当前 `schema.prisma` 中 Job/job audit 模型与 migration history 的漂移，避免空库重放失败。
2. `API-INTERVIEW-PRISMA-READ-ADAPTER-01`：基于上一刀 mapper 和本刀 schema，实现四个 scoped interview read repository port。
3. `API-APPLICATION-PRISMA-WRITE-UOW-01`：投递创建、企业邀约/再次邀约、状态历史、线索创建统一进入 Prisma transaction。
4. `API-AUTH-RBAC-SESSION-FOUNDATION-01` 和 audit-log 后续补，避免和 read/write adapter 混成一刀。

### Git 状态

提交前 `git status --short --branch` 仅包含本轮允许文件：Prisma schema/migration、API contract test 和本文档；完成 commit 后需保持 `feat/api-interview-prisma-schema-20260702` worktree clean。

## 本轮交接：API-INTERVIEW-PRISMA-ADAPTER-01（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-interview-prisma-adapter-20260702`
- 基线：本地 `main` 的 `2c8a5f9 docs(lead): record merge sweep and next dispatch`

前置说明：上一刀 `ab4d3c7` 已由老梁以 `0a5320b` 合入本地 `main`；本轮从最新本地 `main` 新切分支，未整分支 merge 旧任务分支，未在 `main` 上写入。

本轮只改 `apps/api` 面试 read Prisma mapper/contract test 和本文档；未改企业端、平台端、小程序页面，未改 shared-kernel DTO/状态机，未改 Prisma schema/migration，未改根依赖/lockfile，未推送。

### Prisma Schema 审计

当前 `prisma/schema.prisma` 只有以下业务模型：

1. `SystemHealthcheck`
2. `Job`
3. `JobAuditTask`
4. `JobAuditHistory`
5. `JobOperationLog`

未发现面试 read/write 持久化所需模型或字段：

1. `Application` / `applications`：缺 `userId`、`companyId`、`jobId`、`status`、`resumeSnapshot`、`submittedAt/viewedAt/updatedAt` 等。
2. `ApplicationStatusHistory` / `application_status_histories`：缺投递/简历匹配状态历史表。
3. `Interview` / `interviews`：缺 `applicationId`、`status`、`interviewTime`、`interviewMethod`、`interviewAddress`、联系人和备注等。
4. `InterviewStatusHistory` / `interview_status_histories`：缺面试状态历史表。
5. `ApplicationLead` / `application_leads` 与跟进记录：缺平台线索池和 follow-up 持久化结构。
6. Resume snapshot 来源：当前 read model 需要稳定 JSON 或快照表承载 `ResumeRecord`，schema 尚未定义。

结论：本轮不硬造 migration，不把缺表状态伪装成生产持久化；先落 mapper/query-shape，给下一刀 migration + adapter 做稳定边界。

### 本轮最小切片

新增 `apps/api/src/modules/domain/applications/resume-lead.prisma-mapper.ts`：

1. 定义未来 Prisma adapter 可复用的 row-like 类型：
   - `PrismaInterviewReadRowLike`
   - `PrismaApplicationReadRowLike`
   - `PrismaInterviewStatusHistoryRowLike`
   - `PrismaApplicationStatusHistoryRowLike`
2. 定义 read 查询形状：
   - `interviewReadPrismaInclude`
   - `interviewReadPrismaOrderBy`
   - `buildEnterpriseInterviewReadWhere(companyId, filter)`
   - `buildEnterpriseInterviewReadDetailWhere(companyId, interviewId)`
   - `buildCandidateInterviewReadWhere(userId, filter)`
   - `buildCandidateInterviewReadDetailWhere(userId, interviewId)`
3. 定义 `mapPrismaInterviewReadRowToReadModel(row)`，将 Prisma row-like 数据映射为上一刀 repository port 使用的 `InterviewReadModel`。
4. query shape 保持上一刀 read 语义：
   - 企业端按 `application.companyId` scope。
   - 小程序按 `application.userId` scope。
   - `status` 过滤使用既有 `InterviewStatus`。
   - `keyword` 在 scope 内匹配 interview/application/job/company/candidate/resumeSnapshot 字段。
   - 默认排序为 `updatedAt desc`。

### 公共底座判断

本轮命中公共底座 checklist：面试 read 持久化边界、状态历史、跨端 read model 查询语义。

检查结论：

1. 不新增、不修改面试状态；继续使用 shared-kernel `InterviewStatus` 九态。
2. 不新增、不修改跨端 DTO；上一刀 shared-kernel 面试 read DTO 继续有效。
3. 不改变 controller/application/domain 状态机；本轮仅补 Prisma adapter 前的 mapper 和 query shape。
4. 不更新 shared-kernel README，原因是共享契约未变。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/applications/resume-lead.prisma-mapper.ts` | 新增面试 read Prisma row-like 类型、include/orderBy/where builder、row-to-read-model mapper。 |
| `apps/api/test/resume-lead-contract.test.ts` | 增加 `runInterviewPrismaMapperContract`，覆盖 row 映射、Date -> ISO、状态历史映射、企业/候选人 scope where、status/keyword 查询形状和详情 where。 |
| `docs/tasks/api/task-handoff.md` | 记录本轮 schema 审计、切片、验证、风险和下一刀建议。 |

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 先红后绿；红灯为缺 `resume-lead.prisma-mapper`，补 mapper 后通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

shared-kernel 未触碰，未跑 shared-kernel typecheck/lint/build。

### 服务状态

本轮新增 mapper 和测试，未注册新 provider、未改 controller/application service/domain runtime 路径、未改 API 路由或 DTO。当前在隔离 API worktree 收口，未重启主测 API 3001。

集成到主测后本轮本身不强制重启；但如果下一刀接入真实 Prisma adapter 或改 Nest provider/路由，需要重启 API 3001，并验证：

1. `GET /api/v1/health` 返回 200。
2. 至少一个面试 read endpoint 返回预期 2xx 或结构化 4xx，例如 `GET /api/v1/enterprise/interviews` 或 `GET /api/v1/miniapp/interviews`。

### 未完成风险 / 下一刀建议

1. Schema 缺口是当前最大阻断：必须先设计并落 `applications`、`application_status_histories`、`interviews`、`interview_status_histories`、`application_leads`、follow-up 和 resume snapshot 字段。
2. 下一刀建议 `API-INTERVIEW-PRISMA-SCHEMA-01`：只做 schema/migration 设计与最小迁移，明确索引：`interviews.applicationId/status/updatedAt`、`applications.companyId/userId/status/updatedAt`、history 的 `createdAt desc`。
3. 再下一刀建议 `API-INTERVIEW-PRISMA-READ-ADAPTER-01`：用本轮 mapper 接 `PrismaService`，实现四个 scoped read repository port。
4. 写事务仍不要混入 read adapter：邀约/再次邀约/状态迁移需要单独 unit-of-work，避免 application、interview、history、lead 不一致。
5. RBAC/session 和 audit-log 仍待后续 foundation 任务；当前 scope 仍是临时 header。

### Git 状态

提交前 `git status --short --branch` 仅包含本轮允许文件：`apps/api` mapper/test 和本文档；完成 commit 后需保持 `feat/api-interview-prisma-adapter-20260702` worktree clean。

## 本轮交接：API-INTERVIEW-PERSISTENCE-PLAN-01（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-interview-persistence-plan-20260702`
- 基线：本地 `main` 的 `8b1a674 docs(lead): refresh integration status and dispatch`

说明：本地 `main` 不包含上一刀原始 commit hash `5939fb1`，但已包含面试动作/读接口等价代码；本轮从 `main` 引用切分支，未在 `main` 上写入。

本轮只改 `apps/api` 面试/简历线索 domain repository port、in-memory adapter、domain read path、contract test 和本文档；未改企业端、平台端、小程序页面，未改 shared-kernel DTO，未改 Prisma schema/migration，未改根依赖/lockfile，未推送。

### 生产化缺口梳理

当前面试 API 在 Prisma/RBAC/session 落地前的主要缺口：

1. Repository：此前面试读接口由 domain 调 `listInterviews()` 后逐条 `getApplicationById()` 拼装 application，容易把 in-memory 全量扫描语义误当生产查询语义。
2. 查询边界：企业端/小程序端的 company/user scope、status、keyword 过滤应在 repository/adapter 层形成明确 read model，方便 Prisma adapter 映射为 `where/include/orderBy/count`。
3. 写事务：邀约面试会同时更新 application 状态、写状态历史、创建 interview；投递创建会创建 application 与 lead。当前 port 还没有显式 transaction/unit-of-work，后续 Prisma adapter 必须补事务边界。
4. RBAC/session：BFF 仍使用临时 header scope；尚未接真实 session、账号主体、企业成员关系或权限码校验。
5. 审计日志：状态历史已写入业务记录，但尚未接 foundation audit-log / 操作日志表。

### 本轮最小切片

本轮优先补齐“面试 read model 的 repository 边界”，不做 Prisma migration：

1. 新增 `InterviewReadFilter`：`status?: InterviewStatus`、`keyword?: string`。
2. 新增 `InterviewReadModel`：`{ interview, application }`。
3. `ResumeLeadRepositoryPort` 新增 scoped read 方法：
   - `getEnterpriseInterviewReadModel(companyId, interviewId)`
   - `listEnterpriseInterviewReadModels(companyId, filter)`
   - `getCandidateInterviewReadModel(userId, interviewId)`
   - `listCandidateInterviewReadModels(userId, filter)`
4. API domain 的 `listEnterpriseInterviews` / `getEnterpriseInterviewDetail` / `listCandidateInterviews` / `getCandidateInterviewDetail` 改为调用 scoped repository read port。
5. status query 校验仍在 domain 层执行，只允许既有 `InterviewStatus` 九态。
6. in-memory repository 实现 scoped read model，用于保持现有测试和 dev 行为；后续 Prisma adapter 可直接实现这些 port。

### 公共底座判断

本轮命中公共底座 checklist：面试流程、状态历史、跨端 read model 生产化边界。

检查结论：

1. 不新增、不修改面试状态；继续使用 shared-kernel `InterviewStatus` 九态。
2. 不新增、不修改 API DTO；上一刀的 read/action DTO 继续有效。
3. 不在 controller/application service 添加状态机；状态校验和 scope 仍在 domain/repository 边界。
4. 本轮不更新 shared-kernel README，原因是共享契约未变；变更只在 API repository port 和 domain read path。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/applications/resume-lead.contracts.ts` | 新增 `InterviewReadFilter`、`InterviewReadModel` 和四个 scoped interview read repository port。 |
| `apps/api/src/modules/domain/applications/resume-lead.repository.ts` | in-memory adapter 实现企业端/小程序端 scoped interview read model 查询。 |
| `apps/api/src/modules/domain/applications/resume-lead.domain-service.ts` | 面试列表/详情 read path 改为调用 scoped repository port，移除 domain 层全量 interview 扫描拼装。 |
| `apps/api/test/resume-lead-contract.test.ts` | 增加持久化边界回归：fake repository 禁用 `listInterviews()`，确保面试 read path 使用 scoped repository query。 |
| `docs/tasks/api/task-handoff.md` | 记录本轮切片、缺口、验证和下一刀建议。 |

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/shared-kernel typecheck` | 通过；本轮未触碰 shared-kernel。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 先红后绿；红灯为 fake repository 阻断 `listInterviews()`，切到 scoped read port 后通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过；曾有未使用类型导入，已清理。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

### 服务状态

本轮修改 API domain/repository 运行时代码。当前在隔离 API worktree 收口，未重启主测 API 3001，避免影响其他端验收。

集成到主测后需要重启 API 3001，并验证：

1. `GET /api/v1/health` 返回 200。
2. 至少一个面试 read endpoint 返回预期 2xx 或结构化 4xx，例如 `GET /api/v1/enterprise/interviews` 或 `GET /api/v1/miniapp/interviews`。

### 未完成风险 / 下一刀建议

1. 下一刀建议 `API-INTERVIEW-PRISMA-ADAPTER-01`：在不改变 DTO 的前提下实现 interview read/write Prisma adapter，并补 repository mapper/type-test。
2. Prisma migration 风险：当前 schema 是否已有完整 `applications`、`interviews`、`interview_status_history`、`application_status_history`、`application_leads` 字段需单独核对；本轮未改 schema，避免把迁移风险混入 port 边界切片。
3. 写事务仍待补：邀约/再次邀约/状态迁移需要显式 transaction port 或 unit-of-work，避免 application、interview、history、lead 状态不一致。
4. RBAC/session 待补：临时 header 后续应替换为 foundation auth/session + enterprise membership + `enterprise.interview.view/update/create` 权限校验。
5. 审计日志待补：状态历史不是完整操作审计，后续要接 foundation audit-log。

### Git 状态

提交前 `git status --short --branch` 应仅包含本轮允许文件：`apps/api` domain repository/domain service/test 和本文档。

## 本轮交接：INTERVIEW-READ-API-01（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-interview-read-20260702`
- 基线：`393ba16 feat(api): expose interview action endpoints`

本轮只改 `apps/api` 面试 read BFF/domain/repository/mapper/test、`packages/shared-kernel` 面试 read DTO/type-test 和本文档；未改企业端、平台端、小程序页面，未改 Prisma schema/migration，未改根依赖/lockfile，未推送。

### API 路径与 Scope

企业端新增面试读接口：

1. `GET /api/v1/enterprise/interviews`
   - Query：`status?`、`keyword?`、`page?`、`pageSize?`
2. `GET /api/v1/enterprise/interviews/:interviewId`

企业端 scope 继续沿用临时 header：

- `x-enterprise-session-company-id`
- `x-enterprise-session-account-id`

小程序端新增面试读接口：

1. `GET /api/v1/miniapp/interviews`
   - Query：`status?`、`keyword?`、`page?`、`pageSize?`
2. `GET /api/v1/miniapp/interviews/:interviewId`

小程序端 scope 继续沿用临时 header：

- `x-miniapp-session-user-id`

scope 过滤规则：

1. 企业端列表/详情只能读取本企业 application 关联的 interview。
2. 小程序列表/详情只能读取当前求职者 application 关联的 interview。
3. 跨 scope 或不存在统一映射为 Nest `NotFoundException`。

### DTO 与返回

shared-kernel 新增面试 read 契约：

1. `InterviewReadQueryDto`
2. `EnterpriseInterviewQueryDto`
3. `MiniappInterviewQueryDto`
4. `InterviewReadBaseDto`
5. `EnterpriseInterviewListItemDto`
6. `EnterpriseInterviewDetailDto`
7. `MiniappInterviewListItemDto`
8. `MiniappInterviewDetailDto`

字段包含：

1. 面试基础：`interviewId`、`applicationId`、`status`、`statusHistory`、`interviewTime`、`interviewMethod`、`interviewAddress`、`contactName`、`contactMobile`、`remark`、`createdAt`、`updatedAt`。
2. 兼容/前端易读别名：`scheduledAt`、`contactMethod`、`addressOrLink`、`contactPhone`。
3. 关联信息：`job`、`company`。
4. 企业端额外返回 `candidate`；企业详情额外返回脱敏 `resumeSnapshot`。

分页 shape 沿用现有 `PageResponseDto<T>`：`{ items, pagination: { page, pageSize, totalItems, totalPages } }`。

### 状态与校验

本轮不新增面试状态，不修改 transition policy，只消费公共底座既有九态：

```text
pending_confirmation
accepted
rejected
cancelled
expired
pending_interview
completed
passed
not_passed
```

`status` query 在 API domain 层校验，只允许上述 `InterviewStatus`；非法值例如 `no_show` 映射为 Nest `BadRequestException`，不返回 500。

keyword 只做 in-memory 最小过滤，当前匹配：

1. `interviewId`
2. `applicationId`
3. 职位名
4. 企业名
5. 候选人姓名/手机号
6. 面试方式、地址、联系人、联系电话、备注

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `packages/shared-kernel/src/contracts/index.ts` | 新增面试 read query/list/detail DTO。 |
| `packages/shared-kernel/type-tests/resume-lead-contracts.typecheck.ts` | 增加企业端/小程序端面试 read DTO 与分页 type-test。 |
| `apps/api/src/modules/domain/applications/resume-lead.contracts.ts` | repository port 增加 `listInterviews()`。 |
| `apps/api/src/modules/domain/applications/resume-lead.repository.ts` | in-memory repository 增加跨 application 面试列表。 |
| `apps/api/src/modules/domain/applications/resume-lead.domain-service.ts` | 增加企业端/小程序端面试列表/详情 read domain，集中做 scope、分页、keyword 和 status 校验。 |
| `apps/api/src/modules/apps/resume-lead.mapper.ts` | 增加企业端/小程序端面试 read mapper，企业端保持候选人和简历脱敏。 |
| `apps/api/src/modules/apps/enterprise/interviews/*` | 增加企业端面试列表/详情 GET controller/application-service/dto。 |
| `apps/api/src/modules/apps/miniapp/interviews/*` | 增加小程序端面试列表/详情 GET controller/application-service/dto。 |
| `apps/api/test/resume-lead-contract.test.ts` | 增加 read contract 回归，覆盖企业/小程序列表详情、status 非法 4xx、跨 scope 404 和脱敏。 |

### 公共底座判断

本轮命中公共底座 checklist：跨端面试 DTO、查询参数、接口响应结构。

已同步：

1. 面试 read DTO 和 query DTO 进入 `packages/shared-kernel`。
2. API domain 继续复用既有 `InterviewStatus` 九态和 repository/domain 边界。
3. controller/application service 只做入参、scope、错误映射，不新增状态机。

未更新公共底座架构文档，原因：本轮没有改变依赖方向或模块边界，只是在既有 shared-kernel contracts 与 API BFF/domain 下补 read model。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/shared-kernel typecheck` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel lint` | 通过；曾因空接口 DTO 触发 lint，已改为 type alias 后通过。 |
| `pnpm --filter @nuanyi/shared-kernel build` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 先红后绿；红灯为 `enterpriseController.list is not a function`，补 read endpoint 后通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

### 服务状态

本轮修改 API controller/application/domain/repository/mapper 运行时代码。当前在隔离 API worktree 收口，未重启主测 API 3001，避免影响其他端验收。

集成到主测后需要重启 API 3001，并验证：

1. `GET /api/v1/health` 返回 200。
2. 至少一个 read endpoint 返回预期 2xx 或结构化 4xx，例如 `GET /api/v1/enterprise/interviews` 或 `GET /api/v1/miniapp/interviews`。

### 未完成风险 / 下一刀建议

1. 当前仍是 in-memory repository；API 重启会丢面试记录和状态历史，正式持久化需后续 Prisma 任务。
2. 当前 scope 仍是临时 header，未接真实登录态/RBAC/按钮权限。
3. keyword 过滤是 MVP 内存过滤，未接数据库索引或复杂搜索。
4. 平台端/系统超时 read 或 admin 面试管理入口未在本刀实现。
5. 企业端/小程序端页面尚未接入这些 read endpoint，需后续端侧联调。

### Git 状态

提交前 `git status --short --branch` 应仅包含本轮允许文件：`apps/api` 面试 BFF/domain/repository/mapper/test、`packages/shared-kernel` 契约/type-test、本文档。

## 本轮交接：INTERVIEW-ACTIONS-API-01（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-interview-actions-20260702`
- 基线：`2dcdd87 feat(api): add interview state machine foundation`

本轮只改 `apps/api` 面试动作 BFF/domain/mapper/test、`packages/shared-kernel` 面试动作 DTO/type-test 和本文档；未改企业端、平台端、小程序页面，未改 Prisma schema/migration，未改根依赖/lockfile，未推送。

### API 路径与 Scope

企业端新增面试动作 API：

1. `POST /api/v1/enterprise/interviews/:interviewId/actions/cancel`
2. `POST /api/v1/enterprise/interviews/:interviewId/actions/mark-pending-interview`
3. `POST /api/v1/enterprise/interviews/:interviewId/actions/complete`
4. `POST /api/v1/enterprise/interviews/:interviewId/actions/mark-passed`
5. `POST /api/v1/enterprise/interviews/:interviewId/actions/mark-not-passed`
6. `POST /api/v1/enterprise/interviews/:interviewId/actions/reinvite`

企业端 scope 继续沿用临时 header：

- `x-enterprise-session-company-id`
- `x-enterprise-session-account-id`

小程序端新增面试动作 API：

1. `POST /api/v1/miniapp/interviews/:interviewId/actions/accept`
2. `POST /api/v1/miniapp/interviews/:interviewId/actions/reject`

小程序端 scope 继续沿用临时 header：

- `x-miniapp-session-user-id`

本刀没有新增平台/系统超时 HTTP 入口；`pending_confirmation -> expired` 仍由 domain transition policy 承载，后续可接系统任务或平台操作入口。

### 契约与返回

shared-kernel 新增最小动作 DTO：

1. `InterviewActionRequestDto`：`remark?: string`、`scheduledAt?: string`、`contactMethod?: string`。
2. `InterviewActionResultDto`：返回最新 `interview`。

企业再次邀约继续复用 `ReinviteEnterpriseApplicationInterviewResultDto`，返回 `previousInterview` 和新建的 `interview`。

controller 返回统一 `ok(...)` 包装；application service 负责 scope 与错误映射：

1. 找不到面试、跨企业操作、跨小程序用户操作统一映射为 Nest `NotFoundException`。
2. 非法状态迁移、非法再次邀约、缺失 scope 等业务错误映射为 Nest `BadRequestException`。
3. 状态机仍由 `ResumeLeadDomainService` 调用 shared-kernel policy 判断，controller 不散落状态迁移规则。

### 状态迁移

面试状态仍沿用公共底座九态：

```text
pending_confirmation
accepted
rejected
cancelled
expired
pending_interview
completed
passed
not_passed
```

本轮没有新增 `no_show`/已爽约。

HTTP 动作对应迁移：

1. 小程序 `accept`：`pending_confirmation -> accepted`，历史 `sourceType='candidate'`。
2. 小程序 `reject`：`pending_confirmation -> rejected`，历史 `sourceType='candidate'`。
3. 企业 `cancel`：按 policy 支持 `pending_confirmation | accepted | pending_interview -> cancelled`。
4. 企业 `mark-pending-interview`：`accepted -> pending_interview`。
5. 企业 `complete`：`pending_interview -> completed`。
6. 企业 `mark-passed`：`completed -> passed`。
7. 企业 `mark-not-passed`：`completed -> not_passed`。
8. 企业 `reinvite`：仅允许 `rejected | expired | cancelled | passed | not_passed` 发起新面试记录，新记录回 `pending_confirmation`。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `packages/shared-kernel/src/contracts/index.ts` | 新增 `InterviewActionRequestDto`、`InterviewActionResultDto`。 |
| `packages/shared-kernel/type-tests/resume-lead-contracts.typecheck.ts` | 增加面试动作请求/结果 DTO type-test。 |
| `apps/api/src/modules/domain/applications/resume-lead.domain-service.ts` | 增加小程序候选人 scope 的 `transitionCandidateInterview`，校验 interview 背后的 application 归属。 |
| `apps/api/src/modules/apps/resume-lead.mapper.ts` | 增加面试动作结果和再次邀约结果 mapper。 |
| `apps/api/src/modules/apps/enterprise/interviews/*` | 新增企业端面试动作 controller/application-service/dto。 |
| `apps/api/src/modules/apps/miniapp/interviews/*` | 新增小程序端面试接受/拒绝 controller/application-service/dto。 |
| `apps/api/src/modules/apps/enterprise-bff/enterprise-bff.module.ts` | 注册企业面试动作 controller/provider。 |
| `apps/api/src/modules/apps/miniapp-bff/miniapp-bff.module.ts` | 注册小程序面试动作 controller/provider。 |
| `apps/api/test/resume-lead-contract.test.ts` | 增加 HTTP contract 回归，覆盖 accept/reject/cancel/complete/pass/not_pass/reinvite、非法迁移和跨 scope 拒绝。 |

### 公共底座判断

本轮命中公共底座 checklist：面试状态、跨端 DTO、状态历史、流程入口。

已同步：

1. 稳定状态和 transition policy 继续复用 `packages/shared-kernel`。
2. 面试动作请求/响应 DTO 进入 `packages/shared-kernel`。
3. 真实写入集中在 API domain service，controller/application service 只做入参、scope、错误映射。

未更新公共底座架构文档，原因：本轮没有改变模块边界，只是在已有 shared-kernel contracts 与 API BFF/domain 下补 HTTP 入口。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/shared-kernel typecheck` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel lint` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel build` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 通过，覆盖 accept/reject/cancel/complete/pass/not_pass/reinvite、非法迁移和跨 scope 拒绝。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

### 服务状态

本轮修改 API controller/application/domain/mapper 运行时代码。当前在隔离 API worktree 收口，未重启主测 API 3001，避免影响其他端验收。

集成到主测后需要重启 API 3001，并验证：

1. `GET /api/v1/health` 返回 200。
2. 至少一个目标 endpoint 返回预期 2xx 或结构化 4xx，例如 `POST /api/v1/miniapp/interviews/:interviewId/actions/accept` 或 `POST /api/v1/enterprise/interviews/:interviewId/actions/cancel`。

### 未完成风险 / 下一刀建议

1. 当前仍是 in-memory repository；API 重启会丢面试记录和状态历史，正式持久化需后续 Prisma 任务。
2. 当前 scope 仍是临时 header，未接真实登录态/RBAC/按钮权限。
3. 本刀没有实现平台/系统超时 endpoint、定时器、消息、通知、待办。
4. 当前错误映射为 Nest 4xx 类型，尚未接全局统一错误码；若前端需要稳定错误 code，建议后续补 `INTERVIEW-ERROR-MAPPER-01`。
5. 企业端/小程序端页面尚未接入这些 endpoint，需后续端侧联调。

### Git 状态

提交前 `git status --short --branch` 应仅包含本轮允许文件：`apps/api` 面试 BFF/domain/mapper/test、`packages/shared-kernel` 契约/type-test、本文档。

## 本轮交接：INTERVIEW-DOMAIN-FLOW-01 第一刀（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-interview-domain-flow-20260702`
- 基线：本地 `main` 已包含 `7ca4ec4 feat(api): add enterprise application actions`。

本轮只改 `packages/shared-kernel`、`apps/api` 面试/简历线索 domain 与测试、本文档；未改企业端、平台端、小程序页面，未改 Prisma schema/migration，未改根依赖/lockfile，未推送。

### 状态机与 Transition Policy

面试状态独立于简历匹配状态，继续使用公共底座 `InterviewStatus` 九态：

```text
pending_confirmation
accepted
rejected
cancelled
expired
pending_interview
completed
passed
not_passed
```

本轮没有新增 `no_show`，也没有把爽约做成状态。

shared-kernel 新增面试 transition helper：

1. `getInterviewTransitionTargets(status)`
2. `canTransitionInterviewStatus(fromStatus, toStatus)`
3. `canReinviteFromInterviewStatus(status)`

当前 policy：

1. `pending_confirmation -> accepted | rejected | expired | cancelled`
2. `accepted -> pending_interview | cancelled`
3. `pending_interview -> completed | cancelled`
4. `completed -> passed | not_passed`
5. `rejected | expired | cancelled | passed | not_passed` 允许再次发起新一轮面试邀约，新记录回到 `pending_confirmation`

### API Domain Foundation

本轮没有新增 HTTP endpoint；下一刀再暴露企业端/小程序/平台端需要的面试动作 API。

API domain 已补：

1. `ApplicationInterviewRecord.status` 从只允许 `pending_confirmation` 扩为完整 `InterviewStatus`。
2. `ApplicationInterviewRecord.statusHistory` 记录面试状态历史。
3. in-memory repository 新增 `getInterviewById`、`listInterviewsByApplicationId`。
4. `inviteEnterpriseApplicationInterview` 创建面试时写入初始 `pending_confirmation` 历史。
5. `transitionInterview(scope, interviewId, { status, remark })` 按 shared-kernel policy 校验并写入状态历史。
6. `reinviteEnterpriseApplicationInterview(scope, interviewId, input)` 只允许从 `rejected/expired/cancelled/passed/not_passed` 发起新面试记录。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `packages/shared-kernel/src/contracts/index.ts` | 新增面试 transition policy/helper、`InterviewStatusHistoryDto`、`TransitionInterviewRequestDto`、`ReinviteEnterpriseApplicationInterviewResultDto`；面试 DTO 状态扩为完整 `InterviewStatus`。 |
| `packages/shared-kernel/type-tests/resume-lead-contracts.typecheck.ts` | 增加面试 transition helper、再次邀约结果、`no_show` 禁入 type-test。 |
| `packages/shared-kernel/README.md` | 记录面试状态机第一刀共享 policy helper。 |
| `apps/api/src/modules/domain/applications/resume-lead.contracts.ts` | 增加 `InterviewStatusHistoryRecord`，扩展面试记录状态和 repository port。 |
| `apps/api/src/modules/domain/applications/resume-lead.repository.ts` | 增加 in-memory 面试查询能力。 |
| `apps/api/src/modules/domain/applications/resume-lead.domain-service.ts` | 增加面试 transition/reinvite domain 写入口、状态历史写入和再次邀约 ID 防撞。 |
| `apps/api/test/resume-lead-contract.test.ts` | 增加面试状态机回归，覆盖合法/非法迁移和再次邀约路径。 |

### 公共底座判断

本轮命中公共底座 checklist：修改面试状态迁移、跨端 DTO、状态历史和共享 policy。

已同步：

1. 稳定状态仍复用 `packages/shared-kernel/src/status/interview.ts`。
2. 展示 meta 已存在且无 `no_show`，本轮未新增爽约状态。
3. transition policy 和 DTO 进入 `packages/shared-kernel`。
4. 真实写入集中在 API domain service，controller 未散落状态机。

未更新公共底座架构文档，原因：本轮没有改变依赖方向或模块边界，只是在既有 shared-kernel/contracts 和 API domain 下补面试状态机第一刀。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/shared-kernel typecheck` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel lint` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel build` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 先红后绿；红灯为面试记录缺 `statusHistory`/transition/reinvite 能力，修复后通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

### 服务状态

本轮修改 API domain runtime 和 shared-kernel DTO/policy，但没有新增 HTTP endpoint。集成到主测环境后建议重启 API 3001，避免运行中的 in-memory service 仍使用旧 domain 代码。

当前在隔离 API worktree 完成验证，未重启主测 API，避免影响其他端正在验收的服务。下一刀若新增面试 action endpoint，再同步验证 `/api/v1/health` 和目标接口。

### 未完成风险 / 下一刀建议

1. 当前仍是 in-memory repository；API 重启会丢面试记录和状态历史，正式持久化需后续 Prisma 任务。
2. 本轮 transition source 暂按企业侧 operator 写入；求职者接受/拒绝、系统超时、平台代录应在下一刀按入口拆 `sourceType`。
3. 本轮没有新增 HTTP endpoint；下一刀建议补最小 API：接受/拒绝/取消/超时/进入待面试/完成/录入通过或暂未通过/再次邀约。
4. 当前未做消息、通知、待办、定时器；`accepted -> pending_interview` 的触发仅体现在 domain policy。
5. 统一错误码和结构化 4xx 仍需后续错误 mapper 收口。

### Git 状态

提交前 `git status --short --branch` 应仅包含本轮允许文件：`packages/shared-kernel` 契约/type-test/README、`apps/api` domain/repository/test、本文档。

## 本轮交接：ENTERPRISE-APPLICATION-ACTIONS-API-01（2026-07-02）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-enterprise-application-actions-20260702`
- 基线：本地 `main` 的 `f109e72 docs: track componentization roadmap`。

本轮只改 `apps/api`、`packages/shared-kernel` 契约/type-test 和本文档；未改企业端、平台端、小程序页面，未改 Prisma schema/migration，未改根依赖/lockfile，未推送。

### API 路径与契约

新增企业端“收到的简历”动作 API：

1. `POST /api/v1/enterprise/applications/:applicationId/actions/mark-suitable`
2. `POST /api/v1/enterprise/applications/:applicationId/actions/mark-not-suitable`
3. `POST /api/v1/enterprise/applications/:applicationId/actions/invite-interview`

请求仍沿用企业端临时 scope header：

- `x-enterprise-session-company-id`
- `x-enterprise-session-account-id`

shared-kernel 新增/补齐：

1. `EnterpriseApplicationActionCode`：`mark_suitable`、`mark_not_suitable`、`invite_interview`。
2. `EnterpriseApplicationAvailableActionDto` 和 `getEnterpriseApplicationAvailableActions(status)`。
3. `MarkEnterpriseApplicationSuitableRequestDto`、`MarkEnterpriseApplicationNotSuitableRequestDto`、`InviteEnterpriseApplicationInterviewRequestDto`。
4. `EnterpriseApplicationActionResultDto` 和最小 `EnterpriseApplicationInterviewDto`。
5. `EnterpriseApplicationListItemDto` / `EnterpriseApplicationDetailDto` 增加 `availableActions`。

返回策略：

1. `GET /api/v1/enterprise/applications` 和 `GET /api/v1/enterprise/applications/:applicationId` 返回正式 `availableActions`，企业端不需要本地猜按钮。
2. 三个动作 endpoint 返回动作后的 detail shape；`invite-interview` 额外返回 `interview`。
3. 不存在的 application 映射为 Nest `404`；当前状态不可执行动作映射为 Nest `400`。

### 状态迁移

简历匹配状态新写入只使用公共底座状态：

1. `mark_suitable`：`submitted` / `viewed` / legacy `continue_processing` -> `suitable_pending_invite`，写 `statusHistory`，`statusSource='enterprise'`，`sourceOperator=accountId`。
2. `mark_not_suitable`：`submitted` / `viewed` / legacy `continue_processing` / `suitable_pending_invite` -> `not_suitable`，写 `statusHistory`。
3. `invite_interview`：仅 `suitable_pending_invite` -> `interview_invited`，写 `statusHistory`，创建最小面试记录 `status=pending_confirmation`。
4. `not_suitable`、`cancelled`、`interview_invited` 禁用所有企业动作。

兼容说明：

1. `continue_processing` 不再作为新写入目标，仅作为历史读值允许迁移到新状态。
2. 面试详细确认、接受、拒绝、完成等流转不在本刀实现，留给 `INTERVIEW-DOMAIN-FLOW-01`。
3. 企业动作会同步 in-memory lead 的 `applicationStatus`，避免平台线索池继续看到旧简历匹配状态。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `packages/shared-kernel/src/contracts/index.ts` | 新增企业动作 code、availableActions helper、动作请求 DTO、动作结果 DTO 和最小面试 DTO。 |
| `packages/shared-kernel/type-tests/resume-lead-contracts.typecheck.ts` | 增加企业动作契约、availableActions helper、邀约面试结果 type-test。 |
| `apps/api/src/modules/domain/applications/resume-lead.contracts.ts` | 增加 in-memory `ApplicationInterviewRecord` 和 repository port `saveInterview`。 |
| `apps/api/src/modules/domain/applications/resume-lead.repository.ts` | 增加 in-memory interviews map。 |
| `apps/api/src/modules/domain/applications/resume-lead.domain-service.ts` | 新增三条企业动作 domain 写入口，集中处理状态迁移、历史记录、最小面试创建和 lead applicationStatus 同步。 |
| `apps/api/src/modules/apps/resume-lead.mapper.ts` | 企业列表/详情返回 `availableActions`；动作结果可返回 `interview`。 |
| `apps/api/src/modules/apps/enterprise/applications/*` | 新增三个动作 POST controller/application service，并把业务错误映射为 4xx。 |
| `apps/api/test/resume-lead-contract.test.ts` | 增加动作契约回归：availableActions、合适/不合适/邀约迁移、最小面试状态、不可执行动作、legacy `continue_processing` 不再新写入。 |

### 公共底座判断

本轮命中公共底座 checklist：修改简历匹配状态动作、跨端 DTO、状态动作展示元信息。

已同步：

1. 稳定动作 code、DTO 和可用性 helper 进入 `packages/shared-kernel`。
2. 状态迁移集中在 API domain service，controller 不散落状态机。
3. `InterviewStatus.PendingConfirmation` 复用现有公共底座面试状态。

未更新公共底座架构文档，原因：本轮没有改变公共底座模块边界，只是在既有 shared-kernel/contracts 下补企业动作契约。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/shared-kernel typecheck` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel lint` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel build` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 先红后绿；红灯为企业列表缺 `availableActions`，修复后通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

### 服务状态

本轮修改 API controller/application/domain/mapper 运行时代码，集成到主测环境后需要重启 API 3001。

当前在隔离 API worktree 完成验证，未重启主测 API，避免影响其他端正在验收的服务。集成后建议验证：

1. `GET /api/v1/health` 返回 200。
2. `GET /api/v1/enterprise/applications` 返回 `availableActions`。
3. 依次调用 `mark-suitable`、`invite-interview`，确认状态为 `suitable_pending_invite -> interview_invited`，且邀约返回 `interview.status=pending_confirmation`。

### 未完成风险

1. 当前仍是 in-memory demo repository；API 重启会丢动作写入和最小面试记录，正式持久化需后续 Prisma 任务。
2. 当前只做企业动作最小 4xx 映射，尚未接统一错误码和全局异常 shape；如需前端精确文案，后续补 `RESUME-LEAD-ERROR-MAPPER-01`。
3. 当前企业 scope 仍是临时 header，未接真实 RBAC/按钮权限码。
4. 面试邀约只创建 `pending_confirmation` 最小记录；完整面试状态机、通知、时间地点校验留给 `INTERVIEW-DOMAIN-FLOW-01`。

### Git 状态

提交前 `git status --short --branch` 应仅包含本轮允许文件：`apps/api` 企业应用/简历线索 domain 与测试、`packages/shared-kernel` 契约/type-test、本文档。

## 本轮交接：FIELD-DICTIONARY-RESUME-SYNC-RULE-01（2026-07-01）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`docs/field-dictionary-resume-sync-rule-20260701`
- 基线：本地 `main` 的 `8444681 merge: fix enterprise legacy application status rendering`。

本轮只改 `packages/shared-kernel`、`apps/api` 里简历 demo/type-test 相关口径、字段字典文档、组长同步协议和本文档；未改企业端、平台端、小程序页面，未改 Prisma schema/migration，未改根依赖/lockfile，未推送。

### 源头结论

求职者简历最高学历源头已经统一为：

```text
初中及以下
中专/中技
高中
大专
本科
硕士
博士
```

求职者简历工作年限源头已经统一为：

```text
应届生
1年以内
1-3年
3-5年
5-10年
10年以上
```

同步规则：

1. `packages/shared-kernel` 是三端消费源头，导出 `resumeEducationOptions`、`ResumeEducation`、`resumeWorkYearsOptions`、`ResumeWorkYears`、`resumeFieldLabels`。
2. `ResumeBasicInfoDto.highestEducation`、`ResumeSummaryDto.highestEducation` 使用 `ResumeEducation`。
3. `ResumeBasicInfoDto.workYears`、`ResumeSummaryDto.workYears` 使用 `ResumeWorkYears`。
4. 企业端简历管理筛选应发送 `resumeEducation` / `resumeExperience`，值来自 shared-kernel；旧兼容 query `education` / `experience` 可继续由 adapter 同步发送，但语义仍是简历字段。
5. “全部”只能通过空 query、清空选择或 UI placeholder 表达；“不限”不属于求职者简历学历/工作年限业务枚举，不能写入 mock、DTO、query 或页面 option。
6. 职位“学历要求/经验要求”和简历“最高学历/工作年限”是不同上下文，不得复用职位筛选枚举。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `packages/shared-kernel/src/enums/resume.ts` | 新增求职者简历学历/工作年限枚举源头和 `resumeFieldLabels`。 |
| `packages/shared-kernel/src/enums/index.ts` | 导出简历字典。 |
| `packages/shared-kernel/src/contracts/index.ts` | `ResumeBasicInfoDto`、`ResumeSummaryDto` 的学历/工作年限字段使用 shared-kernel 字典类型；企业投递查询的 `resumeEducation` / `resumeExperience` 标明简历字典语义。 |
| `packages/shared-kernel/type-tests/resume-lead-contracts.typecheck.ts` | 增加合法值、字段 label 和“简历学历/经验不包含不限”的 type-test。 |
| `packages/shared-kernel/README.md` | 记录简历字典导出、筛选空 query 规则和职位要求字段不得复用为简历筛选枚举。 |
| `apps/api/src/modules/domain/applications/resume-lead.repository.ts` | in-memory 简历 demo 工作年限从散值 `3年/4年/5年/1年` 归一到 shared-kernel 枚举桶。 |
| `apps/api/test/resume-lead-contract.test.ts` | 企业投递筛选回归从 `3年` 改为 `3-5年`。 |
| `docs/prd/2026-06-26-业务对象字段字典.md` | 显式写清求职者最高学历、工作年限枚举值和“全部/不限”禁入简历业务枚举。 |
| `docs/prd/2026-06-26-三端页面字段清单.md` | 补企业端简历列表筛选字段和跨端简历筛选字段说明。 |
| `docs/lead/field-dictionary-sync-protocol.md` | 新增可复用字段字典同步协议。 |

### 规范文档

新增文档：

- `docs/lead/field-dictionary-sync-protocol.md`

该文档覆盖：

1. 字段字典更新后谁负责源头。
2. 字段字典、shared-kernel、API、前端 adapter、页面的同步顺序。
3. 字段中文名同步规则。
4. 枚举同步规则。
5. 前端禁止硬编码规则。
6. handoff 必填项。
7. 巡检与静态守卫建议。

### 公共底座判断

本轮命中公共底座 checklist：修改跨端共享字典枚举、DTO 字段类型和字段中文名源头。

已同步：

1. 稳定枚举和字段 label 进入 `packages/shared-kernel`。
2. 字段字典和三端字段清单补齐说明。
3. API demo/test 归一到 shared-kernel 枚举桶。

未更新公共底座架构文档，原因：本轮没有改变依赖方向或模块边界；新增的是字段字典同步协议和具体简历字段源头。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/shared-kernel typecheck` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel lint` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel build` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

### 服务状态

本轮主要是 shared-kernel 类型/字典、API demo/test 口径和文档；没有新增/修改 API controller、运行时路由、环境变量或构建配置。若只集成本提交，无需单独重启 API 服务；后续若企业端按新字典改 adapter 并集成到主测，再按前端/API 运行时代码改动判断是否重启。

### 未完成风险

1. 企业端简历管理页面当前仍存在页面/adapter 内硬编码旧选项，需要后续 `RESUME-DICTIONARY-ADAPTER-SYNC-01` 修复；本轮按边界未改企业端。
2. API 当前对简历保存和查询参数尚未做枚举 4xx 校验；`API-ENUM-VALIDATION-01` 可后续补结构化错误。
3. 职位“学历要求/经验要求”仍是 string 口径，和简历字段已在文档中切分上下文；后续若职位要求也要收口，应单独定义职位要求枚举。

### Git 状态

提交前 `git status --short --branch` 应仅包含本轮允许文件：`packages/shared-kernel`、`apps/api` 简历 demo/test、字段字典文档、`docs/lead/field-dictionary-sync-protocol.md` 和本文档。

## 本轮追加交接：RESUME-APPLICATION-CREATE-01 / 投递线索池状态机同步（2026-07-01）

### 基线与边界

本轮继续在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-resume-application-create-20260701`
- 基线：当前分支已有 `a0ddca7 feat(api): add miniapp application creation`。

本轮只改 `apps/api`、`packages/shared-kernel` 必要契约/type-test/README 和本文档；未改企业端、平台端、小程序页面，未改 Prisma schema/migration，未改根依赖/lockfile，未推送。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `packages/shared-kernel/src/status/lead.ts` | 新增投递线索池 MVP 主状态：`pending_assignment`、`pending_follow`、`following`、`completed`。 |
| `packages/shared-kernel/src/meta/index.ts` | 补四态中文 meta；旧 `new/contacted_user/user_unreachable/user_confirmed_need/user_not_looking/waiting_company/company_timeout/invite_timeout/company_urged/company_feedback_received/status_overridden/done/next_follow_scheduled/risk_flagged` 标注为 legacy 兼容说明，不作为新写入主状态。 |
| `packages/shared-kernel/src/contracts/index.ts` | 小程序投递创建返回 `leadStatus: pending_assignment`；平台线索列表/详情新增 `source`、`statusStartedAt`、`statusDurationDays`、`assignedTo`、`completionReason`、`followUpRecords`，并新增 assign/follow/complete 请求 DTO。 |
| `packages/shared-kernel/type-tests/*`、`packages/shared-kernel/README.md` | 更新 type-test 与 README，锁住新四态、SLA 展示字段、完单原因独立字段和 legacy 策略。 |
| `apps/api/src/modules/domain/applications/*` | 创建投递线索时写 `source='candidate_apply'`、`leadStatus=pending_assignment`、`statusStartedAt`；新增 domain 写入口：assign/reassign -> `pending_follow`，follow -> `following` 并追加跟进记录，complete -> `completed` 并记录 `completionReason`。 |
| `apps/api/src/modules/apps/admin/application-leads/*` | 增加平台线索动作 API：`POST /api/v1/admin/application-leads/:leadId/assign`、`POST /api/v1/admin/application-leads/:leadId/follow-records`、`POST /api/v1/admin/application-leads/:leadId/complete`。 |
| `apps/api/src/modules/apps/resume-lead.mapper.ts` | 列表/详情返回 `applicationStatus`、`leadStatus`、`statusStartedAt`、`statusDurationDays`、`assignedTo`、`followUpRecords`、`completionReason`；保留 `assignedStaffId`、`followRecords` 兼容旧消费者。 |
| `apps/api/test/resume-lead-contract.test.ts` | 增加/更新回归：投递创建生成 `pending_assignment` 线索；列表和详情包含 SLA 展示字段；assign/reassign/follow/multiple follow/complete 状态机动作符合最新口径。 |

### API 和状态口径

投递线索池 MVP 主状态：

1. `pending_assignment`：待分配，新投递/后续企业邀约线索的初始状态。
2. `pending_follow`：待跟进，分配或再次分配后进入。
3. `following`：跟进中，录入第一条跟进内容后进入；后续多次跟进保持该状态。
4. `completed`：已完单，点击完单并选择完单原因后进入，原因存 `completionReason`。

字段和兼容：

1. 小程序 `POST /api/v1/miniapp/applications` 成功后 `leadStatus` 从旧 `new` 改为 `pending_assignment`。
2. 平台线索列表/详情同时返回 `applicationStatus`（简历匹配状态）和 `leadStatus`（线索池主状态）。
3. SLA 只作为展示规则：API 返回 `statusStartedAt` 和 `statusDurationDays`，前端可按 `applicationStatus in submitted/viewed && statusDurationDays > 2` 标红；API 不新增超时状态，不写回 `applications.status`。
4. `source` 当前写入 `candidate_apply`，契约已预留 `enterprise_invite`；本刀不实现企业邀约入口。
5. `completionReason` 独立字段存储；`LEAD-COMPLETION-REASON-DISPLAY-01` 再做“已完单-已匹配成功/取消匹配”等展示拼接。
6. 旧投递线索状态仍保留在 shared-kernel enum/meta 里，避免旧消费者编译/展示崩掉；API 新写入不再使用这些 legacy 状态。

### 公共底座判断

本轮命中公共底座 checklist：新增/修改线索状态、投递线索流程、跨端 DTO、状态展示元信息。

已同步：

1. 稳定状态和 DTO 进入 `packages/shared-kernel`。
2. 状态迁移集中在 API domain service，controller 不散落状态机。
3. SLA 超时没有写成状态；联系成功/失败没有写成 MVP 主状态。

未更新公共底座架构文档，原因：本轮改变的是投递线索池状态枚举和契约细节，没有改变公共底座依赖方向或模块边界。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/shared-kernel typecheck` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel lint` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel build` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 先红后绿；红灯为创建投递仍返回旧 `new`，修复后通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

### 服务状态

本轮修改 API controller/application/domain/mapper 运行时代码，集成到主测环境后需要重启 API 服务。

当前在隔离 API worktree 完成验证，未重启主测 API，避免影响其他端正在验收的服务。集成后建议验证：

1. `GET /api/v1/health` 返回 200。
2. `POST /api/v1/miniapp/applications` 创建成功后返回 `leadStatus=pending_assignment`。
3. `GET /api/v1/admin/application-leads` 返回 `statusStartedAt/statusDurationDays/source` 等新字段。
4. 依次调用平台线索 assign/follow/complete API，确认状态为 `pending_follow -> following -> completed`。

### 未完成风险

1. 当前仍是 in-memory demo repository；API 重启会丢新增投递、线索动作和跟进记录，正式持久化需 `RESUME-LEAD-PRISMA-01`。
2. 当前 action 错误仍走普通 Error/Nest 默认映射；统一结构化 4xx 仍需 `RESUME-LEAD-ERROR-MAPPER-01`。
3. 当前 admin scope 仍是临时 `x-admin-session-account-id` header；正式 RBAC/权限码校验未接入。
4. `source='enterprise_invite'` 仅在契约/domain record 预留，企业邀约入口未实现。
5. 未接操作日志/待办/消息；assign/follow/complete 后续应写操作日志并按业务事件生成待办/消息。

### Git 状态

提交前 `git status --short --branch`：

```text
## feat/api-resume-application-create-20260701
 M apps/api/src/modules/apps/admin/application-leads/application-lead.application-service.ts
 M apps/api/src/modules/apps/admin/application-leads/application-lead.controller.ts
 M apps/api/src/modules/apps/admin/application-leads/application-lead.dto.ts
 M apps/api/src/modules/apps/miniapp/applications/application.application-service.ts
 M apps/api/src/modules/apps/resume-lead.mapper.ts
 M apps/api/src/modules/domain/applications/resume-lead.contracts.ts
 M apps/api/src/modules/domain/applications/resume-lead.domain-service.ts
 M apps/api/src/modules/domain/applications/resume-lead.repository.ts
 M apps/api/test/resume-lead-contract.test.ts
 M packages/shared-kernel/README.md
 M packages/shared-kernel/src/contracts/index.ts
 M packages/shared-kernel/src/meta/index.ts
 M packages/shared-kernel/src/status/lead.ts
 M packages/shared-kernel/type-tests/admin-contracts.typecheck.ts
 M packages/shared-kernel/type-tests/resume-lead-contracts.typecheck.ts
 M docs/tasks/api/task-handoff.md
```

完成后计划提交：`feat(api): align application lead state machine`。

## 本轮交接：RESUME-APPLICATION-CREATE-01（2026-07-01）

### 基线与边界

本轮在固定 API worktree 执行：

- Worktree：`/Users/hada6/.codex/worktrees/8cb4/MVP`
- 分支：`feat/api-resume-application-create-20260701`
- 基线：本地 `main`，已包含老梁列出的简历线索契约、企业端、平台端、状态机/入驻开关提交。

本轮只改 `apps/api`、必要的 `packages/shared-kernel` 契约/type-test/README 和本文档；未改企业端、平台端、小程序页面，未改 Prisma schema/migration，未改根依赖/lockfile，未推送。

只读参考候选提交：`f2f2a46 feat(api): add miniapp application creation`。本轮没有 merge/cherry-pick 旧分支，只按当前 `main` 手工迁移最小切片。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `packages/shared-kernel/src/contracts/index.ts` | 新增 `MiniappApplicationCreateRequestDto`、`MiniappApplicationPrecheckRequestDto`、`MiniappApplicationPrecheckResultDto`、`MiniappApplicationCreateResultDto` 和阻断原因枚举；状态复用 `ApplicationStatus.Submitted`、`DeliveryLeadStatus.New`。 |
| `packages/shared-kernel/type-tests/resume-lead-contracts.typecheck.ts` | 增加小程序投递创建/前置校验 DTO type-test，锁住投递成功页/记录页所需字段。 |
| `packages/shared-kernel/README.md` | 记录 shared-kernel 当前包含小程序投递创建/前置校验契约。 |
| `apps/api/src/modules/apps/miniapp/applications/*` | 新增小程序投递 BFF：`POST /api/v1/miniapp/applications` 创建投递，`POST /api/v1/miniapp/applications/precheck` 查询阻断原因；候选人 scope 读取 `x-miniapp-session-user-id`，沿用 miniapp resume 当前临时 header 风格。 |
| `apps/api/src/modules/apps/miniapp-bff/miniapp-bff.module.ts` | 注册小程序投递 controller/application service。 |
| `apps/api/src/modules/domain/applications/resume-lead.contracts.ts` | 增加职位投递最小 record、repository 写入口：查询职位、查重投递、保存 application、保存 lead。 |
| `apps/api/src/modules/domain/applications/resume-lead.domain-service.ts` | 新增投递前置校验和创建逻辑：职位必须 published、简历必填项完整、同一用户同一职位不可重复；成功后创建 `ApplicationRecord` 和 `ApplicationLeadRecord`，写入状态历史。 |
| `apps/api/src/modules/domain/applications/resume-lead.repository.ts` | in-memory demo repository 增加职位池、可投递完整简历、非 published 职位、投递/线索写入能力。 |
| `apps/api/test/resume-lead-contract.test.ts` | 增加回归：简历不完整不可投、职位不存在不可投、非 published 不可投、成功投递后企业列表和平台线索池可查、重复投递不产生第二条记录。 |

### API 和状态口径

新增接口：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `POST` | `/api/v1/miniapp/applications/precheck` | body 至少包含 `jobId`；返回 `canApply`、`blockReasons`、职位/企业摘要、简历完成度、已有投递 ID。 |
| `POST` | `/api/v1/miniapp/applications` | body 至少包含 `jobId`；成功返回 `applicationId`、`leadId`、职位/企业摘要、`status=submitted`、`leadStatus=new`、简历快照完成度。 |

状态和规则：

1. 投递主状态使用公共底座 `ApplicationStatus.Submitted`。
2. 平台线索状态使用公共底座 `DeliveryLeadStatus.New`。
3. 前置阻断原因：`job_not_found`、`job_not_published`、`resume_incomplete`、`duplicate_application`。
4. 创建成功后同一个 domain 写入口同时生成企业端可见 application 和平台端可见 lead。
5. 重复投递当前采取稳定错误/前置阻断策略，不幂等返回原成功响应；不会生成第二条 application/lead。

### 公共底座判断

本轮命中公共底座 checklist：新增投递创建流程、跨端 DTO、投递状态/线索状态写入口。

已同步：

1. 小程序投递创建/前置校验 DTO 进入 `packages/shared-kernel`。
2. API domain 复用 `ApplicationStatus.Submitted`、`DeliveryLeadStatus.New`，未新增业务状态。
3. 前置规则在 domain 层实现，controller 只做 BFF 包装，不散落状态机。

未更新公共底座架构文档，原因：本轮落地的是已有“成功投递生成企业投递和平台线索”公共底座方向，没有改变模块边界。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/shared-kernel typecheck` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel lint` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel build` | 通过。 |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 先红后绿；红灯为缺少小程序投递 application service/module，修复后通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `git diff --check` | 通过。 |

### 服务状态

本轮新增 API controller/application/domain 运行时代码，需要集成后重启 API 服务。当前在隔离 worktree 完成，未重启主测 API，避免影响其他验收。

集成到主测后建议验证：

1. `GET /api/v1/health` 返回 200。
2. `POST /api/v1/miniapp/applications/precheck` 对完整简历和 published 职位返回 `canApply=true`。
3. `POST /api/v1/miniapp/applications` 创建成功后，企业端 `GET /api/v1/enterprise/applications` 和平台端 `GET /api/v1/admin/application-leads` 能查到同一条记录。

### 未完成风险

1. 当前职位、简历、投递、线索仍是 in-memory demo repository；API 重启会丢新增投递，正式落库仍需 `RESUME-LEAD-PRISMA-01`。
2. 当前不是数据库事务；真实 Prisma adapter 必须把简历快照、投递、状态历史、线索、消息放在同一事务里。
3. 小程序 candidate scope 仍是临时 `x-miniapp-session-user-id` header；正式 JWT/session/RBAC 未接入。
4. 错误当前仍是普通 Error/Nest 默认映射，不是统一 `{ success:false,error }`；`RESUME-LEAD-ERROR-MAPPER-01` 需要统一 400/401/403/404/409。
5. 本轮未生成消息/待办，只生成 application/lead/statusHistory；消息与待办应由后续业务事件任务接入。
6. demo 职位池独立于职位 domain in-memory repository；生产必须由职位 Prisma adapter/source of truth 提供 published 职位校验，不能长期双维护。

### Git 状态

截至本轮 handoff 更新前，`git status --short --branch`：

```text
## feat/api-resume-application-create-20260701
 M apps/api/src/modules/apps/miniapp-bff/miniapp-bff.module.ts
 M apps/api/src/modules/domain/applications/resume-lead.contracts.ts
 M apps/api/src/modules/domain/applications/resume-lead.domain-service.ts
 M apps/api/src/modules/domain/applications/resume-lead.repository.ts
 M apps/api/test/resume-lead-contract.test.ts
 M packages/shared-kernel/README.md
 M packages/shared-kernel/src/contracts/index.ts
 M packages/shared-kernel/type-tests/resume-lead-contracts.typecheck.ts
 M docs/tasks/api/task-handoff.md
?? apps/api/src/modules/apps/miniapp/applications/
```

完成后计划提交：`feat(api): add miniapp application creation`。


## 本轮交接：RESUME-LEAD-SHARED-KERNEL-01（2026-07-01）

### 基线与边界

老梁提供专用干净 worktree/branch：

- Worktree：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/resume-lead-shared-kernel-01`
- 分支：`codex/resume-lead-shared-kernel-01`
- 基线：从 `chore/lead-resume-flow-integration-20260701` 切出，包含 `4461c9f feat(api): add resume lead contract foundation` 和 `9e80e4c feat(api): add resume lead query contracts`。

本轮只做共享契约收口。允许范围内改动 `packages/shared-kernel`、`apps/api`、`docs/tasks/api/task-handoff.md`；未改企业端、平台端、小程序页面、Prisma schema、provider、session/RBAC，也未做投递创建/状态机。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `packages/shared-kernel/src/contracts/index.ts` | 新增简历、企业投递、平台线索 DTO/query/pagination 契约；复用已有 `ApplicationStatus`、`DeliveryLeadStatus`，未新增状态。 |
| `packages/shared-kernel/type-tests/resume-lead-contracts.typecheck.ts` | 新增 type-test，锁住小程序简历、企业投递、平台线索 DTO/query 字段名和分页响应 shape。 |
| `packages/shared-kernel/README.md` | 记录简历/投递/线索契约已进入 shared-kernel，并写清隐私边界。 |
| `apps/api/src/modules/apps/miniapp/resume/resume.dto.ts` | 改为从 `@nuanyi/shared-kernel` re-export `MiniappResumeDto`、`SaveMiniappResumeRequestDto`。 |
| `apps/api/src/modules/apps/enterprise/applications/application.dto.ts` | 改为从 `@nuanyi/shared-kernel` re-export `EnterpriseApplicationListItemDto`、`EnterpriseApplicationDetailDto`。 |
| `apps/api/src/modules/apps/admin/application-leads/application-lead.dto.ts` | 改为从 `@nuanyi/shared-kernel` re-export `AdminApplicationLeadListItemDto`、`AdminApplicationLeadDetailDto`。 |
| `apps/api/src/modules/domain/applications/resume-lead.contracts.ts` | 内部 record 复用 shared-kernel 简历基础 DTO；私有 `storageUrl` 仅保留在 API 内部 record，不进入三端 view DTO。 |
| `apps/api/src/modules/domain/applications/resume-lead.domain-service.ts` | 企业投递/平台线索 query 类型改为消费 shared-kernel `EnterpriseApplicationQueryDto`、`AdminApplicationLeadQueryDto`。 |

### 迁入 shared-kernel 的契约清单

小程序简历：

- `MiniappResumeDto`
- `SaveMiniappResumeRequestDto`
- `ResumeBasicInfoDto`
- `ResumeDisabilityInfoDto`
- `ResumeJobExpectationDto`
- `ResumeExperienceSummaryDto`
- `ResumeAttachmentViewDto`
- `ResumeCompletionDto`

企业投递：

- `EnterpriseApplicationQueryDto`
- `EnterpriseApplicationListItemDto`
- `EnterpriseApplicationDetailDto`
- `ResumeSummaryDto`
- `MaskedResumeSnapshotDto`
- `ApplicationStatusHistoryDto`

平台线索：

- `AdminApplicationLeadQueryDto`
- `AdminApplicationLeadListItemDto`
- `AdminApplicationLeadDetailDto`
- `LeadFollowRecordDto`

通用分页：

- `PageMetaDto`
- `PageResponseDto<TItem>`，字段为 `items` + `pagination.page/pageSize/totalItems/totalPages`。

### API 兼容策略

1. API 响应 shape 不变：仍是 `{ success, data }`，列表仍是 `data.items` + `data.pagination`。
2. 小程序简历继续保留 `completion: { score, missingItems }`，并保留旧兼容字段 `completenessScore` / `missingRequiredFields`；shared-kernel 已标注旧字段 deprecated，前端新 adapter 应优先读 `completion`。
3. 企业投递和平台线索列表/详情字段名不变；API 侧 DTO 文件改为 re-export shared-kernel 类型，避免两处维护。
4. 查询参数名不变：企业端 `keyword/candidateName/jobTitle/status/experience/resumeExperience/education/resumeEducation/page/pageSize`；平台端 `keyword/candidateNameOrMobile/companyName/jobTitle/status/city/submittedFrom/submittedTo/page/pageSize`。

### 隐私边界

已写入 `packages/shared-kernel/README.md`：

1. 小程序当前简历 DTO 可返回本人手机号；企业端和平台端 view model 只返回 `mobileMasked`，不返回明文手机号。
2. 身份证号、残疾证号等敏感证件号不进入三端简历 view model。
3. 附件简历 P0 只返回文件元数据；OSS 私有地址、object key、临时签名 URL 不进入 shared-kernel view DTO。
4. `MiniappResumeDto.completion` 是新稳定字段；旧 `completenessScore/missingRequiredFields` 仅作 MVP adapter 兼容。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/shared-kernel typecheck` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel lint` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel build` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

### 服务状态

本轮主要是共享类型契约和 API 类型引用收口，不改变运行时代码路径和响应 mapper 行为；当前隔离 worktree 未重启 3001。若老梁集成到主测环境，建议随 API 集成统一重启，但不是因为本刀单独改变运行时逻辑。

### 未完成风险

1. 投递创建、投递前置校验、重复投递、状态迁移、面试、消息/待办仍未实现。
2. Prisma 持久化、repository adapter、事务和查询下推仍未实现。
3. 正式 JWT/session/RBAC/company scope/admin data scope 未完成；当前仍是临时 header。
4. 错误映射仍待 `RESUME-LEAD-ERROR-MAPPER-01` 统一结构化。
5. 企业查看已投递简历时联系方式是否展示仍是产品待确认项；当前共享契约按脱敏手机号保守处理。

### 下一刀建议

1. `APPLICATION-CREATE-API-01`：实现小程序投递前置校验和投递创建事务，生成企业投递和平台线索。
2. `RESUME-LEAD-ERROR-MAPPER-01`：统一 candidate/enterprise/admin scope 的 401/403/404/400/409 结构化错误。
3. `APPLICATION-STATUS-DOMAIN-01`：投递状态机、状态历史、企业处理、平台代录。
4. `RESUME-LEAD-PRISMA-01`：Prisma schema/repository adapter，保证查询和分页落库。

### Git 状态

完成后待提交文件应仅包含 `packages/shared-kernel` 契约/README/type-test、`apps/api` DTO/type import 调整与本文档。

## 本轮交接：RESUME-LEAD-API-QUERY-02（2026-07-01）

### 基线与边界

本轮继续使用上一刀干净 worktree/branch `codex/resume-lead-api-contract-01`，基线为 `e245d7e feat(api): add resume lead contract foundation`。

本轮只改 `apps/api` 与本文档；未改企业端、平台端、小程序页面、shared-kernel、Prisma schema、根依赖/lockfile，未切 provider，未新增外部 DB/Redis 依赖。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/applications/resume-lead.repository.ts` | in-memory demo 数据从 1 条扩为 3 条，覆盖不同候选人、职位、状态、城市、更新时间，用于验证查询和分页。 |
| `apps/api/src/modules/domain/applications/resume-lead.domain-service.ts` | 增加企业投递查询和平台线索查询过滤；默认保持最近更新时间倒序；分页结构保持 `{ items, pagination }`。 |
| `apps/api/src/modules/apps/enterprise/applications/*` | 企业列表 query 类型补 `keyword/candidateName/jobTitle/status/experience/resumeExperience/education/resumeEducation/page/pageSize`。 |
| `apps/api/src/modules/apps/admin/application-leads/*` | 平台线索列表 query 类型补 `keyword/candidateNameOrMobile/companyName/jobTitle/status/city/submittedFrom/submittedTo/page/pageSize`。 |
| `apps/api/src/modules/apps/miniapp/resume/resume.dto.ts`、`apps/api/src/modules/apps/resume-lead.mapper.ts` | `GET/PUT /miniapp/resume/current` 响应新增 `completion: { score, missingItems }`；保留旧 `completenessScore/missingRequiredFields` 兼容字段。 |
| `apps/api/test/resume-lead-contract.test.ts` | 增加查询过滤、分页、倒序、脱敏、`completion.missingItems` 重算回归。 |

### 查询契约

企业端 `GET /api/v1/enterprise/applications`：

| 参数 | 说明 |
| --- | --- |
| `keyword` | 模糊匹配候选人姓名、手机号、职位、企业、期望职位、期望城市。 |
| `candidateName` | 模糊匹配候选人姓名。 |
| `jobTitle` | 模糊匹配投递职位标题。 |
| `status` | 精确匹配投递状态，当前复用 shared-kernel `ApplicationStatus`。 |
| `experience` / `resumeExperience` | 模糊匹配简历工作年限；两个别名等价，优先使用 `resumeExperience`。 |
| `education` / `resumeEducation` | 模糊匹配简历最高学历；两个别名等价，优先使用 `resumeEducation`。 |
| `page`、`pageSize` | 默认 `1/20`，最大 `pageSize=100`。 |

平台端 `GET /api/v1/admin/application-leads`：

| 参数 | 说明 |
| --- | --- |
| `keyword` | 模糊匹配候选人、手机号、企业、职位、期望职位、城市。 |
| `candidateNameOrMobile` | 模糊匹配候选人姓名、明文手机号或脱敏手机号。 |
| `companyName` | 模糊匹配企业名称。 |
| `jobTitle` | 模糊匹配职位标题。 |
| `status` | 精确匹配线索状态或投递状态；当前复用 shared-kernel `DeliveryLeadStatus` / `ApplicationStatus`。 |
| `city` | 模糊匹配求职期望城市。 |
| `submittedFrom`、`submittedTo` | 按投递时间 ISO 字符串闭区间过滤。 |
| `page`、`pageSize` | 默认 `1/20`，最大 `pageSize=100`。 |

列表默认按最近更新时间倒序。响应仍为统一包裹 `{ success, data }`，`data.pagination` 保持 `page/pageSize/totalItems/totalPages`。

### 前端 adapter 对接注意

1. 小程序简历建议优先读 `data.completion.score` 和 `data.completion.missingItems`；旧字段 `completenessScore/missingRequiredFields` 本轮仍保留。
2. 企业端和平台端列表手机号都只返回 `mobileMasked`；不要期待明文手机号。
3. 企业端详情仍按 company scope 过滤；平台端详情仍要求 `x-admin-session-account-id`。
4. 当前错误仍是普通 Nest/Error 路径，后续要统一结构化 401/403/404/400 映射。

### 公共底座判断

1. 本轮没有新增投递/线索状态，继续复用 shared-kernel 已有 `ApplicationStatus`、`DeliveryLeadStatus`。
2. 查询 DTO 和简历 completion 字段属于跨端契约，但 shared-kernel 暂未有稳定 Resume/Application/Lead DTO；本轮按任务边界留在 API，后续 `RESUME-LEAD-SHARED-KERNEL-01` 迁入。
3. 未实现状态迁移、面试、消息、待办，不引入新的业务状态机。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 先红后绿；红灯为缺 `completion.missingItems` 和查询过滤，修复后通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

### 服务状态

本轮修改了 API 运行时代码和接口 query 行为。当前在隔离 worktree 完成，没有重启 3001，避免影响主测；集成到主测环境后需要由老梁统一重启 API，再验证 `/api/v1/health` 和列表接口。

### 未完成风险

1. 查询仍是 in-memory 过滤，不是 Prisma where/index；生产落库时需要把同一查询语义下推到 repository adapter。
2. 当前 demo repository 仅用于前端 adapter 对接，不代表真实业务数据。
3. 正式 session/RBAC/data scope 未完成；当前仍是临时 header。
4. 查询 DTO 尚未进入 shared-kernel；前端接入前建议按本 handoff 固定字段名，避免自行发明别名。
5. 投递创建、重复投递校验、状态迁移、面试、消息/待办仍不是本轮范围。

### 下一刀建议

1. `RESUME-LEAD-SHARED-KERNEL-01`：抽稳定 Resume/Application/Lead DTO 和 query DTO 到 shared-kernel。
2. `APPLICATION-CREATE-API-01`：做小程序投递前置校验与投递创建事务。
3. `RESUME-LEAD-ERROR-MAPPER-01`：统一 401/403/404/400/409 结构化错误语义。
4. `RESUME-LEAD-PRISMA-01`：Prisma schema/repository adapter，保证查询和分页可落库。

### Git 状态

完成后待提交文件应仅包含 `apps/api` 查询契约/测试与本文档。

## 本轮交接：RESUME-LEAD-API-CONTRACT-01（2026-07-01）

### 基线与边界

`SECURITY-BASELINE-01` 已在独立分支提交，本轮没有混入安全基线、职位 Prisma 持久化或三端 UI 改动。本轮从 `main`（`80b5a67 test(admin-web): guard audit page regressions`）新建隔离 worktree/branch：

- Worktree：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/resume-lead-api-contract-01`
- 分支：`codex/resume-lead-api-contract-01`

允许范围内只改 `apps/api` 与本文档；未改企业端、平台端、小程序页面、shared-kernel、Prisma schema、根依赖/lockfile，未切 provider，默认仍为 in-memory。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/applications/resume-lead.contracts.ts` | 定义简历、投递、线索的 API 侧最小 record/scope/repository port。 |
| `apps/api/src/modules/domain/applications/resume-lead.repository.ts` | 新增 in-memory demo repository，提供一条简历、投递、线索数据用于三端 adapter 对接。 |
| `apps/api/src/modules/domain/applications/resume-lead.domain-service.ts` | 新增最小 domain service：当前简历读写、企业按 company scope 查投递、平台按 admin scope 查线索。 |
| `apps/api/src/modules/apps/miniapp/resume/*` | 新增 `GET/PUT /api/v1/miniapp/resume/current`。 |
| `apps/api/src/modules/apps/enterprise/applications/*` | 新增 `GET /api/v1/enterprise/applications`、`GET /api/v1/enterprise/applications/:applicationId`。 |
| `apps/api/src/modules/apps/admin/application-leads/*` | 新增 `GET /api/v1/admin/application-leads`、`GET /api/v1/admin/application-leads/:leadId`。 |
| `apps/api/src/modules/apps/resume-lead.mapper.ts` | 统一做简历隐私裁剪、手机号脱敏、附件私有地址隐藏。 |
| `apps/api/src/modules/apps/*-bff/*.module.ts` | 挂载上述 controller/application service。 |
| `apps/api/test/resume-lead-contract.test.ts` | 新增契约回归：DTO shape、脱敏、完整度缺失项、企业 scope、平台列表字段。 |
| `apps/api/package.json` | 默认 API test 脚本加入 `resume-lead-contract.test.ts`。 |

### API 接口清单

小程序简历：

1. `GET /api/v1/miniapp/resume/current`
   - 临时 session header：`x-miniapp-session-user-id`
   - 响应：`{ success, data }`
   - `data` 包含 `basicInfo`、`disabilityInfo`、`jobExpectations`、`experienceSummary`、`accessibilityTags`、`attachments`、`completenessScore`、`missingRequiredFields`、`updatedAt`。
   - P0 附件只回显文件元数据，不返回 OSS 私有 `storageUrl`。
2. `PUT /api/v1/miniapp/resume/current`
   - 保存当前在线简历最小字段并重新计算最低投递完整度缺失项。

企业投递/简历：

1. `GET /api/v1/enterprise/applications?page=1&pageSize=20`
   - 临时 enterprise session headers：`x-enterprise-session-company-id`、`x-enterprise-session-account-id`
   - 返回投递职位、求职者简历摘要、脱敏手机号、状态、状态来源、投递时间、更新时间。
2. `GET /api/v1/enterprise/applications/:applicationId`
   - 仅允许同 company scope 命中；跨公司返回 not found 语义。
   - 返回在线简历快照、状态历史；手机号脱敏，身份证号/残疾证号不返回，附件简历 P0 不作为投递交付物展示。

平台投递线索池：

1. `GET /api/v1/admin/application-leads?page=1&pageSize=20`
   - 临时 admin session header：`x-admin-session-account-id`
   - 返回求职者、企业、职位、投递状态、线索状态、当前客服、下次跟进、超时类型、优先级、最近更新时间。
2. `GET /api/v1/admin/application-leads/:leadId`
   - 返回求职者在线简历摘要、投递职位和企业、投递状态历史、跟进记录占位。

所有新增接口继续沿用统一响应包裹 `{ success, data }`。

### 公共底座判断

1. 投递状态、线索状态已存在于 `packages/shared-kernel`：本轮复用 `ApplicationStatus.Submitted` 与 `DeliveryLeadStatus.New`，没有新增 shared-kernel 常量。
2. 简历 DTO、投递 DTO、线索 DTO 会被三端复用，但本轮只做 API 契约骨架；后续稳定后应进入 `packages/shared-kernel/contracts`，避免长期留在 API 内部。
3. 当前未实现完整投递状态机，不新增状态迁移规则；状态主写入口后续仍应落在 `applications` domain service。
4. 隐私边界本轮先落 API mapper：手机号脱敏；身份证号、残疾证号、OSS 私有地址不出响应。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api exec tsx test/resume-lead-contract.test.ts` | 先红后绿；红灯为应用服务模块缺失，修复后通过。 |
| `pnpm --filter @nuanyi/api test` | 通过，已包含 `resume-lead-contract.test.ts`。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

### 服务状态

本轮新增 API controller/application/domain 运行时代码，集成到主测环境后需要重启 API 才能暴露新接口。本任务在隔离 worktree 完成，没有重启当前 3001 主测服务，避免影响正在验收的职位/企业入驻 in-memory 环境。

### 未完成风险

1. 当前是 in-memory demo 数据，不是 Prisma 持久化；投递、简历快照、线索、状态历史、跟进记录还没有真实表和事务。
2. 当前 session 仍是临时 header：`x-miniapp-session-user-id`、`x-enterprise-session-company-id/account-id`、`x-admin-session-account-id`；正式 JWT/session/RBAC/company scope/admin data scope 未完成。
3. 简历 DTO 尚未进入 shared-kernel；后续跨端稳定后应补 `RESUME-LEAD-SHARED-KERNEL-01`。
4. 投递创建、重复投递校验、投递前置条件、企业状态处理、平台代录、面试记录、消息/待办联动均未实现。
5. 企业查看已投递简历时联系方式是否展示仍是 PRD 待确认项；本轮保守使用脱敏手机号。
6. 错误映射当前只在 service 抛普通 Error，后续需要统一结构化 401/403/404/409/400 语义。

### 下一刀建议

1. `RESUME-LEAD-SHARED-KERNEL-01`：把稳定简历/投递/线索 DTO 迁入 shared-kernel contracts。
2. `APPLICATION-CREATE-API-01`：实现小程序投递前置校验与创建投递事务，生成企业待处理简历和平台线索。
3. `APPLICATION-STATUS-DOMAIN-01`：投递状态机、状态历史、企业处理、平台代录和消息事件。
4. `RESUME-LEAD-PRISMA-01`：Prisma schema + repository adapter，覆盖简历、简历快照、投递、线索、跟进记录。
5. `RESUME-LEAD-AUTH-RBAC-01`：正式 candidate/enterprise/admin session 与 company/data scope。

### Git 状态

完成后待提交文件应只包含 `apps/api` 简历/投递/线索契约骨架、API 测试、`apps/api/package.json` 和本文档。

## 本轮交接：JOB-API-PRISMA-REPOSITORY-MAPPER-01（2026-07-01）

### 目标与边界

上一轮 `a83e497 feat(api): prepare job prisma schema` 已补齐 schema 承载能力。本轮继续在 `codex/job-api-prisma-persistence-precheck-01` worktree 上推进，但仍不切默认 provider、不改 `JobsDomainModule` 绑定、不接真实 DB、不重启当前 3001 in-memory 主测服务。

本轮新增运行时代码仅为纯 mapper helper，不注入 Nest、不引用 `PrismaService`、不注册 provider，目的是先锁住 Prisma row 与 domain model 的映射边界。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/jobs/job-posting.prisma-mapper.ts` | 新增纯 mapper：`createJobPrismaData()`、`mapPrismaJobRowToJobPostingRecord()`、`isVisiblePrismaJobRow()`。 |
| `apps/api/test/job-posting-flow.test.ts` | 增加 mapper 回归：`salaryMode='negotiable'` 时 `salaryMin/salaryMax=null` 不还原成特殊数值；`currentAuditTaskId` 映射为 domain `auditTaskId`；Date/Decimal 转换；`deletedAt/archivedAt` 不可见。 |
| `docs/tasks/api/task-handoff.md` | 记录 mapper 边界、验证、风险、下一刀 adapter 建议。 |

本轮未改 `prisma/schema.prisma`、未改 shared-kernel、未改企业端/平台端/小程序、未改 `JobsDomainModule` provider 绑定、未改根依赖/lockfile。

### Mapper 口径

1. `salaryMode='negotiable'` 时写入/读出都保持 `salaryMin=null`、`salaryMax=null`，不使用 `0/0`、`0-100000` 或 `0-999999` 表示面议。
2. `currentAuditTaskId` 是 Prisma 层 current audit guard 的承载字段，映射到 domain `JobPostingRecord.auditTaskId`；后续 `findCurrentByAuditTaskId()` 必须基于它判断当前审核单。
3. `deletedAt` / `archivedAt` 只作为可见性过滤语义，mapper 提供 `isVisiblePrismaJobRow()`；真正列表查询仍应在 adapter SQL/Prisma where 中过滤，不能只靠应用层事后过滤。
4. DateTime 与 Decimal/number 的转换收在 mapper；domain service 不感知 Prisma 类型。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api test -- job-posting-flow.test.ts` | 先红后绿；红灯为 mapper 文件缺失，修复后通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

### 服务状态

本轮新增 mapper helper 和测试，但未注册 provider、未改 controller/application/domain service 调用路径，当前 3001 主测 API 仍应使用旧 in-memory 服务；按 handoff 协议属于“不影响当前验收服务的未接入运行时代码/测试切片”，本轮不重启 3001。

### 下一刀建议

建议下一刀：`JOB-API-PRISMA-ADAPTER-01`。

入口条件：

1. 基于本 mapper 实现 `PrismaJobPostingRepository`，实现 `JobPostingRepositoryPort`。
2. 不默认注册；先增加 opt-in repository contract test，可通过显式环境变量或单独脚本连接测试库。
3. 最小事务覆盖：`save/update/createAuditTask/review/delete`，其中 `createAuditTask` 必须同时写 `Job.currentAuditTaskId` 和 `JobAuditTask`，`delete` 应写 `deletedAt` 而非物理删除。
4. 查询必须默认过滤 `deletedAt/archivedAt`，但历史日志按 jobId 仍可聚合。

### 未完成风险

1. Mapper 当前使用本地 row/input shape，尚未绑定真实 `@prisma/client` 生成类型；下一刀实现 adapter 时再接真实 Prisma Client，避免本轮把默认测试绑到 DB。
2. `isVisiblePrismaJobRow()` 只是语义 helper；生产查询必须在 Prisma where 中加 `deletedAt: null`、`archivedAt: null`。
3. `JobOperationLog` 仍未接入 domain 写入；当前职位日志仍以 audit history 为主，生产操作日志是后续任务。
4. 真实 session/RBAC、企业认证状态来源、文件归属仍不在本轮范围。

### Git 状态

本轮开始时 `codex/job-api-prisma-persistence-precheck-01` 干净，基线为 `a83e497`；完成后待提交文件应仅包含 `apps/api/src/modules/domain/jobs/job-posting.prisma-mapper.ts`、`apps/api/test/job-posting-flow.test.ts` 与本文档。

## 本轮交接：JOB-API-PRISMA-SCHEMA-PREP-01（2026-07-01）

### 目标与边界

上一轮 `JOB-API-PRISMA-PERSISTENCE-PRECHECK-01` 确认当前职位闭环有 `JobPostingRepositoryPort`，默认 provider 仍是 in-memory；`prisma/schema.prisma` 已有职位模型骨架，但缺 `salaryMode`、薪资可空、current audit 语义、软删除字段。

本轮只做 schema 前置小刀，让 Prisma schema 能承载职位闭环的新契约。没有实现 `PrismaJobPostingRepository`，没有注册 adapter，没有修改 `JobsDomainModule` provider 绑定，没有改变无 `DATABASE_URL` 时 in-memory dev mode，也没有生成 migration。

真实 schema 路径：

- `prisma/schema.prisma`

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `prisma/schema.prisma` | `Job` 增加 `salaryMode String`；`salaryMin/salaryMax` 改为 `Int?`，支持 `salaryMode='negotiable'` 时为空。 |
| `prisma/schema.prisma` | `Job` 增加 `currentAuditTaskId String?`，为后续 `findCurrentByAuditTaskId()` 提供 current audit 语义落点。 |
| `prisma/schema.prisma` | `Job` 增加 `deletedAt DateTime?`、`archivedAt DateTime?`，为生产软删除/归档预留；未来企业/平台/小程序列表默认过滤 deleted。 |
| `prisma/schema.prisma` | 保留现有 `companyId + updatedAt desc`、`status + updatedAt desc`、`jobGroupId` 索引；新增 `status + publishedAt desc`、`currentAuditTaskId`、`deletedAt` 索引。 |
| `docs/tasks/api/task-handoff.md` | 记录 schema 字段、验证、风险和下一刀 adapter 测试要求。 |

本轮未改 `apps/api/src` 运行时代码、未改 shared-kernel、未改企业端/平台端/小程序、未改根依赖/lockfile。

### 为什么不切 provider

1. 当前 3001 主测环境依赖 in-memory provider，且 `PrismaService` 已支持缺 `DATABASE_URL` 时跳过连接；本轮不能破坏这个 dev mode。
2. Prisma schema 只是承载能力，业务状态机仍在 domain service；schema 不承载“哪些状态可审核/可删除/可上架”的判断。
3. Prisma adapter 还需要事务、Date/Decimal 映射、soft delete 过滤、current audit guard、history/log 写入等行为测试；未完成前不应注册为默认 provider。

### 下一刀 adapter 测试要求

建议下一刀：`JOB-API-PRISMA-ADAPTER-01`。

最小可验证切片：

1. 实现 `PrismaJobPostingRepository`，实现 `JobPostingRepositoryPort`，但不默认注册。
2. 增加 opt-in repository contract test，用同一组行为跑 in-memory 和 Prisma adapter；默认 `pnpm --filter @nuanyi/api test` 不依赖本地 Postgres。
3. 测试必须覆盖：编辑保存复用 `jobId/jobGroupId`、重新提审只更新 current audit task、旧 auditTaskId 不可 review 但日志按 jobId 聚合、`salaryMode='negotiable'` 时 `salaryMin/salaryMax=null`、删除为 `deletedAt` 软删除且列表过滤、公开职位按 `publishedAt/updatedAt` 倒序。
4. provider 开关必须显式，例如 `JOB_POSTING_REPOSITORY_PROVIDER=memory|prisma`；默认仍为 memory，缺 `DATABASE_URL` 时禁止切 Prisma。

### 验证结果

| 命令 | 结果 |
| --- | --- |
| `pnpm exec prisma format --schema prisma/schema.prisma` | 通过。 |
| `DATABASE_URL='postgresql://user:password@localhost:5432/nuanyi?schema=public' pnpm exec prisma validate --schema prisma/schema.prisma` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |

### 未完成风险

1. 本轮没有 migration 文件；后续正式落库前仍需由老梁确认 migration 流程和数据库回滚策略。
2. `currentAuditTaskId` 当前是普通字符串字段，尚未建立 relation；下一刀 adapter 可先用它做 current guard，是否加 relation/约束留到 migration 审查。
3. `JobAuditTask` 仍未补薪资快照字段；平台审核列表若需要薪资可通过 join `Job` 获取，避免第一刀扩大 schema。
4. 真实 session/RBAC、企业认证状态来源、文件归属仍是后续生产化边界，不在本轮处理。

### Git 状态

本轮继续在上一轮干净 worktree/branch `codex/job-api-prisma-persistence-precheck-01` 上推进；完成后待提交文件应仅包含 `prisma/schema.prisma` 与本文档。

## 本轮交接：JOB-API-PRISMA-PERSISTENCE-PRECHECK-01（2026-07-01）

### 基线与边界

本轮从最新 `main`（`397af66 fix(admin-web): toast system audit errors`）新建隔离 worktree：

- Worktree：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/job-api-prisma-persistence-precheck-01`
- 分支：`codex/job-api-prisma-persistence-precheck-01`

调查发现旧 API worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-job-flow` 当前分支 `codex/job-api-rebase-jobid-guard-01` 不是从最新 `main` 出发（merge-base 为 `dc2118d`，`main` 为 `397af66`），因此本轮没有继续在旧长分支堆改动，也没有停止/切换当前 3001 in-memory API 服务。

本轮只改本文档，不改 `apps/api` 运行时代码、不改 Prisma schema、不改 shared-kernel、不改企业端/平台端/小程序、不切默认 provider。

### 当前 repository/provider 边界

当前职位闭环已经具备 repository port，但默认 provider 仍固定为 in-memory：

| 层 | 文件 | 当前职责 |
| --- | --- | --- |
| Domain module | `apps/api/src/modules/domain/jobs/jobs.module.ts` | `JOB_POSTING_REPOSITORY` 当前 `useExisting: JobPostingRepository`，即默认 in-memory。 |
| Repository port | `apps/api/src/modules/domain/jobs/job-posting.contracts.ts` | 定义 `save/update/createAuditTask/findById/findByAuditTaskId/findCurrentByAuditTaskId/listByCompany/listPublished/listAuditTasks/appendAuditHistory/listAuditHistory/listAuditHistoryByJobId/delete`。 |
| In-memory repository | `apps/api/src/modules/domain/jobs/job-posting.repository.ts` | 使用 Map 保存 Job、current auditTask 索引、auditTaskId -> jobId 历史映射、audit history；delete 当前为物理删除。 |
| Domain service | `apps/api/src/modules/domain/jobs/job-posting.domain-service.ts` | 承载职位状态机：保存草稿、提审、审核、上架、下架、删除、企业列表、公开职位、日志聚合。 |
| Enterprise API | `apps/api/src/modules/apps/enterprise/jobs/*` | 保存/提审/列表/详情/上架/下架/删除；company scope 来自临时 enterprise session header。 |
| Admin API | `apps/api/src/modules/apps/admin/jobs/*` | 审核列表/详情/通过/驳回/日志分页；reviewer 来自 `x-admin-session-account-id`。 |
| Miniapp API | `apps/api/src/modules/apps/miniapp/jobs/*` | 公开职位列表/详情；只展示 `published`，不暴露审核字段。 |
| Prisma infra | `apps/api/src/modules/foundation/database/*` | `PrismaService` 已支持无 `DATABASE_URL` 跳过连接，保障 in-memory dev mode。 |

调用链口径：

1. 企业保存草稿/编辑保存：`EnterpriseJobPostingController -> EnterpriseJobPostingApplicationService.saveDraft() -> JobPostingDomainService.saveDraft() -> repository.save/update()`。
2. 企业提交审核：`submit() -> domain.submitForAudit() -> repository.createAuditTask()`，并写 audit history。
3. 企业删除/上下架：`delete/publish/offline -> domain.delete/publish/offline -> repository.update/delete()`。
4. 平台审核：`AdminJobPostingApplicationService.review() -> domain.review() -> repository.findCurrentByAuditTaskId()`，旧 auditTaskId 不可审核当前任务。
5. 平台日志：`getLogs() -> domain.getLogs() -> repository.findByAuditTaskId()` 定位 job，再 `listAuditHistoryByJobId()` 聚合历史。
6. 小程序公开职位：`MiniappJobPostingApplicationService.list/get() -> domain.listPublished/getById()`，非 `published` 返回 404 或不出现在列表。

### Prisma schema 对照与缺口

当前 `prisma/schema.prisma` 已有 `Job`、`JobAuditTask`、`JobAuditHistory`、`JobOperationLog` 四个模型和基础索引，但还不能直接作为可运行 adapter 的完整落点。

| 关注点 | 当前 schema 状态 | 下一刀处理建议 |
| --- | --- | --- |
| `jobId` 稳定性 | `Job.id` 可承载 API `jobId`；`Job.jobGroupId` 已存在。 | Prisma adapter 必须保证编辑保存复用原 `Job.id/jobGroupId`，不要新建 job；新增回归应复用现有 jobId guard 测试。 |
| `companyId` 隔离 | `Job.companyId`、`JobAuditTask.companyId` 有字段和索引。 | 所有 `find/update/delete/list` 必须带 company scope 或在 domain `getOwnedJob()` 后更新，不能让跨企业 ID 命中。 |
| current audit guard | schema 有 `Job.auditTasks[]`，`JobAuditTask.jobId` 索引，但没有显式 current 标记。 | 最小可行：以 `Job.auditTaskId` 字段或 `JobAuditTask.isCurrent/currentAt` 二选一建立 current 语义；否则 `findCurrentByAuditTaskId()` 无法高效稳定实现。当前 schema 缺该字段。 |
| 审核历史/日志 | `JobAuditHistory`、`JobOperationLog` 有模型；domain 目前只写 audit history，operation log 尚未真实写入。 | 下一刀先让 adapter 写 `JobAuditHistory`，`JobOperationLog` 可保持 TODO/后续任务；生产不能让 operation log 承载状态判断。 |
| `salaryMode` | `Job` 和 `JobAuditTask` 当前只有 `salaryMin/salaryMax`，缺 `salaryMode`。 | 需要在 schema 增加 `salaryMode String`，并允许 `salaryMin/salaryMax` 为可空以支持 `negotiable`。当前 `Int` 必填会破坏“面议”。 |
| 薪资上限 `999999` | schema `Int` 可容纳。 | adapter 不得取整/转 K；保持整数元值。 |
| 软删除 | 当前 schema 缺 `deletedAt/archivedAt`。in-memory 是物理删除。 | Prisma 落地应软删除；企业列表/详情/小程序公开列表默认过滤 `deletedAt is null`，历史/日志仍可查。 |
| 排序索引 | 已有 `Job(companyId, updatedAt desc)`、`Job(status, updatedAt desc)`、`JobAuditTask(auditType,status,latestUpdatedAt desc)`、`JobAuditTask(companyId,latestUpdatedAt desc)`、历史/日志 `createdAt desc` 索引。 | 小程序公开列表按 `publishedAt/latestUpdatedAt/updatedAt` 倒序，建议补 `Job(status, publishedAt desc)` 或确认用 status+updatedAt 足够。 |
| 审核任务快照 | `JobAuditTask` 当前有 title/company/status/rejectReason，但缺 salaryMode/salaryMin/salaryMax 等完整审核列表字段。 | 如果平台审核列表依赖薪资展示，需补快照字段或在 adapter 查询时 join Job；建议优先 join Job 保持 schema 小。 |
| 时间类型映射 | Domain DTO 使用 ISO string，Prisma 使用 DateTime。 | Adapter 负责 Date <-> ISO string 映射，避免 domain 层感知 Prisma 类型。 |
| 经纬度 | schema `Decimal(10,7)`，DTO 是 number。 | Adapter 负责 Decimal <-> number；测试覆盖原值近似/字符串化风险。 |

### 下一刀最小可验证方案

建议下一刀命名：`JOB-API-PRISMA-ADAPTER-01`。

目标不是切默认 provider，而是增加可单测的 Prisma repository adapter，并继续保持无 `DATABASE_URL` 时 in-memory dev mode。

最小步骤：

1. 先补 schema 调整计划/小 migration 前审：增加 `Job.salaryMode`、`salaryMin/salaryMax` 可空、current audit 语义字段、`deletedAt`；必要时补 `Job(status,publishedAt desc)`。
2. 实现 `PrismaJobPostingRepository`，实现同一个 `JobPostingRepositoryPort`，但不要在 `JobsDomainModule` 默认绑定它。
3. 增加 repository contract test：用同一组行为测试跑 in-memory repository 和 Prisma adapter；Prisma adapter 测试必须显式 opt-in，不让默认 `pnpm --filter @nuanyi/api test` 依赖本地 Postgres。
4. 覆盖最小关键行为：编辑保存复用 jobId、重复提审只保留当前审核任务、旧 auditTaskId review 失败但日志仍聚合、面议薪资 null、删除为软删除且公开列表过滤、published 列表排序。
5. 最后才增加 provider 选择开关，例如 `JOB_POSTING_REPOSITORY_PROVIDER=memory|prisma`；默认仍为 memory，缺 `DATABASE_URL` 时禁止切 Prisma。

### 不建议下一刀做的事

1. 不要直接把 `JobsDomainModule` 默认 provider 切到 Prisma。
2. 不要新增运行时 throw skeleton；如果 adapter 未完成，就不要注册到模块。
3. 不要让默认测试依赖本地 Postgres。
4. 不要把真实 session/RBAC/file ownership 混进 Prisma adapter 第一刀；这些应作为后续生产化任务。

### 验证结果

本轮无代码改动，仅更新 handoff。按要求执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |

### 未完成风险

1. 主测环境仍应使用 in-memory provider；本轮没有切换服务默认存储。
2. Prisma schema 已有职位模型，但缺薪资面议/current audit/软删除关键字段，不能直接接入运行时 adapter。
3. 当前测试服务如果运行在旧 API worktree，和本轮新 precheck worktree 是两个目录；集成前要由老梁决定合入顺序，禁止整目录覆盖。
4. 真实 session/RBAC、企业认证状态来源、文件归属仍是后续生产化边界，不在本轮处理。

### Git 状态

本轮开始时新 worktree `codex/job-api-prisma-persistence-precheck-01` 干净；完成后仅本文档有改动，计划提交 `docs(api): plan job prisma persistence precheck`。

## 本轮交接：JOB-API-SALARY-LIMIT-999999-01（2026-06-30）

### 目标与规则

用户最新规则：职位最低/最高薪资非面议时最大值从 `100000` 改为 `999999`，单位仍为人民币元。API 必须接受原始整数元值，例如 `12333`，不得取整、不得转 K；`salaryMode='negotiable'` 仍跳过薪资范围校验。

本轮只改 API domain 边界、回归测试和 handoff，不改企业端、平台端、小程序、shared-kernel、Prisma。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/jobs/job-posting.domain-service.ts` | 新增 `JOB_SALARY_MAX = 999999`，非面议 `range` 校验调整为 `salaryMin >= 0`、`salaryMax >= salaryMin`、`salaryMax <= 999999`；不对薪资做取整或单位转换。 |
| `apps/api/test/job-posting-flow.test.ts` | 更新薪资回归：`salaryMin=12333`、`salaryMax=999999` 可保存且原值返回；`salaryMax=1000000` 返回 `InvalidSubmission`；保留面议、DELETE、offline republish、jobId guard、miniapp 等现有测试。 |
| `docs/tasks/api/task-handoff.md` | 记录字段规则变更、验证、风险和 git 状态。 |

### 验证结果

在 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-job-flow`、分支 `codex/job-api-rebase-jobid-guard-01` 执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api test -- job-posting-flow.test.ts` | 先红后绿；红灯为 `999999` 仍被旧 `100000` 上限拒绝。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

### 未完成风险

1. 当前职位链路仍是 in-memory provider；后续 Prisma adapter 和 DB 字段类型必须确认能容纳 `999999` 原始整数元值。
2. 前端“不取整”问题不在本轮范围；API 已按原始整数元值保存/返回，但端侧展示仍需企业端/小程序按 `salaryMode` 和整数元值渲染。
3. shared-kernel 当前未提供薪资最大值常量；若后续三端和 API 需要统一校验元数据，应补公共契约常量，避免再次散落。

### Git 状态

本轮叠加在 `JOB-API-REBASE-JOBID-GUARD-01` 之后，保留 commit `7e2d055 fix(api): restore job id edit resubmit guard` 和今天已有职位能力。完成后待提交文件仅包含 `apps/api/src/modules/domain/jobs/job-posting.domain-service.ts`、`apps/api/test/job-posting-flow.test.ts` 与本 handoff。

## 本轮交接：JOB-API-REBASE-JOBID-GUARD-01（2026-06-30）

### 目标与根因

老梁 CR 发现当前 API 分支相对主集成 `codex/web-admin-integration` 丢失 `be6ed66 fix(job-flow): preserve job id on edit resubmit` 的 API 行为：企业端编辑已有职位保存草稿时没有保留 `jobId`，domain `saveDraft()` 总是新建职位，导致同一职位编辑/再次提审重新生成 jobId，并可能在平台审核列表形成同岗位多条记录。

本轮只做合并前阻断修复，不扩职位新功能；保留当前 HEAD 上的 `c997475 fix(api): allow in-memory dev without database url`，同时不回滚企业职位删除、小程序公开职位、已下架可删、已下架再上架、审核 current guard 和日志聚合等今天新增能力。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/apps/enterprise/jobs/job-posting.dto.ts` | `SaveEnterpriseJobDraftRequestDto` 补回 `jobId?: string`，允许企业端编辑已有职位时传入稳定职位 ID。 |
| `apps/api/src/modules/apps/enterprise/jobs/job-posting.application-service.ts` | `normalizeDraftBody()` 透传 `raw.jobId` 到 domain 输入，保留旧薪资面议兼容和地址归一逻辑。 |
| `apps/api/src/modules/domain/jobs/job-posting.contracts.ts` | `SubmitJobPostingInput` 补回 `jobId?: string`，把编辑保存能力收在 API domain 输入层，不改 shared-kernel。 |
| `apps/api/src/modules/domain/jobs/job-posting.domain-service.ts` | `saveDraft()` 在 `input.jobId` 存在时按 company scope 读取原职位并 `update()`；保留原 `jobId/jobGroupId`，更新资料并回到 `draft`，阻止 `pending_audit` / `published` 直接保存草稿。 |
| `apps/api/test/job-posting-flow.test.ts` | 补回回归测试：带 `jobId` 保存草稿更新原职位不新增记录；审核通过职位编辑后再次提审仍使用原 `jobId`，平台列表同一 `jobId` 只有当前审核任务。 |
| `docs/tasks/api/task-handoff.md` | 记录本轮 CR 阻断、验证、风险和 git 状态。 |

本轮未改 `packages/shared-kernel`、未改 Prisma schema/migration、未改企业端/平台端/小程序页面、未改根依赖/lockfile。

### 验证结果

在 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-job-flow`、分支 `codex/job-api-rebase-jobid-guard-01` 执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api test -- job-posting-flow.test.ts` | 先红后绿；红灯为带 `jobId` 保存草稿返回新 `job-2`，修复后通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

### 未完成风险

1. 当前职位链路仍是 in-memory provider；后续 Prisma repository 必须保持“编辑保存复用原 `jobId/jobGroupId`、再提审只更新当前 auditTask”的口径。
2. 本轮仍未接真实 session/RBAC/file ownership；company scope 仍来自当前 API 临时 session header 边界。
3. `jobId` 作为企业编辑保存请求字段当前收在 API DTO/domain 输入层，shared-kernel 后续若要统一企业端编辑契约，需要补正式请求 DTO 锚点。

### Git 状态

本轮开始时 `codex/job-api-republish-offline-01` worktree 干净，已从当前 HEAD 新建 `codex/job-api-rebase-jobid-guard-01`。完成后待提交文件仅包含 `apps/api` 职位 enterprise/domain/test 与本 handoff。

## 本轮交接：JOB-API-REPUBLISH-OFFLINE-01（2026-06-30）

### 目标与根因

用户复现：职位审核通过 -> 上架 -> 下架 -> 再次上架，页面提示“仅审核通过职位可上架”。

根因：`JobPostingDomainService.publish()` 只允许 `job.status === JobStatus.Approved`；`offline -> published` 被错误拦截。

本轮只改 API 职位状态机，不改企业端、平台端、小程序、shared-kernel、Prisma。上一刀 `JOB-API-DELETE-OFFLINE-01` 保留未回滚。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/jobs/job-posting.domain-service.ts` | `publish()` 状态白名单从仅 `approved` 改为 `approved` / `offline`；错误文案同步为“仅审核通过和已下架职位可上架”。 |
| `apps/api/test/job-posting-flow.test.ts` | 增加回归：审核通过 -> 上架 -> 下架 -> 再上架成功；重复上架仍失败；日志 history 保留 `offline -> published`。 |
| `docs/tasks/api/task-handoff.md` | 记录状态机修复、验证、风险和 git 状态。 |

本轮未改 `packages/shared-kernel`、未改 Prisma schema/migration、未改企业端/平台端/小程序页面、未改根依赖/lockfile。

### 验证结果

在 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-job-flow`、分支 `codex/job-api-republish-offline-01` 执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api test -- job-posting-flow.test.ts` | 先红后绿；红灯为 `offline -> published` 被 `InvalidTransition` 拦截。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

### 未完成风险

1. 当前职位链路仍是 in-memory provider；Prisma adapter 落地时必须保持同一状态机：`approved/offline -> published`，`published` 不允许重复上架。
2. 上架/下架日志目前写在 in-memory audit history；生产应同时保留状态历史/操作日志，且操作日志不承载业务判断。
3. 企业端真实验收仍依赖主集成是否合入本 API commit，并重启 API 服务。

### Git 状态

本轮开始时 `codex/job-api-delete-offline-01` worktree 干净；已从当前 HEAD 新建 `codex/job-api-republish-offline-01`。完成后待提交文件仅包含 `apps/api/src/modules/domain/jobs/job-posting.domain-service.ts`、`apps/api/test/job-posting-flow.test.ts` 与本 handoff。

## 本轮交接：JOB-API-DELETE-OFFLINE-01（2026-06-30）

### 目标与口径

用户最新规则变更：企业端“草稿 / 审核驳回 / 已下架”职位允许删除；“待审核 / 审核通过待上架 / 已上架”不允许删除。本轮只改 API 删除规则和回归测试，不改企业端、平台端、小程序、shared-kernel、Prisma。

接口路径保持不变：

| 方法 | 路径 | 口径 |
| --- | --- | --- |
| `DELETE` | `/api/v1/enterprise/jobs/:jobId` | `draft` / `audit_rejected` / `offline` 可删除；`pending_audit` / `approved` / `published` 返回业务错误。 |

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/jobs/job-posting.domain-service.ts` | 删除状态白名单增加 `JobStatus.Offline`，错误文案同步为“仅草稿、审核驳回和已下架职位可删除”。 |
| `apps/api/test/job-posting-flow.test.ts` | 更新删除回归：已下架职位可删除；删除后详情返回 `JOB_POSTING_NOT_FOUND`，企业职位列表不再返回；待审核、审核通过待上架、已上架仍不可删除。 |
| `docs/tasks/api/task-handoff.md` | 记录本轮规则变更、验证结果、风险和 git 状态。 |

本轮未改 `packages/shared-kernel`、未改 Prisma schema/migration、未改企业端/平台端/小程序页面、未改根依赖/lockfile。

### 验证结果

在 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-job-flow`、分支 `codex/job-api-delete-offline-01` 执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api test -- job-posting-flow.test.ts` | 先红后绿；红灯为已下架职位删除仍被拒绝。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

### 未完成风险

1. 当前删除仍是 in-memory 物理删除；生产 Prisma 仍建议软删除 `deletedAt/archivedAt`，并保留审核、上下架、删除日志。
2. 当前 in-memory 删除会移除职位记录；正式落库必须保证删除不影响 JobAuditHistory/OperationLog 的审计追溯。
3. 企业职位删除接口已在本 API worktree 存在，但主集成未合入前，企业端真实删除仍会阻断。

### Git 状态

本轮开始时 `codex/job-api-miniapp-delete-01` worktree 干净；已从当前 HEAD 新建 `codex/job-api-delete-offline-01`。完成后待提交文件仅包含 `apps/api/src/modules/domain/jobs/job-posting.domain-service.ts`、`apps/api/test/job-posting-flow.test.ts` 与本 handoff。

## 本轮交接：JOB-API-MINIAPP-DELETE-01（2026-06-30）

### 目标与口径

本轮围绕职位流程补两个最小闭环：企业职位删除 API、小程序公开职位 API。不改企业端/平台端/小程序页面，不切 Prisma provider，不做 migration。

新增/调整接口：

| 端 | 方法 | 路径 | 口径 |
| --- | --- | --- | --- |
| 企业端 | `DELETE` | `/api/v1/enterprise/jobs/:jobId` | 仅 `draft`、`audit_rejected` 可删除；成功返回 `{ success:true, data:{ deleted:true } }`。 |
| 小程序 | `GET` | `/api/v1/miniapp/jobs?page=1&pageSize=20&keyword=&city=&experienceRequirement=&educationRequirement=` | 只返回 `published` 职位；按 `publishedAt/latestUpdatedAt/updatedAt` 倒序；分页使用统一 `pagination`。 |
| 小程序 | `GET` | `/api/v1/miniapp/jobs/:jobId` | 只允许查看 `published` 职位；非 published 或不存在返回 404。 |

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/jobs/job-posting.contracts.ts` | Repository port 增加 `listPublished()` 和 `delete(jobId)`。 |
| `apps/api/src/modules/domain/jobs/job-posting.repository.ts` | in-memory 支持 published 列表和物理删除。 |
| `apps/api/src/modules/domain/jobs/job-posting.domain-service.ts` | 增加 `delete()` 业务规则：仅草稿/审核驳回可删；增加 `listPublished()`。 |
| `apps/api/src/modules/apps/enterprise/jobs/job-posting.application-service.ts` | 增加企业职位删除 application 方法，复用 session company scope 和 domain 错误映射。 |
| `apps/api/src/modules/apps/enterprise/jobs/job-posting.controller.ts` | 新增 `DELETE /api/v1/enterprise/jobs/:jobId`。 |
| `apps/api/src/modules/apps/miniapp-bff/miniapp-bff.module.ts` | 接入小程序职位 BFF controller/service 和 `JobsDomainModule`。 |
| `apps/api/src/modules/apps/miniapp/jobs/job-posting.dto.ts` | 新增小程序公开职位 DTO/query DTO，只暴露公开展示字段。 |
| `apps/api/src/modules/apps/miniapp/jobs/job-posting.application-service.ts` | 新增小程序职位列表/详情应用服务，过滤 published、分页、关键词/城市/学历/经验筛选，并裁剪审核字段。 |
| `apps/api/src/modules/apps/miniapp/jobs/job-posting.controller.ts` | 新增小程序职位列表/详情 controller。 |
| `apps/api/test/job-posting-flow.test.ts` | 覆盖删除草稿/驳回成功、待审核/审核通过/已上架不可删除、小程序列表只返回 published、详情不返回非 published、面议 `salaryMode` 不丢。 |
| `docs/tasks/api/task-handoff.md` | 记录新增接口、验证、风险和 git 状态。 |

本轮未改 `packages/shared-kernel`、未改 Prisma schema/migration、未改企业端/平台端/小程序页面、未改根依赖/lockfile。

### 公开 DTO 边界

小程序职位 DTO 当前包含：`jobId`、标题、企业 ID/名称、薪资模式和薪资值、经验/学历、标签、无障碍标签、描述、省市区地址、经纬度、`status=published`、`publishedAt`、`updatedAt`。

明确不返回：`auditTaskId`、`auditType`、`rejectReason`、审核人、审核时间、内部 current audit task 字段。薪资面议通过 `salaryMode='negotiable'` 表达，`salaryMin/salaryMax` 可为 `null`，不使用 `0-100000` 暗示面议。

### 验证结果

在 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-job-flow`、分支 `codex/job-api-miniapp-delete-01` 执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api test -- job-posting-flow.test.ts` | 先红后绿；红灯为小程序职位 application service 缺失。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

### 未完成风险

1. 当前删除为 in-memory 物理删除；Prisma/生产落地建议使用软删除 `deletedAt/archivedAt`，避免丢审计历史、审核历史和操作日志。
2. 当前物理删除会移除职位记录；若历史 auditTaskId 需要查日志，in-memory MVP 可能无法完整保留，这是本轮限制。正式落库必须保留 JobAuditHistory/OperationLog，不让删除影响审计追溯。
3. 小程序公开职位现在复用职位 domain 的 in-memory provider；API 重启会清空职位数据，真实联调长期仍需 Prisma/session/RBAC/file ownership。
4. 小程序公开列表当前按 `publishedAt` 优先、再 `latestUpdatedAt/updatedAt` 倒序；正式 Prisma adapter 需要对应索引。

### Git 状态

本轮开始时 `codex/job-api-audit-current-guard-01` worktree 干净；已从当前 HEAD 新建 `codex/job-api-miniapp-delete-01`。完成后待提交文件应仅包含 `apps/api` 职位 domain/enterprise/miniapp/test 与本 handoff。

## 本轮交接：JOB-API-AUDIT-CURRENT-GUARD-01（2026-06-30）

### 目标与根因

老梁巡查指出：上一刀按 `jobId` 聚合日志后，`jobIdByAuditTaskId` 仍保留旧 `auditTaskId -> jobId` 映射。当前 `review(input.auditTaskId)` 通过旧审核单 ID 也能拿到同一个当前 `JobPostingRecord`，导致旧页面/网络重试可能用第一轮 auditTaskId 审核第二轮当前职位。

本轮收口口径：

1. 审核操作入口必须是“当前 auditTaskId”。
2. 旧 auditTaskId 可以用于日志定位 jobId 并查询历史，但不能用于审核通过/驳回。
3. 平台列表继续每个 `jobId` 只展示一条当前审核任务；日志继续按 `jobId` 聚合全量历史。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/jobs/job-posting.contracts.ts` | `JobPostingRepositoryPort` 增加 `findCurrentByAuditTaskId(auditTaskId)`，区分“日志定位旧任务”和“审核操作当前任务”。 |
| `apps/api/src/modules/domain/jobs/job-posting.repository.ts` | in-memory repository 实现 current guard：只有传入 auditTaskId 等于 job 当前 `auditTaskId` 时才返回记录。 |
| `apps/api/src/modules/domain/jobs/job-posting.domain-service.ts` | `review()` 改用 `findCurrentByAuditTaskId()`；旧审核单 ID 返回 `JOB_POSTING_AUDIT_TASK_NOT_FOUND`。 |
| `apps/api/test/job-posting-flow.test.ts` | 补红灯回归：同一 jobId 第一次提交 -> 驳回 -> 第二次提交后，用第一次 auditTaskId 审核必须失败；当前 auditTaskId 审核成功；旧 auditTaskId 日志仍能聚合全量历史。 |
| `docs/tasks/api/task-handoff.md` | 记录 current guard 修复、验证、风险和 git 状态。 |

本轮未改 `packages/shared-kernel`、未改 Prisma schema/migration、未改企业端/平台端/小程序页面、未改根依赖/lockfile。

### 验证结果

在 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-job-flow`、分支 `codex/job-api-audit-current-guard-01` 执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api test -- job-posting-flow.test.ts` | 先红后绿；红灯为“旧 auditTaskId review 未抛异常”。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

### 未完成风险

1. 当前职位链路仍是 in-memory provider；后续 Prisma adapter 必须同时保留两类查询：`findByAuditTaskId` 用于日志定位历史，`findCurrentByAuditTaskId` 用于审核操作门禁。
2. 正式数据库落地时需要为 current audit task 增加清晰索引/约束或 current 标记，避免历史 auditTask 误操作当前职位。
3. 真实 session/RBAC/file ownership 仍未接入，本轮只收口 auditTask current guard。

### Git 状态

本轮开始时 `codex/job-api-audit-identity-current-01` worktree 干净；已从当前 HEAD 新建 `codex/job-api-audit-current-guard-01`。完成后待提交文件仅包含 `apps/api` 职位 domain/repository/test 与本 handoff。

## 本轮交接：JOB-API-AUDIT-IDENTITY-CURRENT-01（2026-06-30）

### 目标与根因

本轮复核职位审核列表身份、当前态去重和日志聚合规则。不改企业端/平台端/小程序页面，不切 Prisma provider，不做 migration。

结论：

1. 企业名称显示 `%E6%...` 的根因是 API 直接把 `x-enterprise-session-company-name` header 原值写入职位记录；企业端 header 可能经过 URL 编码，API 未解码。
2. 当前 in-memory 职位模型有稳定 `jobId`，同一个职位驳回后再次提交会更新同一个 `JobPostingRecord` 的 `auditTaskId`，因此平台审核列表实际是每个 `jobId` 一条当前记录；本轮补测试锁住这个口径。
3. 日志原先按 `auditTaskId` 分桶查询，重复提审后查询当前 auditTaskId 只能看到当前提交日志，无法看到同 `jobId` 下上一轮提交/驳回历史。
4. 审核操作仍以 `auditTaskId` 为入口，先定位对应 `jobId`；日志接口现在基于该 `jobId` 聚合同一职位全量审核历史。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/apps/enterprise/jobs/job-posting.application-service.ts` | 保存草稿时对 `x-enterprise-session-company-name` 做安全 URL decode，decode 失败则回退原值；避免平台审核列表/详情/日志回显 `%E6%...`。 |
| `apps/api/src/modules/domain/jobs/job-posting.contracts.ts` | Repository port 增加 `listAuditHistoryByJobId(jobId)`，为后续 Prisma adapter 明确按职位聚合日志的边界。 |
| `apps/api/src/modules/domain/jobs/job-posting.repository.ts` | in-memory repository 支持按 `jobId` 汇总全部 audit history，按时间升序返回。 |
| `apps/api/src/modules/domain/jobs/job-posting.domain-service.ts` | 日志接口仍用 `auditTaskId` 定位任务，但返回同一 `jobId` 下全量日志。 |
| `apps/api/test/job-posting-flow.test.ts` | 覆盖 URL 编码公司名解码、同 `jobId` 重复提审后平台列表只有当前任务、日志按 `jobId` 返回提交/驳回/再次提交历史。 |
| `docs/tasks/api/task-handoff.md` | 记录本轮身份/current/log 聚合规则、验证、企业入驻类比边界和风险。 |

本轮未改 `packages/shared-kernel`、未改 Prisma schema/migration、未改企业端/平台端/小程序页面、未改根依赖/lockfile。

### HTTP 复核证据

在本地 API `http://127.0.0.1:3001/api/v1` 用编码 header：

```text
x-enterprise-session-company-name: %E6%9A%96%E7%9B%8A%E7%A7%91%E6%8A%80%E6%9C%89%E9%99%90%E5%85%AC%E5%8F%B8
```

实际结果摘要：

1. 保存草稿返回 `companyName="暖益科技有限公司"`。
2. 同一 `jobId=job-1` 第一次提交、驳回、再次提交后，`GET /api/v1/admin/job-posting-audit-tasks?type=job_posting&page=1&pageSize=20` 对该 `jobId` 仅返回 1 条当前任务，`auditTaskId=job-posting-audit-2`。
3. `GET /api/v1/admin/job-posting-audit-tasks/:auditTaskId/logs?page=1&pageSize=10` 返回同 `jobId` 三条历史：`企业提交职位审核`、`平台审核驳回`、`企业提交职位审核`，`pagination.totalItems=3`。

### 企业入驻类比边界

用户提到“企业注册/入驻也一样”：API 侧后续应保持同一身份口径：

1. 企业注册/入驻应以后端创建并校验的 `companyId` 为主键，企业名称、统一社会信用代码、管理员手机号是唯一性/校验维度，不是前端自造身份。
2. 企业入驻提交审核时必须从 session/company scope 查 `companyId`，不能由前端用公司名称猜测或覆盖。
3. 当前企业入驻链路已有 company scope/session header 的临时边界，但仍不是正式 session/RBAC/Prisma；真实联调前需由后端 session、company current onboarding 状态和 Prisma 记录共同派生。

### 验证结果

在 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-job-flow`、分支 `codex/job-api-audit-identity-current-01` 执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api test -- job-posting-flow.test.ts` | 先红后绿；红灯先复现 URL 编码公司名，随后复现日志仅按当前 auditTaskId 返回一条。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| HTTP 保存草稿/提审/驳回/再次提审/平台列表/日志查询 | 通过，见上方 HTTP 复核证据。 |

### 未完成风险

1. 当前职位链路仍是 in-memory provider，按 `jobId` 聚合日志的 port 已定义；后续 Prisma adapter 必须用 `jobId`/`job_group_id` 建索引和事务写入，不能只按 auditTaskId 查当前日志。
2. 当前平台审核列表是从 jobs map 映射当前记录，天然每个 `jobId` 一条；正式 Prisma 落地时需要显式 current audit task 口径，避免历史审核单摊平到列表。
3. companyName header 解码只是短期兼容；长期应由 API 从后端 session/company 记录取公司名，不应信任前端 header。
4. 企业入驻同类身份边界仍需 Prisma/session/RBAC 正式化，不能让前端用名称/手机号/信用代码自造 `companyId`。

### Git 状态

本轮开始时 `codex/job-api-salary-mode-legacy-500-01` worktree 干净；已从当前 HEAD 新建 `codex/job-api-audit-identity-current-01`。完成后待提交文件仅包含 `apps/api` 职位 BFF/domain/repository/test 与本 handoff。

## 本轮交接：JOB-API-SALARY-MODE-LEGACY-500-01（2026-06-30）

### 目标与根因

用户真实页面仍用旧职位 payload 发布职位，API 返回 500。本轮先复现并查看 API 日志，再做最小兼容修复；不切 Prisma provider、不改企业端/平台端/小程序页面。

复现请求：

```json
{
  "title": "时",
  "city": "杭州市",
  "salaryMin": 0,
  "salaryMax": 0,
  "salaryNegotiable": true,
  "salaryText": "面议",
  "workAddress": "暖益路 88 号",
  "accessibilityTags": ["无障碍办公"],
  "description": "【岗位职责】\n【任职要求】",
  "district": "西湖区",
  "educationRequirement": "初中及以下",
  "experienceRequirement": "应届生",
  "province": "浙江省"
}
```

根因：

1. 旧企业端 payload 使用 `workAddress`，API domain 只读 `address`。
2. `address` 为 `undefined` 时，`JobPostingDomainService.validateSubmission()` 直接执行 `input.address.trim()`，抛 `TypeError: Cannot read properties of undefined (reading 'trim')`。
3. 该错误不是 `JobPostingDomainError`，未被 `mapJobPostingDomainError()` 映射，Nest 返回 500。
4. 同一旧 payload 还用 `salaryNegotiable=true` / `salaryText='面议'` 表示面议；若不兼容，会被新薪资模式误按 range 处理。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/apps/enterprise/jobs/job-posting.dto.ts` | 将企业端保存草稿 HTTP 入参放宽为 BFF DTO，允许旧字段 `salaryNegotiable`、`salaryText`、`workAddress`。 |
| `apps/api/src/modules/apps/enterprise/jobs/job-posting.application-service.ts` | 增加 HTTP 入参规范化：`workAddress -> address`；旧 `salaryNegotiable=true` 或 `salaryText='面议'` 且未传 `salaryMode` 时规范化为 `salaryMode='negotiable'`、`salaryMin/salaryMax=null`；过滤无障碍标签到 shared-kernel 稳定选项。 |
| `apps/api/src/modules/domain/jobs/job-posting.domain-service.ts` | 字符串必填校验先判断类型再 `trim()`，缺 title/description/address 返回 `JOB_POSTING_INVALID_SUBMISSION`，由 apps 层映射为 400，避免 500。 |
| `apps/api/test/job-posting-flow.test.ts` | 增加截图旧 payload 回归：旧面议字段可保存草稿/提交审核，回包不丢 `salaryMode=negotiable`。 |
| `docs/tasks/api/task-handoff.md` | 记录旧 payload 兼容、500 根因、验证和剩余风险。 |

本轮未改 `packages/shared-kernel`、未改 Prisma schema/migration、未切真实 provider、未改企业端/平台端/小程序页面、未改根依赖/lockfile。

### 验证结果

在 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-job-flow`、分支 `codex/job-api-salary-mode-legacy-500-01` 执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api test -- job-posting-flow.test.ts` | 先红后绿；红灯复现 `undefined.trim()`。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |
| `curl POST /api/v1/enterprise/jobs/drafts` 使用截图旧 payload | 返回 `201`、`success=true`、`data.salaryMode='negotiable'`、`salaryMin/salaryMax=null`。 |
| `curl POST /api/v1/enterprise/jobs/drafts` 缺 `address/workAddress` | 返回 `400 Bad Request`，不再 500。 |

### 未完成风险

1. 当前 HTTP 错误包仍是 Nest 默认 `{ message, error, statusCode }`，不是 API 统一 `{ success:false,error }` 包裹；本轮只保证不再 500，统一错误体建议单独小刀处理。
2. 旧 payload 缺 `headcount/latitude/longitude` 时，API BFF 使用 MVP 兼容默认值 `headcount=1`、`latitude=0`、`longitude=0`；前端新 adapter 后续应按 shared-kernel 新契约显式提交。
3. 职位链路仍是 in-memory provider，真实 Prisma/session/RBAC/file ownership 不在本刀范围。

### Git 状态

本轮开始时 `codex/job-api-salary-mode-01` worktree 干净；已从当前 HEAD 新建 `codex/job-api-salary-mode-legacy-500-01`。完成后待提交文件仅包含 `apps/api` 企业职位 BFF/domain/test 与本 handoff。

## 本轮交接：JOB-API-SALARY-MODE-01（2026-06-30）

### 目标与判断

本轮处理职位薪资“面议”真实契约与 API 校验。不切 Prisma provider、不新增数据库迁移、不改企业端/平台端/小程序页面。

结论：

1. 职位薪资模式已进入 `packages/shared-kernel` 共享契约，新增 `JobSalaryMode = 'range' | 'negotiable'`。
2. `SubmitJobPostingRequestDto` 已改为显式薪资模式：
   - `salaryMode='range'` 时必须提供 `salaryMin/salaryMax`。
   - `salaryMode='negotiable'` 时 `salaryMin/salaryMax` 可为空、`null` 或忽略。
3. `JobPostingDto`、`JobPostingAuditTaskDto` 已稳定返回 `salaryMode`；审核任务也可回传 `salaryMin/salaryMax`，便于平台详情/列表 adapter 不丢薪资模式。
4. API domain 层已补运行时校验：`range` 校验 `0 <= salaryMin <= salaryMax <= 100000`；`negotiable` 跳过薪资范围校验并统一回写 `salaryMin=null/salaryMax=null`。
5. 为短期联调兼容，API 内部仍接受旧 payload：如果未传 `salaryMode` 但传了数字型 `salaryMin/salaryMax`，按 `range` 规范化；新契约和回包仍以 `salaryMode` 为准。

### 前端接入说明

企业端/平台端/小程序 adapter 后续应优先使用：

| 字段 | 说明 |
| --- | --- |
| `salaryMode: 'range'` | 展示区间薪资；读取 `salaryMin/salaryMax`。 |
| `salaryMode: 'negotiable'` | 展示“面议”；不要把空值或 `0-100000` 展示成具体金额。 |
| `salaryMin/salaryMax` | `range` 必填；`negotiable` 可为 `null` 或缺省。 |

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `packages/shared-kernel/src/contracts/index.ts` | 新增 `JobSalaryMode`、拆分职位提交 DTO 为 range/negotiable 两种形状，列表/详情/审核任务 DTO 回传 `salaryMode`。 |
| `packages/shared-kernel/type-tests/enterprise-contracts.typecheck.ts` | 增加企业端职位提交 range 与 negotiable 契约样例。 |
| `packages/shared-kernel/type-tests/admin-contracts.typecheck.ts` | 锁住平台审核任务 DTO 的 `salaryMode` 字段。 |
| `apps/api/src/modules/domain/jobs/job-posting.contracts.ts` | API 内部保留旧 payload 兼容形状，但 shared-kernel 不再暴露旧契约。 |
| `apps/api/src/modules/domain/jobs/job-posting.domain-service.ts` | 增加薪资模式规范化和 domain 校验；`negotiable` 不做范围校验。 |
| `apps/api/src/modules/domain/jobs/job-posting.repository.ts` | 平台审核任务列表/详情映射回传薪资模式和薪资字段。 |
| `apps/api/test/job-posting-flow.test.ts` | 覆盖 range 合法、range 倒挂/越界拒绝、negotiable 不填薪资可保存并提交、审核任务不丢 `salaryMode`。 |
| `docs/tasks/api/task-handoff.md` | 记录本轮契约、验证、风险和前端接入说明。 |

本轮未改 Prisma schema/migration、未切真实 provider、未改企业端/平台端/小程序页面、未改根依赖/lockfile。

### 验证结果

在 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-job-flow`、分支 `codex/job-api-salary-mode-01` 执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api test -- job-posting-flow.test.ts` | 先红后绿；红灯确认为审核任务缺 `salaryMode`。 |
| `pnpm --filter @nuanyi/shared-kernel typecheck` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel lint` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel build` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

`@nuanyi/shared-kernel` 当前没有独立 `test` script；本轮用 type-test/typecheck、lint、build 作为 shared-kernel 验证。

### 未完成风险

1. 当前职位链路仍是 in-memory provider，薪资模式尚未落 Prisma 字段；后续 `JOB-API-PRISMA-01` 需要同步 schema/adapter 映射。
2. 企业认证状态仍依赖短期 header `x-enterprise-session-company-auth-status: approved`，生产化应由 API 从 session/company current onboarding 状态派生。
3. 真实 session/RBAC/file ownership 仍不是本刀范围。
4. API 当前保留旧 payload 兼容：未传 `salaryMode` 但传 `salaryMin/salaryMax` 会按 `range` 处理；前端新代码不应继续依赖旧形状。

### Git 状态

本轮开始时 `codex/job-api-company-auth-source-01` worktree 干净；已从当前 HEAD 新建 `codex/job-api-salary-mode-01`。完成后待提交文件仅包含 `packages/shared-kernel` 职位契约/type-test、`apps/api` 职位 domain/repository/test 与本 handoff。

## 本轮交接：JOB-API-COMPANY-AUTH-SOURCE-01（2026-06-30）

### 目标与判断

本轮复核“企业已入驻成功但无法发布职位”的 API 侧原因。不切 Prisma provider、不改企业端/平台端/小程序页面、不实现真实 session/RBAC。

结论：

1. 当前 API 保存职位草稿确实依赖 `x-enterprise-session-company-auth-status` 判断企业是否已通过入驻审核。
2. `EnterpriseJobPostingApplicationService.saveDraft()` 中只有 header 值等于 `approved` 才向 domain 传 `companyAuthStatus='approved'`；缺失或其他值都会按 `platform_pending` 处理，并由 domain 返回 `JOB_POSTING_COMPANY_NOT_APPROVED`，HTTP 映射为 409。
3. 这能解释用户反馈：企业端如果已经切到职位 API，但未透传企业认证状态 header，即使企业入驻页面显示通过，API 仍会拒绝发布职位。
4. 短期 MVP 联调建议：企业端从当前 session/company onboarding 状态中透传 `x-enterprise-session-company-auth-status: approved`，可让页面验收继续。
5. 长期正确方案：API 不应信任前端可伪造 header；企业认证结果应由 API 从后端 session/company scope + company current onboarding 状态派生，并接 RBAC/company scope、Prisma 持久化和文件归属。

### 当前请求边界

企业端保存职位草稿至少需要：

| Header | 当前用途 | 缺失/错误结果 |
| --- | --- | --- |
| `x-enterprise-session-company-id` | 企业 company scope。 | 缺失返回 401。 |
| `x-enterprise-session-account-id` | 企业账号 scope。 | 缺失返回 401。 |
| `x-enterprise-session-company-name` | 当前临时回显企业名；缺失时回退 companyId。 | 不阻断。 |
| `x-enterprise-session-company-auth-status` | 当前临时职位发布前置认证状态。 | 非 `approved` 时按 `platform_pending`，保存职位返回 409。 |

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/test/job-posting-flow.test.ts` | 增加企业认证状态边界回归：domain 层 `approved` 可保存草稿；application 层缺 `companyAuthStatus` header 会被映射为 409。 |
| `docs/tasks/api/task-handoff.md` | 记录短期 MVP header 透传建议、长期 API 派生认证状态方案和剩余风险。 |

本轮未改 API runtime、未改 shared-kernel、未改 Prisma schema/migration、未改企业端/平台端/小程序页面、未改根依赖/lockfile。

### 验证结果

在 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-job-flow`、分支 `codex/job-api-company-auth-source-01` 执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api test` | 通过，包含职位企业认证 header 边界回归。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

### 未完成风险

1. 当前职位发布认证状态仍可由前端 header 伪造，只适合短期 MVP 联调，不可作为生产安全边界。
2. 企业端若只传 companyId/accountId，不传 `x-enterprise-session-company-auth-status: approved`，API 会返回 409，用户表现为“已入驻但不能发布职位”。
3. 后续 `JOB-API-COMPANY-AUTH-SOURCE-02` 建议：API 从后端 session/company current onboarding 状态派生 `CompanyAuthStatus`，并补 HTTP E2E 覆盖 approved/pending/rejected 三态。
4. 真实 Prisma/session/RBAC/file ownership 仍未接入；当前职位链路仍是 in-memory provider。

### Git 状态

本轮开始时 `codex/job-api-real-flow-check-02` worktree 干净；已从当前 HEAD 新建 `codex/job-api-company-auth-source-01`。完成后待提交文件应仅包含 `apps/api/test/job-posting-flow.test.ts` 与 `docs/tasks/api/task-handoff.md`。

## 本轮交接：JOB-API-REAL-FLOW-CHECK-02（2026-06-30）

### 目标与判断

本轮只复核“企业端新增职位并提交审核后，平台侧是否能收到职位审核任务”。不切 Prisma provider、不改企业端/平台端/小程序页面、不扩职位功能。

结论：

1. API 已有职位发布/提交审核/平台审核列表闭环接口，且 HTTP 实测同一 in-memory provider 下可从企业提交流转到平台审核列表。
2. 用户截图里的蓝条文案 `当前为企业端职位 mock 页面验收数据；真实接口接入后由 adapter 切换到 API。` 与主集成企业端代码一致，说明企业端职位页面当前仍在 mock adapter，不是 API 没收到审核任务。
3. 当前 API HTTP 服务启动会初始化 `PrismaService`，因此启动 API 需要有效 `DATABASE_URL`。使用缺失 `DATABASE_URL` 会 P1012；使用错误账号会 P1000。用 `.env.example` 里的 `postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp` 本地启动成功。

### API 路由复核

企业端：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `POST` | `/api/v1/enterprise/jobs/drafts` | 保存职位草稿，需要企业 session headers 和 `x-enterprise-session-company-auth-status: approved`。 |
| `POST` | `/api/v1/enterprise/jobs/:jobId/submit` | 提交平台审核，返回 `auditTaskId` 与 `status=pending_audit`。 |
| `GET` | `/api/v1/enterprise/jobs` | 企业职位列表。 |
| `GET` | `/api/v1/enterprise/jobs/:jobId` | 企业职位详情。 |
| `POST` | `/api/v1/enterprise/jobs/:jobId/publish` | 审核通过后上架。 |
| `POST` | `/api/v1/enterprise/jobs/:jobId/offline` | 已上架职位下架。 |

平台端：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/api/v1/admin/job-posting-audit-tasks?type=job_posting&page=1&pageSize=10&status=pending_audit` | 职位审核任务列表。 |
| `GET` | `/api/v1/admin/job-posting-audit-tasks/:auditTaskId` | 职位审核详情。 |
| `POST` | `/api/v1/admin/job-posting-audit-tasks/:auditTaskId/reviews` | 平台审核，通过/驳回；审核人来自 `x-admin-session-account-id`。 |
| `GET` | `/api/v1/admin/job-posting-audit-tasks/:auditTaskId/logs?page=1&pageSize=10` | 审核日志分页。 |

### HTTP 复核证据

启动命令：

```bash
DATABASE_URL='postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp' PORT=4311 pnpm --filter @nuanyi/api start:dev
```

Base URL：`http://127.0.0.1:4311/api/v1`。

实际请求摘要：

1. `GET /api/v1/health` 返回 200；但当前 body 仍包含旧字段 `sampleStatus`，这是历史健康检查口径风险，非本轮职位链路根因。
2. `POST /api/v1/enterprise/jobs/drafts` 使用 headers：
   - `x-enterprise-session-company-id: company-real-flow-check`
   - `x-enterprise-session-account-id: enterprise-account-real-flow-check`
   - `x-enterprise-session-company-name: 暖益联调企业`
   - `x-enterprise-session-company-auth-status: approved`
   返回 `success=true`，`data.jobId=job-1`，`status=draft`。
3. `POST /api/v1/enterprise/jobs/job-1/submit` 返回 `success=true`，`data.auditTaskId=job-posting-audit-1`，`status=pending_audit`，`auditType=job_posting`。
4. `GET /api/v1/admin/job-posting-audit-tasks?type=job_posting&page=1&pageSize=10&status=pending_audit` 返回 `success=true`，列表中匹配到同一条：
   - `auditTaskId=job-posting-audit-1`
   - `title=联调客服专员`
   - `companyId=company-real-flow-check`
   - `status=pending_audit`

因此 API 侧职位审核任务列表能收到企业端提交的审核记录。

### 前端联调环境变量复核

主集成前端代码实际变量名如下：

| 端 | 文件 | 变量 | 口径 |
| --- | --- | --- | --- |
| 企业端职位 | `apps/enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter.ts` | `NEXT_PUBLIC_ENTERPRISE_JOB_API_SOURCE` | 只有值为 `api` 才走真实 API；否则默认 `mock`，并显示 mock 蓝条。 |
| 企业端职位 | 同上 | `NEXT_PUBLIC_API_BASE_URL` 或 `NEXT_PUBLIC_NUANYI_API_BASE_URL` | API base URL。 |
| 平台端职位审核 | `apps/admin-web/src/features/platform-pages/audit/job-audit-api.ts` | `NEXT_PUBLIC_JOB_AUDIT_API_SOURCE` | 只有值为 `api` 才走真实 API；否则默认 mock。 |
| 平台端职位审核 | 同上 | `NEXT_PUBLIC_API_BASE_URL` | API base URL。 |

推荐联调配置：

```bash
NEXT_PUBLIC_ENTERPRISE_JOB_API_SOURCE=api
NEXT_PUBLIC_JOB_AUDIT_API_SOURCE=api
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:4311/api/v1
```

注意：API 也必须带有效 `DATABASE_URL` 启动，即使职位链路当前仍用 in-memory repository，因为 Nest 启动阶段会初始化全局 PrismaService。

### 接口/DTO 后续边界

老梁于 2026-06-30 补充职位字段规则 v1，本轮只记录边界和缺口，不改 Prisma/provider，不临时扩前端页面逻辑。

| 字段/规则 | 产品口径 v1 | 当前 API 状态 | 下一刀建议 |
| --- | --- | --- | --- |
| 职位标题 | 必填，14 个字以内。 | 当前仅校验非空并 trim，未限制 14 字。 | `JOB-API-JOB-VALIDATION-01` 在 API 边界补 14 字运行时校验，并同步 shared-kernel DTO/错误码说明。 |
| 职位详情 | 富文本，按纯文本长度 5000 字以内，必填；不能信任前端。 | 当前仅校验 `description.trim()` 非空；未区分富文本/纯文本，未做 5000 字纯文本长度校验。 | 先在 shared-kernel 明确 `description` 是富文本还是增加 `descriptionPlainText`/服务端 strip HTML 规则，再在 API 做纯文本长度校验。 |
| 详细地址 | 必填，30 字以内。 | 当前仅校验 `address.trim()` 非空，未限制 30 字。 | API runtime 补 30 字校验；Prisma 字段长度约束待持久化刀再评估。 |
| 无障碍适配 | 最多 3 个标签；单个标签 6 个字以内。 | 当前接受 `accessibilityTags ?? []`，未限制数量或单项长度。 | API 边界校验数组长度和单项长度，shared-kernel 如需 `AccessibilityTag` option 也要同步。 |
| 薪资范围 | 最低 0、最高 100000，人民币元；支持“面议”。面议时最低/最高薪资可不填或走约定空值/标记字段，后续 DTO 要明确。 | 当前 `SubmitJobPostingRequestDto.salaryMin/salaryMax` 必填 number；API 校验 `salaryMin <= 0` 不合法，因此不支持 0，也不支持面议/空值。 | 先做 shared-kernel 契约决策：建议新增 `salaryMode: 'range' | 'negotiable'`，range 时校验 `0 <= min <= max <= 100000`，negotiable 时薪资字段可空或忽略；再改 API 和前端 adapter。 |
| 审核驳回原因、备注、日志原因 | 100 字以内。 | 审核驳回原因已校验必填且 100 字以内；日志 remark 复用驳回原因时满足，但普通备注/日志原因尚未有独立写入口。 | 保持驳回原因现状；后续新增备注/日志原因写接口时统一套 100 字校验。 |
| 福利待遇、工作时间、岗位标签、招聘人数 | 后续再定。 | 当前 `headcount > 0`，福利/工作时间/标签仅透传，无更多规则。 | 暂不新增强规则，等待产品口径。 |

当前 API 已满足的 v1 子集：职位标题必填、职位详情必填、详细地址必填、审核驳回原因必填且 100 字以内、招聘人数正整数。未满足项均已列为下一刀风险，不能把当前 API 宣称为完整字段规则 v1。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `docs/tasks/api/task-handoff.md` | 记录职位真实 API 接通复核、HTTP 验证证据、前端 adapter 环境变量、启动前置和剩余风险。 |

本轮未改 `apps/api` runtime、未改 `packages/shared-kernel`、未改 Prisma schema/migration、未改企业端/平台端/小程序页面、未改根依赖/lockfile。

### 验证结果

在 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-job-flow`、分支 `codex/job-api-real-flow-check-02` 执行：

| 命令 | 结果 |
| --- | --- |
| `DATABASE_URL='postgresql://nuanyi:nuanyi_dev_password@127.0.0.1:5432/nuanyi_mvp' PORT=4311 pnpm --filter @nuanyi/api start:dev` | 通过，API 启动于 `http://127.0.0.1:4311/api/v1`；验证后已停止。 |
| `curl` 保存草稿、提交审核、平台职位审核列表查询 | 通过，平台列表匹配同一 `auditTaskId=job-posting-audit-1`。 |
| `pnpm --filter @nuanyi/api test` | 通过，包含职位状态流回归。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

### 未完成风险

1. 用户现场若仍看到企业端职位 mock 蓝条，优先检查企业端是否设置 `NEXT_PUBLIC_ENTERPRISE_JOB_API_SOURCE=api` 并重启 Next dev server。
2. 平台端职位审核页若仍看不到新任务，优先检查 `NEXT_PUBLIC_JOB_AUDIT_API_SOURCE=api` 和 `NEXT_PUBLIC_API_BASE_URL` 是否指向同一个 API 实例；in-memory 数据只存在于同一个 API 进程内。
3. API 当前职位链路仍是 in-memory provider，API 重启会清空职位/审核任务；真实 Prisma 持久化仍未接通。
4. API 启动依赖有效 `DATABASE_URL`，否则会因全局 PrismaService 初始化失败而无法提供 HTTP 服务。
5. `GET /api/v1/health` 当前仍返回 `sampleStatus`，与早期“health 不暴露业务状态示例”的口径不一致；本轮未扩修，建议单独小刀处理。

### Git 状态

本轮开始时 `codex/api-job-prisma-migration-plan` worktree 干净；已从当前 HEAD 新建 `codex/job-api-real-flow-check-02`。完成后应只有 `docs/tasks/api/task-handoff.md` 文档变更待提交。

## 本轮交接：JOB-API-PRISMA-MIGRATION-PLAN-01（2026-06-30）

### 目标与判断

本轮只为 `JOB-API-PRISMA-01` 做迁移和 adapter 准备：复核当前 schema、`JobPostingRepositoryPort` 与 in-memory 状态流，沉淀 migration 审查清单、事务边界、测试策略和回滚风险。没有生成真实 migration，没有执行数据库迁移，没有切换 Prisma provider，也没有新增 runtime skeleton。

### 复核结论

1. `prisma/schema.prisma` 的 `Job`、`JobAuditTask`、`JobAuditHistory`、`JobOperationLog` 可以覆盖当前 `JobPostingRepositoryPort` 的最小状态流：保存草稿、提交审核、审核通过/驳回、上架、下架、企业列表、平台审核列表、审核日志分页。
2. 当前 port 是同步内存接口，正式 Prisma adapter 可能需要保持 domain service 语义不变，同时在 repository 内部用事务完成多表写入；本刀不扩 port，下一刀如必须引入异步接口或事务上下文，应单独评估并同步改测试。
3. schema 使用 `DateTime`/`Decimal`，当前 DTO/domain 使用 ISO string 和 number；下一刀 adapter 必须集中处理 Date/Decimal 与 DTO 的映射，不允许把 Prisma 类型泄漏到 controller。
4. `JobAuditHistory` 与 `JobOperationLog` 当前 schema 分表；当前 in-memory 只维护 `auditHistories` 并由日志接口复用。下一刀要明确是否双写 history/log：状态判断只读状态和审核任务，操作日志只留痕，不承载业务判断。
5. 当前 schema 没有唯一约束锁定同一职位组的展示版本；已上架编辑生成新版本、审核通过后替换小程序展示版本仍是后续设计点，不能在本刀假装已经生产化。

### JOB-API-PRISMA-01 迁移审查清单

1. migration 生成后先人工审查 SQL，不直接应用到共享环境；确认只新增 `jobs`、`job_audit_tasks`、`job_audit_histories`、`job_operation_logs`，不改 provider、不引入 PostgreSQL enum。
2. 确认 desc 索引与 Prisma schema 对齐：`jobs(company_id, updated_at desc)`、`jobs(status, updated_at desc)`、`job_audit_tasks(audit_type, status, latest_updated_at desc)`、`job_audit_tasks(company_id, latest_updated_at desc)`、history/log 的 `created_at desc`。
3. 外键回滚策略：如果迁移失败，应能整段回滚新增表；正式落地前不要写入生产数据，也不要让 in-memory provider 被 migration 状态绑死。
4. 字段长度/枚举：职位状态、审核状态仍以 shared-kernel 为契约源，数据库字段继续用 string；如果后续要加长度限制或 check constraint，需要先确认公共底座状态不会频繁变更。
5. 种子/历史数据：当前 dev/in-memory 数据不迁移；正式接入时若已有演示数据，需要单独 seed，不在 migration 里混入业务数据。

### Repository Adapter 事务边界

1. `save`：创建 `Job` 草稿，一次写入职位主表，返回 DTO 所需字段；不得创建审核任务。
2. `createAuditTask`：同一事务内更新 `Job.status/submittedAt/latestUpdatedAt`、创建或刷新 `JobAuditTask`、写 `JobAuditHistory` 和 `JobOperationLog` 的提交记录。
3. `update`：审核、上架、下架等状态变更必须在事务内更新 `Job`、关联当前 `JobAuditTask`、追加 history/log；操作日志不参与业务判断。
4. 查询：企业职位列表按 `companyId + updatedAt desc`；平台审核列表按 `auditType/status/latestUpdatedAt desc`；日志分页按 auditTaskId + createdAt，接口层继续返回统一 pagination。
5. 错误语义：not found、非法状态流、权限/session 缺口继续由 app/domain 现有错误映射负责，Prisma adapter 不直接抛 Nest HTTP 异常。

### 测试策略

1. 默认 `pnpm --filter @nuanyi/api test` 继续不依赖本地 Postgres，保持当前页面联调稳定。
2. 新增 repository-level contract test 时，优先用可注入 Prisma mock 或独立 integration 命令；不要把普通 API test 变成本地数据库强依赖。
3. `JOB-API-PRISMA-01` 至少覆盖：提交审核事务写入、审核通过/驳回事务写入、日志分页排序、Date/Decimal 映射、非法状态转换不写半截数据。
4. provider 切换要分环境或测试 module 小步进行；默认运行仍可回退到 in-memory provider，直到 session/RBAC/Prisma 都具备联调门禁。

### 本轮实际改动

| 文件 | 内容 |
| --- | --- |
| `docs/tasks/api/task-handoff.md` | 新增 `JOB-API-PRISMA-MIGRATION-PLAN-01` 迁移/adapter 计划，记录 schema-port 复核、迁移审查清单、事务边界、测试策略、风险和 git 状态。 |

本轮未改 `prisma/schema.prisma`、未改 `apps/api` runtime、未改 `packages/shared-kernel`、未改根依赖/lockfile、未改企业端/平台端/小程序。

### 验证结果

在 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-job-flow`、分支 `codex/api-job-prisma-migration-plan` 执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm exec prisma format --schema prisma/schema.prisma` | 通过，未产生 schema diff。 |
| `DATABASE_URL='postgresql://nuanyi:nuanyi@localhost:5432/nuanyi?schema=public' pnpm exec prisma validate --schema prisma/schema.prisma` | 通过。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

说明：本轮只改文档，不改测试或 runtime；未运行 `pnpm --filter @nuanyi/api test`，原因是没有触碰运行逻辑或测试。

### 未完成风险

1. 真实 Prisma migration 尚未生成或应用；当前表不存在，不能把 schema 计划当作持久化已完成。
2. 真实 Prisma adapter 尚未实现；当前页面联调仍走 in-memory provider，重启丢数据。
3. 真实 session/RBAC/file ownership 未接入；职位发布审核权限仍需后续接公共底座权限和企业 scope。
4. 已上架编辑的新版本替换、小程序展示版本索引、职位文件归属和地图 provider 仍是后续切片。
5. Git 历史曾提示 loose objects/gc 警告；本刀不做仓库清理。

### JOB-API-PRISMA-01 入口条件

1. 主集成确认接受 schema-only 提交和本迁移计划。
2. 明确测试数据库或 Prisma mock 策略，不让默认 API test 依赖本地 Postgres。
3. 先生成 migration 并审 SQL，再实现可运行事务 adapter；禁止重新提交全方法 throw skeleton。
4. provider 切换必须有开关或测试专用 module，确保当前 in-memory 页面联调可回退。

### Git 状态

本轮开始时位于 `codex/api-job-prisma-schema`，HEAD 为 `9491217 fix(api): keep job prisma schema only` 且 worktree 干净；已从当前 HEAD 新建并切换 `codex/api-job-prisma-migration-plan`。完成后应只有 `docs/tasks/api/task-handoff.md` 文档变更待提交。

## 本轮交接：JOB-API-PRISMA-SCHEMA-01-CR（2026-06-30）

### 目标与判断

本轮是职位发布/审核 API 持久化第一刀，只做 schema 准备，不落 migration、不切换生产 provider、不接真实 session/RBAC/file ownership，也不影响当前 in-memory 页面联调环境。

组长 CR 后补刀结论：

1. `PrismaJobPostingRepository` throw skeleton 属于运行时代码占位，即使未注册也不进入主集成；本轮已删除，保持 schema-only。
2. 当前 Prisma 支持复合索引字段 `sort: Desc`，已把列表/日志默认倒序查询相关索引显式标记为 Desc，和 handoff 里的 PostgreSQL 索引目标一致。

### 实际改动

| 文件 | 内容 |
| --- | --- |
| `prisma/schema.prisma` | 新增 `Job`、`JobAuditTask`、`JobAuditHistory`、`JobOperationLog` 四个模型；状态字段均为 `String`，未使用 PostgreSQL enum；企业职位列表、平台审核列表、日志分页相关索引显式使用 `sort: Desc`。 |
| `apps/api/src/modules/domain/jobs/job-posting.prisma-repository.ts` | CR 修正中删除该未注册 throw skeleton；下一刀真正实现事务 adapter 前，不在运行时代码保留占位实现。 |
| `docs/tasks/api/task-handoff.md` | 更新本轮 CR 修正、验证、风险和下一刀建议。 |

### Prisma 模型与索引

1. `Job`：职位主记录/当前版本，覆盖职位组、企业、发布账号、标题、薪资、人数、经验/学历、标签、无障碍标签、详情、工作时间、福利、地址、经纬度、状态、驳回原因和关键时间。索引：`companyId + updatedAt desc`、`status + updatedAt desc`、`jobGroupId`。
2. `JobAuditTask`：职位审核任务，覆盖 `auditType`、职位、职位组、企业、标题、状态、驳回原因、提交/审核/最近更新时间、审核人。索引：`auditType + status + latestUpdatedAt desc`、`jobId`、`companyId + latestUpdatedAt desc`。
3. `JobAuditHistory`：状态历史，覆盖审核任务、职位、前后状态、operation、operatorId、remark、createdAt。索引：`auditTaskId + createdAt desc`、`jobId + createdAt desc`。
4. `JobOperationLog`：操作日志，覆盖审核任务、职位、operation、operatorId、remark、createdAt。索引：`auditTaskId + createdAt desc`、`jobId + createdAt desc`。

### 验证结果

在 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-job-flow`、分支 `codex/api-job-prisma-schema` 执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm exec prisma format --schema prisma/schema.prisma` | 通过。 |
| `DATABASE_URL='postgresql://nuanyi:nuanyi@localhost:5432/nuanyi?schema=public' pnpm exec prisma validate --schema prisma/schema.prisma` | 通过，确认当前 Prisma 支持 `sort: Desc` 索引语法。 |
| `pnpm --filter @nuanyi/api test` | 通过，当前仍走 in-memory provider。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

说明：直接运行不带 `DATABASE_URL` 的 `prisma validate` 会因本地环境缺少 `DATABASE_URL` 报 P1012，本轮使用临时占位连接串只做 schema 语法/关系验证，没有连接数据库。

### 触碰范围

| 范围 | 是否触碰 | 说明 |
| --- | --- | --- |
| `prisma/schema.prisma` | 是 | 只加模型和索引，未生成 migration。 |
| `apps/api` | 是 | CR 修正删除未注册 Prisma repository throw skeleton；未切换 provider，未改当前 in-memory 运行逻辑。 |
| `packages/shared-kernel` | 否 | 未改共享契约。 |
| 根依赖/lockfile | 否 | 未改依赖和 lockfile。 |
| 企业端/平台端/小程序 | 否 | 未改三端 UI 或 adapter。 |

### 未完成风险

1. 本刀不是持久化接通：当前运行仍使用 `JobPostingRepository` in-memory provider；没有任何 Prisma repository runtime skeleton 保留。
2. 未生成 Prisma migration，也未执行数据库迁移；主集成环境不能据此认为表已存在。
3. schema 字段以当前 DTO/状态机为准，已上架编辑生成新版本、替换小程序展示版本、真实文件归属和地图 provider 仍需后续细化。
4. 真实 session/RBAC 未接入，平台审核权限仍需后续接 `PlatformPermissionCode.AuditReview`。
5. Decimal 经纬度映射到 API number 的转换要在下一刀 repository adapter 中明确处理。

### 下一刀建议

`JOB-API-PRISMA-01`：

1. 生成并审查 migration，不直接影响当前 in-memory 联调环境。
2. 新增可运行的 Prisma repository 事务 adapter，覆盖 `save`、`createAuditTask`、`update`、`appendAuditHistory`；不要再提交全方法 throw 的 runtime skeleton。
3. 增加 repository-level integration test，可用测试数据库或 Prisma mock，但不要让普通 API test 依赖本地 Postgres。
4. 再由配置或测试专用 module 小步切换 provider，避免直接破坏当前页面测试链路。

### Git 状态

本轮开始前位于 `codex/api-job-persist-prep` 且 worktree 干净，基线为 `168a553 refactor(api): prepare job repository persistence port`；已从当前 HEAD 新建并切换 `codex/api-job-prisma-schema`。CR 修正完成后待提交文件仅包含 `prisma/schema.prisma`、删除 `apps/api/src/modules/domain/jobs/job-posting.prisma-repository.ts`、`docs/tasks/api/task-handoff.md`。

## 本轮交接：JOB-API-PERSIST-PREP-01（2026-06-30）

### 目标与判断

本轮只做职位发布/审核 API 的持久化准备，不落 Prisma migration、不改数据库结构、不接真实 session/RBAC/file ownership。核心是把 domain service 从内存 repository 具体实现上解耦，形成未来 Prisma repository 可替换的最小 port。

### 持久化实体边界复核

后续 Prisma 落地建议拆为三类实体：

1. `Job`：职位主记录/当前版本，字段至少覆盖 `jobId`、`jobGroupId`、`companyId`、`companyName`、发布账号、标题、薪资、招聘人数、经验/学历、标签、无障碍标签、详情、工作时间、福利、地址、经纬度、`status`、驳回原因、创建/更新/提交/审核/上架/下架时间。
2. `JobAuditTask` / 状态历史：审核任务 ID、`AuditType.JobPosting`、职位 ID、职位组 ID、状态流转前后值、提交/审核时间、审核人、驳回原因、最近更新时间。当前实现仍把 auditTaskId 放在 `JobPostingRecord` 上，Prisma 落地时应拆表并以当前任务关联职位版本。
3. `JobAuditLog` / 操作日志：日志 ID、auditTaskId、jobId、operation、operatorId、time、remark。操作日志只做留痕，不承载业务判断。

### 实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/jobs/job-posting.contracts.ts` | 新增 `JOB_POSTING_REPOSITORY` token 和 `JobPostingRepositoryPort`，列出职位、审核任务、状态历史/日志所需最小 repository 方法。 |
| `apps/api/src/modules/domain/jobs/job-posting.repository.ts` | 内存 repository 显式实现 `JobPostingRepositoryPort`，保持 dev fixture 语义不变。 |
| `apps/api/src/modules/domain/jobs/job-posting.domain-service.ts` | domain service 改为注入 repository port，不再依赖内存 repository 具体类；状态机语义不变。 |
| `apps/api/src/modules/domain/jobs/jobs.module.ts` | 将 `JOB_POSTING_REPOSITORY` 绑定到当前内存 repository，未来 Prisma repository 可替换该 provider。 |
| `apps/api/test/job-posting-flow.test.ts` | 增加 spy repository port 回归，证明状态流通过 port 工作且审核流不变。 |
| `docs/tasks/api/task-handoff.md` | 更新本轮 handoff、验证、Prisma 落地清单与风险。 |

### 验证结果

在 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-job-flow`、分支 `codex/api-job-persist-prep` 执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api test` | 通过，包含企业入驻 current guard、职位状态流、日志分页和 repository port 回归。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

本轮未触碰 shared-kernel 源码，未运行 shared-kernel 验证。

### 后续 JOB-API-PRISMA-01 清单

建议按小步落地：

1. Prisma schema：新增 `jobs`、`job_audit_tasks`、`job_audit_histories`、`job_operation_logs`，字段先用 varchar 状态，避免 PostgreSQL enum 频繁迁移。
2. 事务：`submitForAudit` 需在一个事务内更新职位状态、创建/更新审核任务、写状态历史和操作日志；`review`、`publish`、`offline` 同理。
3. 索引：`jobs(company_id, updated_at desc)`、`jobs(status, updated_at desc)`、`job_audit_tasks(audit_type, status, latest_updated_at desc)`、`job_audit_tasks(job_id)`、`job_audit_histories(audit_task_id, created_at)`、`job_operation_logs(audit_task_id, created_at)`。
4. 版本边界：已上架职位编辑后应创建新职位版本并关联同一 `jobGroupId`，审核通过后替换小程序展示版本；本轮未实现。
5. session/RBAC：企业端写操作必须绑定真实 company scope/accountId；平台审核必须校验 `PlatformPermissionCode.AuditReview`。
6. 文件/地址：如后续职位支持附件、地图选点或企业 logo 展示，需接文件归属和地图 provider，不在 repository port 内硬塞外部服务。

### 触碰范围

| 范围 | 是否触碰 | 说明 |
| --- | --- | --- |
| `apps/api` | 是 | 只改职位 domain repository port、模块 provider、回归测试和 handoff。 |
| `packages/shared-kernel` | 否 | 未改源码或类型测试。 |
| Prisma/schema/migration | 否 | 未改数据库结构。 |
| 根依赖/lockfile | 否 | 未改依赖和 lockfile。 |
| 三端 UI | 否 | 未改企业端、平台端、小程序页面。 |

### 风险与未完成事项

1. 当前仍是内存 repository，重启丢数据；本轮只是替换边界准备，不代表 Prisma 持久化完成。
2. repository port 目前覆盖当前状态机所需最小方法；Prisma 落地时如果需要分页下推、事务上下文或乐观锁，应在 `JOB-API-PRISMA-01` 小步扩展 port。
3. 真实 session/RBAC/file ownership 仍未接入；不能把 dev header 当生产认证。
4. 当前 API 测试没有覆盖 Nest HTTP E2E，只覆盖 domain 状态流和 contract 字段保护。

### Git 状态

本轮开始前 `codex/api-job-flow` 干净，基于 `fbbfdca test(api): protect job posting adapter contracts` 新建并切换分支 `codex/api-job-persist-prep`。完成后待提交文件仅在 `apps/api/**` 和 `docs/tasks/api/task-handoff.md` 范围内。

## 本轮交接：JOB-API-CONTRACT-02（2026-06-30）

### 目标与判断

本轮不扩生产化范围，只复核企业端/平台端 adapter 会依赖的职位 API 响应字段，并增加契约保护，防止后续字段名或分页结构漂移。

复核结论：

1. 企业职位列表/详情所需 `title/status/description/address/latitude/longitude/companyName/updatedAt` 已在 `JobPostingDto` 中存在，不需要新增字段。
2. 平台审核列表所需 `title/status/latestUpdatedAt/submittedAt` 已在 `JobPostingAuditTaskDto` 中存在，不需要新增字段。
3. 日志分页所需 `totalItems/totalPages` 已在 `JobPostingAuditLogsDto.pagination` 中存在，不需要新增字段。
4. 本轮没有为了页面 mock 新增平台端私有字段名；继续以 shared-kernel 为唯一契约源。

### 实际改动

| 文件 | 内容 |
| --- | --- |
| `packages/shared-kernel/type-tests/enterprise-contracts.typecheck.ts` | 增加 `EnterpriseJobAdapterFields`，锁住企业职位 adapter 必需字段。 |
| `packages/shared-kernel/type-tests/admin-contracts.typecheck.ts` | 增加 `JobPostingAuditAdapterFields` 与日志分页字段类型保护。 |
| `apps/api/test/job-posting-flow.test.ts` | 增加运行时回归断言，确认企业职位对象、平台审核任务、日志分页实际返回字段不漂移。 |
| `docs/tasks/api/task-handoff.md` | 更新本轮 handoff。 |

### 验证结果

在 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-job-flow`、分支 `codex/api-job-flow` 执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/shared-kernel typecheck` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel lint` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel build` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过，包含职位 adapter 字段运行时断言。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

### 触碰范围

| 范围 | 是否触碰 | 说明 |
| --- | --- | --- |
| `apps/api` | 是 | 只扩职位回归测试和 handoff，未改运行时代码。 |
| `packages/shared-kernel` | 是 | 只扩 type-test 契约保护，未改源码契约。 |
| Prisma/schema | 否 | 未改持久化。 |
| 根依赖/lockfile | 否 | 未改依赖和 lockfile。 |
| 三端 UI | 否 | 未改企业端、平台端、小程序页面。 |

### 风险与未完成事项

1. 未发现企业端/平台端 adapter 还缺本轮点名字段；若 CR02 后新增真实页面字段，需要走 shared-kernel 追加契约，不应在平台端私造字段。
2. 职位 API 仍是 dev/in-memory，真实 Prisma/session/RBAC/file ownership 不在本刀范围。
3. 当前保护覆盖字段存在性和基础分页结构，不覆盖 HTTP E2E；等主集成 API 服务启动后应补接口级 E2E。

### Git 状态

本轮开始时 `git status --short --branch` 为干净，基线为 `1b5bc86 feat(api): add job posting review foundation`。完成后待提交文件仅包含 `apps/api/test/job-posting-flow.test.ts`、`packages/shared-kernel/type-tests/*`、`docs/tasks/api/task-handoff.md`。

## 本轮交接：JOB-API-CONTRACT-01（2026-06-30）

### 目标与判断

本轮走公共底座优先：先在 `packages/shared-kernel` 沉淀职位状态、职位 DTO、职位审核任务 DTO、审核日志 DTO，再在 `apps/api` 做最小 dev/in-memory 纵向切片，让企业端和平台端后续能围绕稳定 API adapter 继续接线。

边界：

1. 不改企业端、平台端、小程序页面。
2. 不改 Prisma/schema、真实 session/RBAC、文件归属。
3. 不扩企业入驻功能，只保留既有企业入驻测试。
4. 职位流当前是内存仓储，生产前必须替换为 Prisma 事务、状态历史、操作日志和真实权限。

### shared-kernel 契约

新增/复用口径：

1. 复用 `AuditType.JobPosting = 'job_posting'`。
2. 新增 `JobStatus`：`draft`、`pending_audit`、`audit_rejected`、`approved`、`published`、`offline`。
3. 新增 `jobStatusMeta`，并接入 `getStatusMeta('job', status)`。
4. 新增 `SubmitJobPostingRequestDto`、`JobPostingDto`、`JobPostingAuditTaskDto`、`ReviewJobPostingRequestDto`。
5. 新增 `JobPostingLogOperation`、`JobPostingAuditLogEntryDto`、`JobPostingAuditLogsDto`，日志 operation 包含企业保存草稿、提交审核、平台通过/驳回、企业上架/下架。

### API 路由与能力

企业端 dev header：

1. `x-enterprise-session-company-id`
2. `x-enterprise-session-account-id`
3. `x-enterprise-session-company-name`
4. `x-enterprise-session-company-auth-status`：本轮只用 `approved` 判断是否允许发布职位，真实来源后续接企业入驻持久态和 RBAC。

企业端路由：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `POST` | `/api/v1/enterprise/jobs/drafts` | 保存职位草稿；企业未通过入驻审核返回冲突错误。 |
| `POST` | `/api/v1/enterprise/jobs/:jobId/submit` | 草稿/审核驳回/已下架职位提交平台审核。 |
| `GET` | `/api/v1/enterprise/jobs?page=&pageSize=&status=` | 企业职位列表。 |
| `GET` | `/api/v1/enterprise/jobs/:jobId` | 企业职位详情。 |
| `POST` | `/api/v1/enterprise/jobs/:jobId/publish` | 仅审核通过职位可上架。 |
| `POST` | `/api/v1/enterprise/jobs/:jobId/offline` | 仅已上架职位可下架；二次提交需重新审核。 |

平台端路由：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/api/v1/admin/job-posting-audit-tasks?type=job_posting&page=&pageSize=&status=` | 职位审核任务列表，默认按最近更新时间倒序。 |
| `GET` | `/api/v1/admin/job-posting-audit-tasks/:auditTaskId` | 职位审核详情。 |
| `POST` | `/api/v1/admin/job-posting-audit-tasks/:auditTaskId/reviews` | 平台审核通过/驳回；审核人来自 `x-admin-session-account-id`，body 不可信任覆盖。 |
| `GET` | `/api/v1/admin/job-posting-audit-tasks/:auditTaskId/logs?page=1&pageSize=10` | 职位审核日志分页。 |

### 状态机

当前最小规则：

1. 企业未通过入驻审核不得保存职位草稿/发布职位。
2. 草稿 `draft` 可提交审核为 `pending_audit`。
3. `pending_audit` 不可上架。
4. 平台审核通过后进入 `approved`，审核驳回进入 `audit_rejected`，驳回原因必填且 100 字以内。
5. 仅 `approved` 可上架为 `published`。
6. 仅 `published` 可下架为 `offline`。
7. `offline` 二次提交审核会回到 `pending_audit`，后续仍需平台审核。

### 实际改动

| 文件/目录 | 内容 |
| --- | --- |
| `packages/shared-kernel/src/status/job.ts` | 新增职位状态枚举。 |
| `packages/shared-kernel/src/status/index.ts` | 导出职位状态。 |
| `packages/shared-kernel/src/contracts/index.ts` | 新增职位发布、审核任务、审核日志 DTO。 |
| `packages/shared-kernel/src/meta/index.ts` | 新增职位状态 meta，并接入 `job` 状态域。 |
| `packages/shared-kernel/type-tests/*.typecheck.ts` | 增加企业端/平台端职位契约类型样例。 |
| `apps/api/src/modules/domain/jobs/**` | 新增职位发布领域契约、错误、内存仓储、领域服务和模块导出。 |
| `apps/api/src/modules/apps/enterprise/jobs/**` | 新增企业端职位 BFF controller/application service/DTO。 |
| `apps/api/src/modules/apps/admin/jobs/**` | 新增平台端职位审核 BFF controller/application service/DTO。 |
| `apps/api/src/modules/apps/job-posting-error.mapper.ts` | 新增职位领域错误到 HTTP 异常映射。 |
| `apps/api/src/modules/apps/*-bff/*.module.ts` | 挂载职位 BFF controller/service 和 jobs domain。 |
| `apps/api/test/job-posting-flow.test.ts` | 覆盖提交审核、审核通过、审核驳回、上架/下架、待审核不可上架、日志分页、企业未入驻不可发职位。 |
| `apps/api/package.json` | 将职位流回归测试纳入 `pnpm --filter @nuanyi/api test`。 |
| `docs/tasks/api/task-handoff.md` | 更新本轮 handoff。 |

### 验证结果

在 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-job-flow`、分支 `codex/api-job-flow` 执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/shared-kernel typecheck` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel lint` | 通过。 |
| `pnpm --filter @nuanyi/shared-kernel build` | 通过。 |
| `pnpm --filter @nuanyi/api test` | 通过，包含企业入驻 current guard 和职位发布审核流回归。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过。 |
| `pnpm --filter @nuanyi/api lint` | 通过。 |
| `pnpm --filter @nuanyi/api build` | 通过。 |

### 触碰范围

| 范围 | 是否触碰 | 说明 |
| --- | --- | --- |
| `apps/api` | 是 | 新增职位发布/审核 dev/in-memory 纵向切片。 |
| `packages/shared-kernel` | 是 | 新增职位状态、DTO、日志契约和状态 meta。 |
| Prisma/schema | 否 | 未改持久化。 |
| 根依赖/lockfile | 否 | 未改依赖和 lockfile。 |
| 三端 UI | 否 | 未改企业端、平台端、小程序页面。 |

### 风险与未完成事项

1. 当前职位仓储是 dev/in-memory：重启 API 会丢数据，不能作为生产持久化。
2. 企业入驻通过状态来自 dev header `x-enterprise-session-company-auth-status`，生产必须接企业账号 session、公司 scope、入驻审核持久态和 RBAC。
3. 平台审核人来自 `x-admin-session-account-id`，仍是 dev session 边界，生产必须接平台账号和权限码 `PlatformPermissionCode.AuditReview`。
4. 文件归属、职位地址地图校验、职位编辑产生新版本并替换小程序展示版本，本轮只保留边界，未生产化实现。
5. 操作日志/状态历史目前写在内存 audit history，后续应落 Prisma 状态历史表和操作日志表；操作日志不能承载业务判断。
6. 平台端本轮使用独立 `/admin/job-posting-audit-tasks` 路由，后续如要统一审核中心列表，可在 contract matrix 中汇总，但不要让职位审核反向影响企业入驻审核路由。

### Git 状态

本轮开始时 `git status --short --branch` 为干净，分支 `codex/api-job-flow`。完成后待提交文件仅在 `apps/api/**`、`packages/shared-kernel/**`、`docs/tasks/api/task-handoff.md` 范围内。

## 本轮交接：API-RUNTIME-SHARED-KERNEL-01（2026-06-30）

### 目标与判断

本轮承接主集成已 cherry-pick 的 shared-kernel 契约，只把 API 企业入驻运行时代码里的旧审核单错误码、日志 operation/DTO 映射到公共契约。

边界：

1. 不改 Prisma、真实 session/RBAC、文件归属、三端 UI。
2. 不扩企业入驻业务能力，不改变 REST 路径、统一响应包裹和审核状态机。
3. 旧审核单仍返回 409 冲突语义，但 domain error code 改为 shared-kernel 的 `SharedErrorCode.StaleAuditTask`。
4. 审核日志 operation 与日志响应 DTO 复用 shared-kernel 的 `CompanyOnboardingLogOperation`、`CompanyOnboardingAuditLogEntryDto`、`CompanyOnboardingAuditLogsDto`。

### 实际改动

| 文件 | 内容 |
| --- | --- |
| `apps/api/src/modules/domain/company-onboarding/company-onboarding.errors.ts` | 新增 `CompanyOnboardingErrorCode.StaleAuditTask = SharedErrorCode.StaleAuditTask`。 |
| `apps/api/src/modules/domain/company-onboarding/company-onboarding.domain-service.ts` | 旧审核单门禁改抛 `StaleAuditTask`；日志返回类型收口为 shared-kernel 日志 DTO 去掉分页后的结果；日志 profile 将内部 `null` 座机映射为共享契约可选字段。 |
| `apps/api/src/modules/domain/company-onboarding/company-onboarding.contracts.ts` | 日志 operation 类型与日志 DTO 类型接入 shared-kernel；保留 API 内部 `CompanyOnboardingLogOperations` 常量作为运行时代码唯一引用点。 |
| `apps/api/src/modules/domain/company-onboarding/company-onboarding.repository.ts` | 企业提交日志 operation 改用共享契约约束下的常量。 |
| `apps/api/src/modules/apps/admin/company-onboarding/company-onboarding.dto.ts` | 平台日志 entry/profile DTO 改为引用 shared-kernel 日志 DTO 形状。 |
| `apps/api/src/modules/apps/company-onboarding-error.mapper.ts` | `StaleAuditTask` 映射为 409 Conflict，保持前端错误语义稳定。 |
| `apps/api/test/company-onboarding-current-guard.test.ts` | 回归测试断言旧审核单错误码等于 `SharedErrorCode.StaleAuditTask`。 |
| `docs/tasks/api/task-handoff.md` | 追加本轮 handoff、验证、风险和 git 状态。 |

### 验证结果

在 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-onboarding-closeout`、分支 `codex/api-onboarding-closeout` 执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/api test` | 通过，`company onboarding current guard regression passed`。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过，`tsc --noEmit` exit 0。 |
| `pnpm --filter @nuanyi/api lint` | 通过，`eslint "src/**/*.{ts,tsx}"` exit 0。 |
| `pnpm --filter @nuanyi/api build` | 通过，`tsc -p tsconfig.build.json` exit 0。 |

### 触碰范围

| 范围 | 是否触碰 | 说明 |
| --- | --- | --- |
| `apps/api` | 是 | 仅企业入驻错误码/日志 DTO/operation 映射与回归测试。 |
| `packages/shared-kernel` | 否 | 只消费上一刀已集成的公共契约，未继续修改。 |
| Prisma/schema | 否 | 未改持久化。 |
| 根依赖/lockfile | 否 | 未改依赖和 lockfile。 |
| 三端 UI | 否 | 未改企业端、平台端、小程序页面。 |

### 风险与后续最小任务

1. API 仍是 in-memory/dev repository：正式生产仍需 Prisma 表、审核历史、操作日志、文件归属与事务边界。
2. session/RBAC 仍是 dev header/session 边界：本刀未接真实账号、角色权限和数据范围。
3. shared-kernel 目前只沉淀了 `StaleAuditTask`，其他 API 内部错误码仍待后续按公共底座逐步统一，不能一次性无验证替换。
4. 日志 DTO 已对齐 shared-kernel，但 API 内部历史存储仍是内存结构，不能作为生产审计依据。

### Git 状态

本轮开始时 worktree 干净，基线为 `68dcf81 feat(shared-kernel): close company onboarding contracts`。完成后待提交文件均在 `apps/api/**` 与 `docs/tasks/api/task-handoff.md` 范围内，不涉及三端 UI、Prisma、根依赖或 lockfile。

## 本轮交接：SHARED-KERNEL-COMPANY-ONBOARDING-01-REVIEW（2026-06-30）

### 目标与判断

本轮只做企业入驻 shared-kernel/API 契约复核与最小公共底座收口，不扩 Prisma、session/RBAC、三端 UI，也不从旧脏 worktree 复制任何目录。

结论：

1. `packages/shared-kernel` 已具备企业入驻核心契约锚点：`AuditType.CompanyOnboarding`、`CompanyAuthStatus`、企业入驻提交/查询/审核 DTO、`landlinePhone?: string` 等，主 DTO 不需要另起一套命名。
2. 企业入驻审核日志 operation、日志分页响应 DTO、旧审核单冲突错误码属于跨端稳定契约，适合进入 shared-kernel。
3. `CompanyAuthStatus.Rejected` 在企业入驻流程中不是绝对终态：当前最新驳回记录允许平台改判通过；因此只调整企业入驻状态 meta，不改变通用 `auditStatusMeta` 的 rejected 语义。
4. API 运行时代码本轮未改；后续可小步把 API 内部字符串常量逐步替换为 shared-kernel 新增契约。

### 实际改动

| 文件 | 内容 |
| --- | --- |
| `packages/shared-kernel/src/contracts/index.ts` | 新增 `SharedErrorCode.StaleAuditTask`、`CompanyOnboardingLogOperation`、`CompanyOnboardingAuditLogEntryDto`、`CompanyOnboardingAuditLogsDto`。 |
| `packages/shared-kernel/src/meta/index.ts` | 将 `companyAuthStatusMetaMap` 从通用审核 meta 拆为企业入驻专用 meta；仅企业入驻 rejected 标记为非终态并说明可对当前最新记录改判通过。 |
| `packages/shared-kernel/type-tests/admin-contracts.typecheck.ts` | 增加企业入驻日志 DTO 与旧审核单错误码类型样例。 |
| `packages/shared-kernel/type-tests/enterprise-contracts.typecheck.ts` | 增加企业入驻 rejected meta 类型样例。 |
| `docs/tasks/api/task-handoff.md` | 刷新本轮 handoff、验证、风险和 git 状态。 |

### 验证结果

在新 worktree `/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/api-onboarding-closeout`、分支 `codex/api-onboarding-closeout` 执行：

| 命令 | 结果 |
| --- | --- |
| `pnpm --filter @nuanyi/shared-kernel typecheck` | 通过，`tsc -p tsconfig.typecheck.json` exit 0。 |
| `pnpm --filter @nuanyi/shared-kernel lint` | 通过，`eslint "src/**/*.ts"` exit 0。 |
| `pnpm --filter @nuanyi/shared-kernel build` | 通过，`tsc -p tsconfig.json` exit 0。 |
| `pnpm --filter @nuanyi/api test` | 通过，`company onboarding current guard regression passed`。 |
| `pnpm --filter @nuanyi/api typecheck` | 通过，`tsc --noEmit` exit 0。 |
| `pnpm --filter @nuanyi/api lint` | 通过，`eslint "src/**/*.{ts,tsx}"` exit 0。 |
| `pnpm --filter @nuanyi/api build` | 通过，`tsc -p tsconfig.build.json` exit 0。 |

### 触碰范围

| 范围 | 是否触碰 | 说明 |
| --- | --- | --- |
| `apps/api` | 否 | 仅运行 API 验证，未改 API 运行时代码。 |
| `packages/shared-kernel` | 是 | 只做企业入驻日志 DTO、旧审核单错误码、企业入驻状态 meta 的最小稳定契约。 |
| Prisma/schema | 否 | 未改持久化。 |
| 根依赖/lockfile | 否 | 未改依赖和 lockfile。 |
| 三端 UI | 否 | 未改企业端、平台端、小程序页面。 |

### 风险与后续最小任务

1. API 运行时代码仍保留部分内部字符串/DTO：后续任务将 `CompanyOnboardingLogOperation`、`CompanyOnboardingAuditLogsDto`、`SharedErrorCode.StaleAuditTask` 接入 API mapper 和 contract 测试，避免双维护。
2. 企业入驻仍是 in-memory/dev repository：正式生产还需要 Prisma 持久化、审核历史表、操作日志表、文件归属表与迁移。
3. session/RBAC 仍是 dev header/session 边界：正式联调后续应接企业账号、平台账号、角色权限与数据范围。
4. `SharedErrorCode` 当前只有旧审核单冲突码：后续不要在 API 内随意扩散字符串错误码，应由公共底座统一沉淀。
5. 本轮没有启动长期 API 服务；只运行验证命令。

### Git 状态

开始时新 worktree 为干净状态，分支 `codex/api-onboarding-closeout`，基线 `a932bac test(api): cover company onboarding current guard`。

本轮完成后待提交文件：

1. `packages/shared-kernel/src/contracts/index.ts`
2. `packages/shared-kernel/src/meta/index.ts`
3. `packages/shared-kernel/type-tests/admin-contracts.typecheck.ts`
4. `packages/shared-kernel/type-tests/enterprise-contracts.typecheck.ts`
5. `docs/tasks/api/task-handoff.md`

## 当前任务口径

小习只处理 API，不改三端 UI。当前验收点：

1. 企业入驻审核 API 支持驳回态再次改判通过。
2. 已通过态不允许重复审核或再次驳回，除非企业重新提交生成新的当前态记录。
3. 审核日志接口支持分页，默认 `page=1&pageSize=10`。
4. 企业入驻列表只返回唯一性下的最新当前态，并按 `latestUpdatedAt` 倒序。
5. 所有写操作的企业管理员手机号、审核人、权限边界不得来自 body 伪造；当前 dev header/session 边界必须写清。
6. 测试覆盖提交、驳回、驳回改判通过、已通过重复操作拦截、日志分页。

## 当前契约入口

优先看：

1. `docs/lead/company-onboarding-review-flow.md`
2. `packages/shared-kernel`
3. `docs/architecture/public-foundation.md`
4. `docs/checklists/public-foundation-adoption.md`

API 不允许为了页面临时新增另一套状态、DTO、错误码或日志结构；确需新增先记录公共底座缺口。

## 最近负责人交接摘要

当前文件系统中的小习负责人 handoff 仍停留在 2026-06-26 的 `API-01 NestJS/Prisma 基础模块与契约边界` 阶段。用户曾转述过小习完成 `COMPANY-ONBOARDING-API-REAL-02-FOLLOWUP` 且 `pnpm test && pnpm typecheck && pnpm lint && pnpm build` 通过，但该内容没有落到当前文件系统的本文档中。

因此本文件存在明确冲突：聊天转述比仓库 handoff 新。后续以仓库 handoff 为准，小习完成当前任务前必须补写真实最新状态。

## 当前风险

| 风险 | 处理 |
| --- | --- |
| 本文件负责人 handoff 落后于 dashboard | 小习完成当前任务前必须刷新本文档。 |
| API 仍是 dev/in-memory 仓储 | 可用于联调，不可当生产语义；职位流程前需定 Prisma 持久化。 |
| session/RBAC 仍未真实接入 | 当前只能记录 dev header/session 边界，不能让 body 覆盖操作者。 |
| 日志分页和状态机刚调整 | 必须用测试锁住驳回改判通过、已通过禁止重复审核。 |

## 完成前门禁

小习声明完成前必须写回：

1. 本轮实际修改文件。
2. 是否触碰 shared-kernel、Prisma、根依赖、lockfile、三端 UI。
3. 验证命令和结果。
4. 接口路径、请求/响应变化、错误码和分页规则。
5. 未完成事项、真实 session/RBAC/Prisma 替换点。

给前端测试地址或接口前，必须确认 API 服务已启动、目标接口不是 404/500，并说明内存数据清理方式。
