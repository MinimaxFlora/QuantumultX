---
title:
  en: Introduction
  zh-CN: 介绍
description:
  en: What the Quantumult X resource parser does, how it works, and where to go next.
  zh-CN: Quantumult X 资源解析器能做什么、如何工作，以及下一步看哪里。
categories:
  - guide
top: 100
---

::: en
The Quantumult X resource parser converts server subscriptions, routing rules and rewrite rules from other formats into a form Quantumult X can import. Parameters after the `#` in a resource link filter, rename, sort and reassign policies. Parsing runs locally inside Quantumult X; subscription content never passes through a third-party server.

It is feature-matched to `resource-parser.js` from [KOP-XIAO/QuantumultX](https://github.com/KOP-XIAO/QuantumultX) (by Shawn) as an independent implementation. Thanks to the original author and the contributors credited there. Implemented scope and known gaps are recorded honestly in [Feature parity](/guide/parity); no claim of verbatim equivalence with the reference is made.
:::

::: zh-CN
Quantumult X 资源解析器把其它格式的服务器订阅、分流规则、重写规则转换成 Quantumult X 可导入的格式，并可通过资源链接 `#` 后的参数做筛选、改名、排序与策略修改。解析在 Quantumult X 本地运行，订阅内容不经过第三方服务器。

功能对标 [KOP-XIAO/QuantumultX](https://github.com/KOP-XIAO/QuantumultX) 的 `resource-parser.js`（作者 Shawn），本项目为独立实现，感谢原作者与原项目致谢名单中的贡献者。已实现范围与已知差距如实记录在[功能对照](/guide/parity)，不宣称与参考逐字一致。
:::

## What it does {lang="en"}
## 它能做什么 {lang="zh-CN"}

::: en
- **Server subscriptions**: SS, SSR, VMess (ws / http / tcp+tls), VLESS (ws / http / tcp, Reality fields), Trojan, AnyTLS, HTTP(S), SOCKS5, Hysteria2 and mieru; plain URI lists, whole-list Base64, native Quantumult X lines, Clash `proxies:` YAML, SIP008 / SSD, Surge / Loon / Shadowrocket lines, and `[Proxy]` extraction from full configurations.
- **Routing rules**: rule-type conversion for DOMAIN / HOST / IP-CIDR and others, policy assignment and keyword mapping, proxy chaining (relay), cellular and interface settings, and rule deduplication.
- **Rewrite rules**: Quantumult X rewrite lines, hostname merging and deduplication, Surge module / Loon plugin / Map Local / jsonjq conversion, and GitHub script URLs rewritten to jsDelivr.
- **Link parameters**: region flags, keyword and regex filtering, renaming with placeholders, glyph styles, grouped sorting, UDP / TFO / certificate switches, notifications and traffic display — all after the `#` in the link.
- **Parser Helper panel**: while editing a remote resource in Quantumult X, three visual panels (servers / routing / rewrites) generate the parameters for you, with no hand-writing.
:::

::: zh-CN
- **节点订阅**：SS、SSR、VMess（ws / http / tcp+tls）、VLESS（ws / http / tcp、Reality 字段）、Trojan、AnyTLS、HTTP(S)、SOCKS5、Hysteria2、mieru；明文 URI 列表、整体 Base64、QX 原生节点行、Clash `proxies:` YAML、SIP008 / SSD、Surge / Loon / Shadowrocket 节点行与完整配置 `[Proxy]` 提取。
- **分流规则**：DOMAIN / HOST / IP-CIDR 等规则类型改写，策略指定与按关键词映射、代理链（relay）、蜂窝与接口设置、规则去重。
- **重写规则**：QX 重写行、hostname 合并去重、Surge 模块 / Loon 插件 / Map Local / jsonjq 转换、GitHub 脚本地址转 jsDelivr。
- **链接参数**：地区旗帜、关键词与正则筛选、重命名与占位符、字形样式、分组排序、UDP / TFO / 证书等连接开关、通知与流量显示，全部写在链接 `#` 后。
- **Parser Helper 面板**：在 Quantumult X 内编辑远程资源时，以节点 / 分流 / 重写三套可视化面板生成参数，无需手写。
:::

## How it works {lang="en"}
## 工作方式 {lang="zh-CN"}

::: en
1. In the `[general]` section of your Quantumult X configuration, set `resource_parser_url` to this site's `resource-parser.js`.
2. When you add or refresh a remote resource (server subscription, routing or rewrite), Quantumult X fetches the original content first, then hands it to the parser.
3. The parser detects the source format from the resource type (or from a `type=` parameter when forced), converts it, and applies the parameters after the `#`.
4. The result returns to Quantumult X for import: servers as Base64, routing and rewrites as plain text, with `hostname=` on the last line.
:::

::: zh-CN
1. 在 Quantumult X 配置 `[general]` 中设置 `resource_parser_url` 指向本站的 `resource-parser.js`。
2. 添加或刷新远程资源（节点订阅、分流、重写）时，Quantumult X 先拉取原始内容，再交给解析器。
3. 解析器按资源类型自动识别来源格式（也可用 `type=` 参数强制指定），转换并应用链接 `#` 后的参数。
4. 转换结果交回 Quantumult X 导入；节点输出为 Base64，分流 / 重写输出为明文，`hostname=` 置于末行。
:::

## Next steps {lang="en"}
## 下一步 {lang="zh-CN"}

::: en
- First time here: [Getting started](/guide/getting-started) covers installation and your first parameterised subscription in three steps.
- Parameter syntax and encoding rules: see [Configuration](/guide/configuration).
- Looking up a value: see the [Parameter reference](/guide/params).
- Ready-made combinations: see [Examples](/guide/examples). Problems: check the [FAQ](/guide/faq) first.
:::

::: zh-CN
- 第一次使用：看[快速开始](/guide/getting-started)，三步完成安装与第一条带参数的订阅。
- 想了解参数语法与编码规则：看[配置说明](/guide/configuration)。
- 查某个参数的取值：看[参数全表](/guide/params)。
- 直接抄现成组合：看[使用示例](/guide/examples)；遇到问题先查 [FAQ](/guide/faq)。
:::
