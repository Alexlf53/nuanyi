# ENTERPRISE-A05 企业员工账号 PostgreSQL 验收

本轮只验收已合入的企业员工账号闭环：创建员工、角色读回、初始密码 `123456` 登录、`mustChangePassword` 读回、改密后重启 API 再登录。

禁止把 mock、local fallback 或页面静态状态作为成功证据；不新增首次登录弹窗、强制改密或自定义角色产品规则。完成后更新企业端 handoff，写明数据库、API 地址、每一步结果和未完成项。
