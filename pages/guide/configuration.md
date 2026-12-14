---
title:
  en: Configuration
  zh-CN: 配置说明
description:
  en: Parser URL, parameter syntax and encoding, supported source formats, output, notifications and build gates.
  zh-CN: 解析器地址、参数语法与编码、支持的来源格式、输出格式、通知行为与版本门控。
categories:
  - guide
top: 80
---

## Parser URL {lang="en"}
## 解析器地址 {lang="zh-CN"}

::: en
Add this line to the `[general]` section of your Quantumult X configuration file:
:::

::: zh-CN
在 Quantumult X 配置文件 `[general]` 部分加入：
:::

```ini
resource_parser_url = https://qx.tatalvpai.vip/resource-parser.js
```

::: en
Once set, Quantumult X passes remote resources (server subscriptions, routing, rewrites) through the parser when fetching them. The script is served from `/resource-parser.js` on this site and is always the latest version, so no manual update is needed. If you see a “no custom parser” message, refresh resources following the [FAQ](/guide/faq#no-custom-parser-message).
:::

::: zh-CN
设置后，Quantumult X 拉取远程资源（节点订阅、分流、重写）时会先经解析器转换。解析器脚本由本站根路径 `/resource-parser.js` 提供，始终为最新版，无需手动更新；如提示「没有自定义解析器」，按 [FAQ](/guide/faq#提示没有自定义解析器) 的步骤刷新资源即可。
:::

## Parameter syntax and encoding {lang="en"}
## 参数语法与编码 {lang="zh-CN"}

::: en
Parameters go after the `#` in the resource link, in `name=value` form, joined with `&`:

```text
subscription-link#emoji=1&tfo=1&in=香港+台湾
```

Conventions:

- Keywords joined with `+` mean “or”; joined with `.` they mean “and”. For example, `in=香港.0\.2倍率+台湾` keeps servers that contain both “香港” and “0.2倍率”, or that contain “台湾”.
- Rename and replace parameters separate their two sides with `@`, and multiple items are joined with `+`, e.g. `rename=香港@HK+日本@JP`.
- Special characters must be URL-encoded: a literal `+` as `%2B`, a space as `%20`, a literal `@` as `%40`, a literal `&` as `%26`, a literal `,` as `%2C`, and a literal dot as `\.` (`.` itself is the “and” separator).
:::

::: zh-CN
参数写在资源链接 `#` 之后，格式为 `参数=值`，多个参数用 `&` 连接：

```text
订阅链接#emoji=1&tfo=1&in=香港+台湾
```

约定：

- 多个关键词用 `+` 连接表示「或」，用 `.` 连接表示「与」。例如 `in=香港.0\.2倍率+台湾` 表示保留「含香港且含 0.2 倍率」或「含台湾」的节点。
- 重命名、替换类参数用 `@` 分隔左右两部分，多项用 `+` 连接，如 `rename=香港@HK+日本@JP`。
- 特殊字符需 URL-Encode：字面 `+` 写 `%2B`、空格写 `%20`、字面 `@` 写 `%40`、字面 `&` 写 `%26`、字面 `,` 写 `%2C`、字面点写 `\.`（`.` 本身是「与」分隔符）。
:::

:::: en
::: tip
Hand-written parameters are easy to get wrong on encoding. The Parser Helper panel (servers / routing / rewrites) generates them from ticked options and handles the encoding for you.
:::
::::

:::: zh-CN
::: tip
手写参数容易踩编码的坑。编辑远程资源时可用 Parser Helper 面板（节点 / 分流 / 重写三套）勾选生成参数，编码由面板处理。
:::
::::

## Supported source formats {lang="en"}
## 支持的来源格式 {lang="zh-CN"}

::: en
The parser detects the source format from the resource type; when detection is wrong, force it with the `type=` parameter (see [Source and output](/guide/params#source-and-output) in the parameter reference).
:::

::: zh-CN
解析器按资源类型自动识别来源格式；识别不准时可用 `type=` 参数强制指定（见[参数全表](/guide/params#来源与输出)）。
:::

### Server subscriptions {lang="en"}
### 节点订阅 {lang="zh-CN"}

::: en
- URI subscriptions: SS, SSR, VMess, VLESS, Trojan, AnyTLS, HTTP(S), SOCKS5, Hysteria2 and mieru, as a plain list or whole-list Base64.
- Native Quantumult X server lines.
- Clash / Mihomo YAML `proxies:` (a subset including anchors, merge keys, flow style and nested `ws-opts`); remote `proxy-providers` content is not fetched, only reported as not imported.
- SIP008 (with traffic-info pass-through) / SSD.
- Surge / Loon / Shadowrocket server lines, and `[Proxy]` extraction from full-configuration remote resources.
- Protocols Quantumult X does not support, such as TUIC, WireGuard and Snell, are skipped with a notice.
:::

::: zh-CN
- URI 订阅：SS、SSR、VMess、VLESS、Trojan、AnyTLS、HTTP(S)、SOCKS5、Hysteria2、mieru，明文列表或整体 Base64 均可。
- Quantumult X 原生节点行。
- Clash / Mihomo YAML 的 `proxies:`（含锚点、合并键、flow 写法与嵌套 `ws-opts` 等子集）；`proxy-providers` 的远程内容不会被拉取，仅提示未导入。
- SIP008（含流量信息回传）/ SSD。
- Surge / Loon / Shadowrocket 节点行，及完整配置远程资源的 `[Proxy]` 提取。
- TUIC、WireGuard、Snell 等 Quantumult X 不支持的协议会被跳过并提示。
:::

### Routing rules {lang="en"}
### 分流规则 {lang="zh-CN"}

::: en
- Rule lines such as DOMAIN / HOST / IP-CIDR, with types converted to Quantumult X spelling and duplicates removed.
- domain-set exact-domain lists (`type=domain-set`).
- v2rayN routing JSON conversion.
:::

::: zh-CN
- DOMAIN / HOST / IP-CIDR 等规则行，类型自动改写为 Quantumult X 写法并去重。
- domain-set 精确域名列表（`type=domain-set`）。
- v2rayN 路由 JSON 转换。
:::

### Rewrite rules {lang="en"}
### 重写规则 {lang="zh-CN"}

::: en
- Quantumult X rewrite lines, with `hostname=` merged, deduplicated and placed on the last line.
- Surge modules, Loon plugins (including modern syntax), Map Local (inline and legacy) and jsonjq (build 845+) conversion.
:::

::: zh-CN
- Quantumult X 重写行，`hostname=` 自动合并去重并置于末行。
- Surge 模块、Loon 插件（含现代语法）、Map Local（内联与旧式）、jsonjq（build 845+）转换。
:::

## Output format {lang="en"}
## 输出格式 {lang="zh-CN"}

::: en
- Servers: Base64 by default; `b64=0` requests plain text.
- Routing / rewrites: plain text, with `hostname=` on the last line.
- Traffic info: passed back to Quantumult X for display when the source carries it or `flow=` is set.
:::

::: zh-CN
- 节点：默认 Base64 输出；`b64=0` 可输出明文。
- 分流 / 重写：明文输出，`hostname=` 位于末行。
- 流量信息：来源带流量信息或设置 `flow=` 时回传给 Quantumult X 显示。
:::

## Notification behaviour {lang="en"}
## 通知行为 {lang="zh-CN"}

::: en
By default only anomalies are reported; successful imports and filters with no matches stay silent. Use `ntf=0/1`, `cnt=1` and `info=1` to switch to key alerts only, a summary on every refresh, server details / rule preview, or a traffic summary. See [Notifications and traffic](/guide/params#notifications-and-traffic) in the parameter reference.
:::

::: zh-CN
默认仅在异常时提醒，正常导入与筛选无匹配保持静默。可用 `ntf=0/1`、`cnt=1`、`info=1` 调整为仅关键提醒、每次显示汇总、列出节点明细 / 规则预览或附带流量摘要，见[参数全表 · 通知与流量](/guide/params#通知与流量)。
:::

## Build gates {lang="en"}
## 版本门控 {lang="zh-CN"}

::: en
Some fields and features depend on the Quantumult X build; older builds degrade or skip them with a notification. For example:

| Feature | Minimum build |
|---|---|
| jsonjq rewrite conversion | 845 |
| Re-fetching remote resources with a User-Agent | 921 |
| `cert=domain` separate verification domain | 938 |
| Hysteria2 servers | 965 |

Finer field-level gates also exist at builds 646 / 665 / 670 / 712 / 771 / 844 and others (for example `uot` needs 665+, `tsession` needs 771+). A recent Quantumult X build is recommended for the full feature set.
:::

::: zh-CN
部分字段与功能依赖 Quantumult X build 版本，旧版会自动降级或跳过并通知，例如：

| 功能 | 最低 build |
|---|---|
| jsonjq 重写转换 | 845 |
| User-Agent 重拉远程资源 | 921 |
| `cert=域名` 独立校验域名 | 938 |
| Hysteria2 节点 | 965 |

另有 646 / 665 / 670 / 712 / 771 / 844 等更细的字段门控（如 `uot` 需 665+、`tsession` 需 771+）。建议使用较新版本的 Quantumult X 以获得完整功能。
:::

## Full configurations and guided import {lang="en"}
## 完整配置与引导添加 {lang="zh-CN"}

::: en
- `profile=111` is for full-configuration remote resources: the three selector digits control whether servers / routing / rewrites are extracted, and the parser guides the import (open-url jump).
- For subscription links, Loon import links and similar cases, the parser shows a QR-code / guided-import prompt instead of failing outright.
:::

::: zh-CN
- `profile=111` 用于完整配置远程资源：三位选择位分别控制是否提取节点 / 分流 / 重写，解析器会引导添加（open-url 跳转）。
- 订阅链接、Loon 导入链接等场景下，解析器会给出扫码 / 引导添加提示，而不是直接报错。
:::
