# Web 后台参考项目调研

更新日期：2026-06-26

## 用途

本文档记录对 GitHub 上 Ant Design / React 后台项目的源码调研结论，用于指导暖益企业端 `apps/enterprise-web` 和平台端 `apps/admin-web` 后续代码组织。

本次重点不是照搬 UI，而是看成熟后台项目如何组织：

1. 路由和菜单。
2. 布局和权限。
3. 页面目录。
4. 表格/筛选/详情/表单。
5. mock 数据和 API 请求。

## 参考项目

| 项目 | 技术/定位 | 可借鉴点 | 不照搬点 |
| --- | --- | --- | --- |
| Ant Design Pro | Umi/React/TypeScript/Ant Design Pro Components | 路由配置、权限 `access`、运行时布局、请求错误处理分层清楚。 | 技术栈不是 Next.js App Router；不要直接迁移 Umi 配置。 |
| react-antd-admin | React/Vite/TypeScript/Ant Design 中后台模板 | 路由模块、菜单生成、路由守卫、权限按钮、基础表格封装很清晰。 | 结构偏完整模板，暖益 MVP 不需要一次引入全部抽象。 |
| IDURAR ERP CRM | React/AntD/Redux/MERN CRM/ERP | 每个业务资源独立页面目录，CRUD 模块、表单、请求层复用。 | JavaScript + Redux + MERN，与暖益当前 Next.js/TypeScript/NestJS 不同。 |
| refine CRM | Refine/Ant Design/CRM 示例 | 面向 CRUD-heavy internal tools，强调认证、权限、路由、网络、状态管理等基础设施。 | 不切换到 refine 框架，只吸收 CRUD/资源化组织思想。 |

## 观察结论

### 1. 路由和菜单必须是独立模型

成熟后台不会把路由、菜单、页面标题、权限判断散落在页面组件里。

推荐暖益采用：

```text
apps/<web>/src/features/<shell>/
├── route-meta.ts
├── menu-items.tsx
├── shell.tsx
└── access.ts
```

最低要求：

1. 一个 P0 路由在 `route-meta` 中有唯一记录。
2. 菜单从路由元信息或统一配置生成。
3. 页面标题、面包屑、选中菜单、展开菜单不能各写一套。
4. 设置类二级菜单必须支持根据当前路径自动展开。

### 2. 页面按业务资源拆目录

CRM/ERP 类项目通常按资源拆页面，而不是把所有页面塞进一个文件。

推荐平台端：

```text
apps/admin-web/src/features/platform-pages/
├── shared/
│   ├── filter-card.tsx
│   ├── info-panel.tsx
│   └── page-header-block.tsx
├── dashboard/
│   ├── dashboard-page.tsx
│   ├── dashboard.mock.ts
│   └── dashboard-columns.tsx
├── audit/
├── leads/
├── risk/
└── settings/
```

推荐企业端：

```text
apps/enterprise-web/src/features/enterprise-pages/
├── shared/
├── dashboard/
├── company/
├── jobs/
├── applications/
├── interviews/
└── settings/
```

规则：

1. 单个页面文件尽量控制在 250 行以内。
2. 表格列超过 5 列时，抽到 `*.columns.tsx`。
3. mock 数据超过 3 条或被多处使用时，抽到 `*.mock.ts`。
4. 页面只负责组合，不承载大段数据常量和权限规则。

### 3. 列表页要有统一容器

react-antd-admin 对表格封装了统一 `BasicTable`，解决分页、滚动、高度、自适应等问题。暖益 MVP 不必直接引入 ProTable，但要建立自己的轻量规范。

推荐新增共享页面组件：

```text
apps/<web>/src/features/<pages>/shared/
├── admin-page-shell.tsx
├── page-header-block.tsx
├── filter-card.tsx
├── info-panel.tsx
└── status-tag.tsx
```

列表页最低结构：

1. 页面页头。
2. 筛选区。
3. 统计或状态摘要。
4. 主表格。
5. 底部或右侧补足模块。

### 4. CRUD/任务页要资源化

IDURAR 的 CRM 资源页通常只声明实体名、表单、字段、搜索配置，然后交给通用 CRUD 模块渲染。

暖益不建议现在抽通用 CRUD 大框架，但可以吸收资源化配置：

```text
jobs/
├── jobs-page.tsx
├── jobs.columns.tsx
├── jobs.mock.ts
├── jobs.filters.tsx
└── jobs.types.ts
```

这样后续接 API 时，不用从一个超大页面文件里拆业务。

### 5. 权限不要只控制菜单

成熟后台通常同时控制：

1. 菜单可见性。
2. 页面访问。
3. 按钮可用性。
4. 操作列动作。

暖益规则：

1. 菜单权限来自 `packages/shared-kernel` 或 API session。
2. 页面路由仍需要守卫，不能只隐藏菜单。
3. 表格操作列必须按权限隐藏或禁用。
4. 权限码不得在页面中临时硬编码字符串。

## 对当前暖益的直接建议

### 平台端

当前小毛补齐了 P0 路由矩阵，但 `platform-pages.tsx` 把多个页面、columns、mock 和共享组件混在一个文件里。参考成熟后台项目后，结论是：这个结构不能继续扩。

必须先做：

1. 拆 `platform-pages.tsx`。
2. 抽 `shared/page-header-block`、`shared/filter-card`、`shared/info-panel`。
3. 每个 P0 路由建立独立目录。
4. 把 mock 和 columns 从页面组件中拆出。
5. `admin-shell` 使用统一 route meta 生成标题、面包屑、菜单选中和展开状态。

### 企业端

企业端已经比平台端拆得更细，但仍需要继续收口：

1. 删除或隔离旧 `EnterprisePlaceholderPage`。
2. 把 `jobs-management-board.tsx` 从 `enterprise-shell` 移到 `enterprise-pages/jobs/`。
3. 后续新增企业资料、简历、面试、账号角色页面时，按资源目录组织。
4. dashboard 快捷动作和页面主动作要区分语义，避免重复。

## 后续门禁

新增或返工 Web 后台页面时，组长按以下问题检查：

1. 这个路由是否在 route meta 中登记？
2. 菜单是否从统一配置生成？
3. 页面是否按业务资源目录拆分？
4. mock、columns、types 是否从页面组件中拆出？
5. 页面是否通过 `docs/lead/web-admin-ui-quality-gate.md`？
6. 是否有至少一个路由/菜单映射测试？

如果任一答案是否，不能合入主线。
