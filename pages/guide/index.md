---
title: 介绍
categories:
  - guide
top: 100
---

# 介绍

Quantumult X 资源解析器把其它格式的服务器订阅、分流规则、重写规则转换成 Quantumult X 可导入的格式，并可通过资源链接 `#` 后的参数做筛选、改名、排序与策略修改。解析在 Quantumult X 本地运行，订阅内容不经过第三方服务器。

功能对标 [KOP-XIAO/QuantumultX](https://github.com/KOP-XIAO/QuantumultX) 的 `resource-parser.js`（作者 Shawn），本项目为独立实现，感谢原作者与原项目致谢名单中的贡献者。已实现范围与已知差距如实记录在[功能对照](/guide/parity)，不宣称与参考逐字一致。

## 它能做什么

- **节点订阅**：SS、SSR、VMess（ws / http / tcp+tls）、VLESS（ws / http / tcp、Reality 字段）、Trojan、AnyTLS、HTTP(S)、SOCKS5、Hysteria2、mieru；明文 URI 列表、整体 Base64、QX 原生节点行、Clash `proxies:` YAML、SIP008 / SSD、Surge / Loon / Shadowrocket 节点行与完整配置 `[Proxy]` 提取。
- **分流规则**：DOMAIN / HOST / IP-CIDR 等规则类型改写，策略指定与按关键词映射、代理链（relay）、蜂窝与接口设置、规则去重。
- **重写规则**：QX 重写行、hostname 合并去重、Surge 模块 / Loon 插件 / Map Local / jsonjq 转换、GitHub 脚本地址转 jsDelivr。
- **链接参数**：地区旗帜、关键词与正则筛选、重命名与占位符、字形样式、分组排序、UDP / TFO / 证书等连接开关、通知与流量显示，全部写在链接 `#` 后。
- **Parser Helper 面板**：在 Quantumult X 内编辑远程资源时，以节点 / 分流 / 重写三套可视化面板生成参数，无需手写。

## 工作方式

1. 在 Quantumult X 配置 `[general]` 中设置 `resource_parser_url` 指向本站的 `resource-parser.js`。
2. 添加或刷新远程资源（节点订阅、分流、重写）时，Quantumult X 先拉取原始内容，再交给解析器。
3. 解析器按资源类型自动识别来源格式（也可用 `type=` 参数强制指定），转换并应用链接 `#` 后的参数。
4. 转换结果交回 Quantumult X 导入；节点输出为 Base64，分流 / 重写输出为明文，`hostname=` 置于末行。

## 下一步

- 第一次使用：看[快速开始](/guide/getting-started)，三步完成安装与第一条带参数的订阅。
- 想了解参数语法与编码规则：看[配置说明](/guide/configuration)。
- 查某个参数的取值：看[参数全表](/guide/params)。
- 直接抄现成组合：看[使用示例](/guide/examples)；遇到问题先查 [FAQ](/guide/faq)。
