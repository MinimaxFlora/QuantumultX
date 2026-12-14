---
layout: home
title: QuantumultX 资源解析器
titleTemplate: false

hero:
  name: QuantumultX
  text: 资源解析器
  tagline: 将其它格式的服务器订阅、分流规则、重写规则解析为 Quantumult X 格式，并可通过链接参数筛选、重命名、排序、指定策略。
  image:
    src: /logo.svg
    alt: QuantumultX 资源解析器
  actions:
    - theme: brand
      text: 快速上手
      link: /guide/getting-started
    - theme: alt
      text: 查看 GitHub
      link: https://github.com/MinimaxFlora/QuantumultX
    - theme: alt
      text: 参数全表
      link: /guide/params

features:
  - icon: 🛰️
    title: 多协议订阅
    details: SS、SSR、VMess、VLESS、Trojan、AnyTLS、HTTP(S)、SOCKS5、Hysteria2、mieru；明文或整体 Base64、QX 原生节点行、Clash proxies YAML、SIP008/SSD、Surge/Loon/Shadowrocket 节点行。
    link: /guide/configuration#支持的来源格式
    linkText: 支持格式
  - icon: 🔎
    title: 筛选与重命名
    details: 链接 # 后加参数即可按关键词或正则保留/删除节点，添加地区旗帜、重命名、字形样式、分组排序、去重与大小写转换。
    link: /guide/params#节点参数
    linkText: 节点参数
  - icon: 🔌
    title: 连接细节可控
    details: UDP 中继、TCP Fast Open、UDP over TCP、证书验证与指纹、ALPN、TLS Host、测速地址等逐项强制或沿用来源。
    link: /guide/params#连接与-tls
    linkText: 连接参数
  - icon: 🧭
    title: 分流规则转换
    details: DOMAIN / HOST / IP-CIDR 等规则类型改写，指定策略组、按关键词映射策略、代理链、蜂窝与接口、禁用行保留。
    link: /guide/params#分流参数
    linkText: 分流参数
  - icon: ✏️
    title: 重写规则转换
    details: hostname 合并去重、主机名筛选、GitHub 脚本转 jsDelivr，Surge 模块 / Loon 插件 / Map Local / jsonjq 转换。
    link: /guide/params#重写参数
    linkText: 重写参数
  - icon: 🔔
    title: 通知与流量
    details: 解析汇总、节点明细、规则预览与订阅流量通知分级可选，识别失败可换 User-Agent 自动重拉（build 921+）。
    link: /guide/params#通知与流量
    linkText: 通知参数
---

## 一行配置即可启用

在 Quantumult X 配置文件 `[general]` 部分加入解析器地址，之后所有远程资源都会先经解析器转换再导入：

```ini
resource_parser_url = http://qx.tatalvpai.vip/resource-parser.js
```

在订阅链接后加 `#` 使用参数，不同参数用 `&` 连接：

```text
你的订阅链接#emoji=1&tfo=1&in=香港+台湾
```

::: tip
不知道参数怎么写？在 Quantumult X 里编辑远程资源时可打开 Parser Helper 面板，节点 / 分流 / 重写三套面板会把选项自动拼成链接参数。全部参数见[参数全表](/guide/params)，常见组合见[使用示例](/guide/examples)。
:::
