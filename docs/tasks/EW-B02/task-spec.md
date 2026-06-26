# EW-B02 企业登录与工作台壳任务说明

版本：v0.1
日期：2026-06-26
适用范围：企业端 Web、共享契约

## 1. 目标和背景

本任务承接 `docs/tasks/enterprise-web-prep/task-spec.md` 中推荐的首个可开发切片：企业端登录与工作台壳。

当前 `apps/enterprise-web` 仍是初始化页，后续企业认证、职位管理、简历管理、面试邀请、企业账号与角色管理都需要统一的登录态、导航、会话 DTO、权限码和无权限态。先完成本任务，可以避免后续页面各自散落权限字符串和状态判断。

## 2. 范围内

- 在 `packages/shared-kernel` 补齐企业端角色码、权限码、数据范围码和当前会话 DTO。
- 在 `apps/enterprise-web` 建立企业端 API client 边界和 mock session adapter。
- 在 `apps/enterprise-web` 建立登录页、受保护布局、导航配置、工作台占位页和无权限页。
- 用企业管理员与企业 HR 两组会话验证菜单权限差异。

## 3. 范围外

- 不实现真实后端登录写入。
- 不实现账号、角色、权限的增删改。
- 不实现企业认证、职位、简历、面试业务数据写入。
- 不修改 `apps/mp`。
- 不修改 `apps/admin-web`。

## 4. 公共底座接入

本任务命中公共底座检查表：

- 新增企业端角色码、权限码、数据范围权限。
- 新增企业端当前会话 DTO 和权限菜单消费契约。
- 企业端页面必须消费共享权限定义，不能在页面内散落临时权限字符串。

落点：

- 稳定权限码、角色码、数据范围码、会话 DTO：`packages/shared-kernel`。
- 登录接口真实实现：后续 `apps/api` auth/RBAC/foundation 模块。
- 企业端页面壳：`apps/enterprise-web`。

## 5. 验收标准

1. 企业端 typecheck 能解析 `@nuanyi/shared-kernel`。
2. `shared-kernel` 导出企业管理员、企业 HR 角色码。
3. `shared-kernel` 导出企业端菜单权限、按钮权限和数据范围权限。
4. 企业端登录页包含常驻 label、加载态和错误态。
5. 未登录访问受保护页面会进入登录页或登录提示。
6. 已登录企业管理员可看到系统设置中的账号与角色入口。
7. 已登录企业 HR 不显示账号与角色入口。
8. 无权限访问时展示“暂无权限访问该功能，请联系管理员”。
9. 不引入端内硬编码状态机或散落权限字符串。

## 6. 相关文件

- `packages/shared-kernel/src/permissions/index.ts`
- `packages/shared-kernel/src/contracts/index.ts`
- `apps/enterprise-web/src/app`
- `apps/enterprise-web/src/features/enterprise-session`
- `apps/enterprise-web/src/features/navigation`
