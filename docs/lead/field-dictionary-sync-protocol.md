# 字段字典同步协议

更新日期：2026-07-01

用途：当字段字典、枚举、DTO 或页面字段口径变化时，保证 API、shared-kernel 和三端同步更新，避免页面内自造字段名、枚举值或筛选占位进入业务契约。

## 1. 源头责任

字段口径的源头顺序固定为：

1. 产品字段字典：`docs/prd/2026-06-26-业务对象字段字典.md`。
2. 跨端页面清单：`docs/prd/2026-06-26-三端页面字段清单.md`。
3. 共享契约：`packages/shared-kernel`。
4. API domain / DTO / mapper。
5. 三端 adapter 和页面。

字段字典负责说明业务字段名、中文名、枚举值和是否允许为空；shared-kernel 负责把稳定枚举、DTO 字段名和查询参数固化成可复用契约；API 负责校验和返回统一 shape；前端只能消费契约并做展示，不得反向创造业务枚举。

## 2. 同步顺序

字段字典更新后，按以下顺序推进：

1. 更新字段字典和三端页面字段清单，写清字段中文名、业务含义、枚举值、空值语义和展示范围。
2. 若字段会跨端使用，先更新 `packages/shared-kernel` 的 enum/const/type/DTO/type-test/README。
3. API 更新请求 DTO、响应 DTO、domain 校验、mapper、测试；如果仅是文档或类型补充，不强行改运行时代码。
4. 前端 adapter 从 shared-kernel 或 API DTO 导入字段与枚举，页面只消费 adapter 的稳定 view model。
5. 各端 handoff 写明字段源头、同步文件、兼容策略、验证命令和未完成风险。

任何端发现字段漂移时，应先回到字段字典和 shared-kernel 修源头，再改本端 adapter；不要只在页面局部修文案或数组。

## 3. 字段中文名规则

1. 同一个业务字段在字段字典、API DTO、adapter、表格列和表单 label 中必须使用同一中文名。
2. 如果同一底层值在不同上下文有不同含义，必须拆字段名。例如“简历最高学历”和“职位学历要求”不能都只写“学历”后共用枚举。
3. 列表字段、筛选字段和详情字段命名必须一致；如确有不同，handoff 必须说明映射关系。
4. 不得通过特殊数值、空字符串、特殊文案反推业务状态或字段含义。

## 4. 枚举同步规则

1. 稳定业务枚举必须进入 `packages/shared-kernel`，使用 `xxxOptions as const` + `type Xxx = ...` 的形式导出。
2. 前端筛选的“全部”只能表示空 query、清空选择或 UI placeholder，不得进入业务枚举。
3. “不限”只有在字段字典明确属于该业务枚举时才能作为业务值；否则不得写入 DTO、mock、fixture 或页面 option。
4. 聚合展示文案不能替代枚举。例如“高中/中专”“硕士及以上”若不是字段字典枚举，就只能作为 UI 分组标签，不能提交给 API。
5. shared-kernel type-test 必须覆盖关键枚举的合法值，并用 `Extract<Enum, '不限'> extends never` 这类类型断言锁住禁用值。

## 5. 简历字段当前口径

求职者简历最高学历源头：

```text
初中及以下
中专/中技
高中
大专
本科
硕士
博士
```

求职者简历工作年限源头：

```text
应届生
1年以内
1-3年
3-5年
5-10年
10年以上
```

以上源头已同步到 `packages/shared-kernel`：

- `resumeEducationOptions`
- `ResumeEducation`
- `resumeWorkYearsOptions`
- `ResumeWorkYears`
- `resumeFieldLabels`

企业端简历管理页筛选应使用这些枚举生成 option；“全部”应通过空 query 表达；“不限”不得作为求职者简历学历或工作年限筛选值。职位发布里的“经验要求/学历要求”是职位要求字段，不能直接复用为简历筛选枚举。

## 6. 前端禁止硬编码规则

前端不得在页面组件内维护以下内容：

1. 跨端共享业务枚举数组。
2. API 查询参数名和兼容字段名。
3. 状态机迁移规则。
4. 多端共用字段中文名。
5. 用于 mock/fixture 的业务枚举值。

允许前端在页面内维护纯展示配置，例如列宽、是否固定列、空态文案、局部排序方式。业务字段和枚举必须来自 adapter 或 shared-kernel。

## 7. Handoff 必填项

涉及字段字典或 shared-kernel 的任务，端内 handoff 必须写清：

1. 本轮字段源头：字段字典行、shared-kernel 导出名、API DTO 字段名。
2. 新增或变更的枚举值，是否包含 legacy 兼容。
3. “全部/不限/未填写”等 UI 文案是否进入业务枚举。
4. 前端 adapter 是否已从 shared-kernel/API 契约生成字段和 option。
5. API 对旧 payload 的处理：兼容、拒绝或待迁移。
6. 执行过的 typecheck/lint/build/test 和未执行原因。

## 8. 巡检和静态守卫建议

组长巡检或端内自检时至少执行：

1. `rg "不限|全部|高中/中专|硕士及以上" apps/*/src packages/shared-kernel/src packages/shared-kernel/type-tests`
2. `rg "highestEducation|workYears|resumeEducation|resumeExperience" apps/*/src packages/shared-kernel/src apps/api/src`
3. `pnpm --filter @nuanyi/shared-kernel typecheck`
4. 对触碰 API 的任务执行 API typecheck/lint 和相关测试。

建议后续增加静态守卫任务：

1. `FIELD-DICTIONARY-STATIC-GUARD-01`：扫描前端页面内硬编码共享枚举数组。
2. `RESUME-DICTIONARY-ADAPTER-SYNC-01`：企业端简历管理 adapter 改为从 shared-kernel 使用简历学历/工作年限枚举。
3. `API-ENUM-VALIDATION-01`：API 对简历保存和筛选 query 增加结构化 4xx 校验。
