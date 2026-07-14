# ENTERPRISE-CR-08 筛选入口统一

统一一个企业列表族的筛选 contract 与 adapter 入口，保持页面通过 adapter/facade 调 API，不改变 DTO、分页、状态或错误语义。

本轮不得扩展到多个页面、API 改造或业务状态机；完成 source guard、typecheck、build、diff check、handoff、commit、clean。
