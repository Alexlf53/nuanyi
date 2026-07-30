# packages/shared-kernel

`shared-kernel` 是暖益三端和后端共享的稳定契约层。

它的职责是让小程序、企业端、平台端和后端使用同一套业务语言，避免状态、权限、字典和接口契约在多个地方各自演化。

## 1. 应该放进来什么

优先放：

1. 审核状态、职位状态、投递状态、面试状态、线索状态、风险等级。
2. 状态中文文案、展示色、终态标记、可执行动作元信息。
3. 角色、权限码、菜单权限、按钮权限、数据范围权限。
4. 行业、企业性质、学历、经验、残疾类别等稳定字典。
5. 跨端共享 DTO、查询参数、分页响应、错误码。

## 2. 不应该放进来什么

不要放：

1. 依赖 NestJS、Next.js、uni-app 或数据库 ORM 的运行时代码。
2. 后端状态迁移实现。
3. 页面组件、样式、表格列配置。
4. 单端临时 mock 数据。
5. 未稳定的运营实验字段。

真正的状态迁移和业务写入逻辑应该放在后端 `domain` 层。

## 3. 推荐源码结构

正式初始化 package 后建议使用：

```text
packages/shared-kernel/
  src/
    status/
      audit.ts
      job.ts
      application.ts
      interview.ts
      lead.ts
      risk.ts
    enums/
      company.ts
      resume.ts
      dictionary.ts
    meta/
      status-meta.ts
      action-meta.ts
    contracts/
      pagination.ts
      query.ts
      api-response.ts
    permissions/
      roles.ts
      permissions.ts
      data-scopes.ts
```

## 4. 使用原则

1. 前端只能消费这里的状态定义和展示元信息，不实现完整状态机。
2. 后端 `domain` 层负责校验状态迁移是否合法。
3. 新增公共状态时，同步补充机器值、中文文案、展示元信息和测试。
4. 新增权限时，同步说明适用端、适用角色和业务含义。
5. 不确定是否应该放进来时，先看 `docs/checklists/public-foundation-adoption.md`。

## 5. 当前状态

当前仓库已经完成首版工程初始化，`shared-kernel` 已具备：

1. `package.json`
2. TypeScript 构建配置
3. `src/status`、`src/enums`、`src/meta`、`src/contracts`、`src/permissions` 导出入口
4. 示例共享状态、角色、权限与响应契约

当前实现已经从初始化示例推进到平台端 P0 首批契约，包含：

