---
title: 配置说明
categories:
  - guide
top: 80
---

# 配置说明

## 解析器地址

在 Quantumult X 配置文件 `[general]` 部分加入：

```ini
resource_parser_url = http://qx.tatalvpai.vip/resource-parser.js
```

设置后，Quantumult X 拉取远程资源（节点订阅、分流、重写）时会先经解析器转换。解析器脚本由本站根路径 `/resource-parser.js` 提供，始终为最新版，无需手动更新；如提示「没有自定义解析器」，按 [FAQ](/guide/faq#提示没有自定义解析器) 的步骤刷新资源即可。

## 参数语法与编码

参数写在资源链接 `#` 之后，格式为 `参数=值`，多个参数用 `&` 连接：

```text
订阅链接#emoji=1&tfo=1&in=香港+台湾
```

约定：

- 多个关键词用 `+` 连接表示「或」，用 `.` 连接表示「与」。例如 `in=香港.0\.2倍率+台湾` 表示保留「含香港且含 0.2 倍率」或「含台湾」的节点。
- 重命名、替换类参数用 `@` 分隔左右两部分，多项用 `+` 连接，如 `rename=香港@HK+日本@JP`。
- 特殊字符需 URL-Encode：字面 `+` 写 `%2B`、空格写 `%20`、字面 `@` 写 `%40`、字面 `&` 写 `%26`、字面 `,` 写 `%2C`、字面点写 `\.`（`.` 本身是「与」分隔符）。

::: tip
手写参数容易踩编码的坑。编辑远程资源时可用 Parser Helper 面板（节点 / 分流 / 重写三套）勾选生成参数，编码由面板处理。
:::

## 支持的来源格式

解析器按资源类型自动识别来源格式；识别不准时可用 `type=` 参数强制指定（见[参数全表](/guide/params#来源与输出)）。

### 节点订阅

- URI 订阅：SS、SSR、VMess、VLESS、Trojan、AnyTLS、HTTP(S)、SOCKS5、Hysteria2、mieru，明文列表或整体 Base64 均可。
- Quantumult X 原生节点行。
- Clash / Mihomo YAML 的 `proxies:`（含锚点、合并键、flow 写法与嵌套 `ws-opts` 等子集）；`proxy-providers` 的远程内容不会被拉取，仅提示未导入。
- SIP008（含流量信息回传）/ SSD。
- Surge / Loon / Shadowrocket 节点行，及完整配置远程资源的 `[Proxy]` 提取。
- TUIC、WireGuard、Snell 等 Quantumult X 不支持的协议会被跳过并提示。

### 分流规则

- DOMAIN / HOST / IP-CIDR 等规则行，类型自动改写为 Quantumult X 写法并去重。
- domain-set 精确域名列表（`type=domain-set`）。
- v2rayN 路由 JSON 转换。

### 重写规则

- Quantumult X 重写行，`hostname=` 自动合并去重并置于末行。
- Surge 模块、Loon 插件（含现代语法）、Map Local（内联与旧式）、jsonjq（build 845+）转换。

## 输出格式

- 节点：默认 Base64 输出；`b64=0` 可输出明文。
- 分流 / 重写：明文输出，`hostname=` 位于末行。
- 流量信息：来源带流量信息或设置 `flow=` 时回传给 Quantumult X 显示。

## 通知行为

默认仅在异常时提醒，正常导入与筛选无匹配保持静默。可用 `ntf=0/1`、`cnt=1`、`info=1` 调整为仅关键提醒、每次显示汇总、列出节点明细 / 规则预览或附带流量摘要，见[参数全表 · 通知与流量](/guide/params#通知与流量)。

## 版本门控

部分字段与功能依赖 Quantumult X build 版本，旧版会自动降级或跳过并通知，例如：

| 功能 | 最低 build |
|---|---|
| jsonjq 重写转换 | 845 |
| User-Agent 重拉远程资源 | 921 |
| `cert=域名` 独立校验域名 | 938 |
| Hysteria2 节点 | 965 |

另有 646 / 665 / 670 / 712 / 771 / 844 等更细的字段门控（如 `uot` 需 665+、`tsession` 需 771+）。建议使用较新版本的 Quantumult X 以获得完整功能。

## 完整配置与引导添加

- `profile=111` 用于完整配置远程资源：三位选择位分别控制是否提取节点 / 分流 / 重写，解析器会引导添加（open-url 跳转）。
- 订阅链接、Loon 导入链接等场景下，解析器会给出扫码 / 引导添加提示，而不是直接报错。