1. 审核类型、审核状态、简历匹配状态、面试状态、投递线索状态、风险等级和风险动作。
2. 审核、简历匹配、面试、线索、风险状态的中文文案、展示色调、终态标记和说明。
3. 平台角色：平台管理员、客服主管、平台客服、普通审核员。
4. 平台权限码：工作台查看、审核查看/处理、线索查看/分配/跟进、客服代录、风控查看/维护、账号角色维护、操作日志查看。
5. 平台角色默认权限预设，其中普通审核员不包含客服代录权限。
6. 通用 API 响应、错误响应、分页查询、日期范围、分页列表响应契约。
7. 简历、小程序投递创建/前置校验、企业投递列表/详情、平台投递线索列表/详情 DTO 与查询契约。
8. 投递线索池 MVP 主状态：`pending_assignment` 待分配、`pending_follow` 待跟进、`following` 跟进中、`completed` 已完单。旧联系、超时、催办、风控状态仅保留 legacy 兼容，不作为新写入主状态。
9. 字段字典源头：`resumeEducationOptions` / `ResumeEducation`、`resumeWorkYearsOptions` / `ResumeWorkYears`、`resumeFieldLabels`、`companyNatureOptions` / `CompanyNature`、`companyIndustryOptions` / `CompanyIndustry`。简历筛选的“全部”只能通过空 query 表达；“不限”不属于求职者简历学历或工作年限枚举。企业性质/行业从 shared-kernel 字典源消费，API 只保留兼容 re-export，不再维护第二份数组。
10. 面试状态机第一刀契约：`getInterviewTransitionTargets`、`canTransitionInterviewStatus`、`canReinviteFromInterviewStatus` 只表达共享 policy；真实写入仍由 API domain 层负责。
11. 职位薪资共享契约：非面议职位优先使用 `salaryRange: { min, max, months }`，`months` 允许 12-24，旧 `salaryMin` / `salaryMax` 仅作读兼容；面议职位 `salaryMode='negotiable'` 时不得携带薪资范围或月数。
12. 残疾证审核 MVP 契约：复用 `AuditType.DisabilityCertificate` 与 `AuditStatus.PlatformPending/Approved/Rejected`，新增平台审核列表/详情/材料/状态历史/日志/审核动作 DTO；平台审核材料只返回可用于受控读取的 `fileId` 与元数据，不返回原始文件 URL 或对象存储密钥。
13. 小程序残疾证认证契约：`MiniappDisabilityCertificationCurrentDto` 使用 `not_submitted` 作为求职者侧无记录视图态，提交/重提后仍进入平台审核三态中的 `platform_pending`；材料仍只返回元数据和安全 URL，不暴露 object key、签名或密钥。
14. 标准岗位最小只读契约：`standardJobCatalogItems`、`StandardJobCatalogItemDto`、`StandardJobCatalogListDto` 已进入 shared-kernel，首批覆盖客服、文员、行政、人事、财务、运营、销售、仓储、物流、生产、质检、保洁、餐饮、零售、互联网基础岗位。当前先稳定导出 `code/name/category`，供 API 和企业端共用一个受控岗位源；尚未把 `occupation` 写回职位发布 DTO 或数据库。
15. 文件材料共享契约：`FileAssetDto` 统一返回文件标识、名称、URL、MIME、大小和创建时间；`FileAssetPatchDto` 用 `clear/replace` 明确区分清除、替换与请求字段缺省时的未修改语义。
16. 系统配置共享契约：`systemConfigDefinitions` 是配置 key、模块、作用域、值类型、展示/脱敏规则和默认边界的唯一注册表；运行时读 DTO 仅返回 `displayValue`，写 DTO 按 key 约束值类型，后续 API 持久化不得另造页面私有键。
17. 企业相册共享契约：`CompanyAlbumItemDto`、上传 prepare/submit、删除和排序 DTO 与 `companyAlbumDisplayMeta` 统一约束企业相册图片元数据、格式、大小和数量边界。
18. 小程序公开职位查询契约：`PublicJobSearchQueryDto.sort` 接受 `latest/nearby/recommended`；`latest` 稳定按 `publishedAt DESC, id ASC`，`nearby/recommended` 保留各自的认证、坐标和评分规则；`publishedAt` 缺失的职位不得进入公开列表。
19. 平台 RBAC 角色资料契约：`AdminRoleDto` / `AdminRoleUpdateDto` / `AdminRoleCreateDto` / `AdminRoleStatusUpdateDto` 统一约束平台角色详情、编辑弹窗写入和状态更新；角色正式更新体允许原子提交 `roleName`、`scopeLabel`、`permissionCodes`，不再只靠单独权限数组表达。
20. 公开职位高级筛选共享契约：`publicJobSalaryRangeOptions`、`publicJobCompanyNatureOptions`、`companySizeOptions`、`publicJobDisabilityLevelOptions` 与 `PublicJobSearchQueryDto.salaryRange/companyNature/companySize/disabilityType/disabilityLevel` 统一作为小程序公开职位高级筛选真源；“全部”只能由前端清空 query 表达，不得作为 API 枚举值。历史企业性质与公司规模兼容归一统一收口到 `normalizePublicJobCompanyNature` / `normalizeCompanySize`，避免多端各自映射。


## 7. 简历/投递/线索隐私契约

1. 小程序当前简历 DTO 可返回本人手机号；企业端和平台端 view model 只返回 `mobileMasked`，不返回明文手机号。
2. 身份证号、残疾证号等敏感证件号不进入三端简历 view model。
3. 附件简历 P0 只返回文件元数据；OSS 私有地址、object key、临时签名 URL 不进入 shared-kernel view DTO。
4. `MiniappResumeDto.completion` 是新稳定字段；`completenessScore` / `missingRequiredFields` 暂保留为 MVP adapter 兼容字段，后续统一迁移到 `completion.score` / `completion.missingItems`。
5. 小程序投递创建成功后返回 `leadStatus: pending_assignment`；平台线索池列表/详情返回 `leadStatus`、`applicationStatus`、`statusStartedAt`、`statusDurationDays`、`assignedTo`、`followUpRecords`、`completionReason`。
6. SLA 超时是展示规则：前端可用 `applicationStatus` + `statusDurationDays` 标红，不应写回投递状态或线索主状态。
7. 完单原因独立存储在 `completionReason`；“已完单-已匹配成功/取消匹配”等展示拼接由后续任务处理。
8. 企业端、平台端展示或筛选简历学历/经验时，应使用 shared-kernel 简历字典；职位“学历要求/经验要求”属于职位字段，不得直接复用为简历筛选枚举。

## 6. 兼容策略

当前包保留了初始化阶段已经被企业端引用的兼容导出：

1. `applicationStatusLabelMap`：兼容旧页面按投递状态直接取中文文案。新代码优先使用 `applicationStatusMeta` 或 `getStatusMeta('application', status)`，并按简历匹配状态理解其语义；面试状态和线索状态不得继续混入投递状态。
2. `PermissionCodes.JobRead` / `PermissionCodes.JobWrite`：兼容旧初始化示例。平台端权限已独立放在 `PlatformPermissionCode`，后续企业端正式权限契约应新增独立的企业端权限命名空间，不应让平台权限覆盖或代替企业端权限。

后续新增公共状态、权限码和 DTO 时，应继续优先在这里扩展，而不是散落到前端页面和后端业务模块中。
