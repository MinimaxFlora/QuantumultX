---
title:
  en: Getting Started
  zh-CN: 快速开始
description:
  en: Set the parser URL, add a subscription, and personalise it with link parameters in three steps.
  zh-CN: 三步完成解析器地址设置、订阅添加与链接参数个性化。
categories:
  - guide
top: 90
---

## Step 1: Set the parser URL {lang="en"}
## 第一步：设置解析器地址 {lang="zh-CN"}

::: en
Add this line to the `[general]` section of your Quantumult X configuration file:
:::

::: zh-CN
在 Quantumult X 配置文件 `[general]` 部分加入：
:::

```ini
resource_parser_url = https://qx.tatalvpai.vip/resource-parser.js
```

:::: en
::: warning “No custom parser” message?
Long-press the icon at the bottom right of Quantumult X, tap the refresh button on the left to update resources, quit the app from the background, then reopen it and wait for the parser description to appear. See the [FAQ](/guide/faq#no-custom-parser-message).
:::
::::

:::: zh-CN
::: warning 提示「没有自定义解析器」？
长按 Quantumult X 右下角图标，点击左侧刷新按钮更新资源，后台退出 app，再打开等待解析器说明出现。详见 [FAQ](/guide/faq#提示没有自定义解析器)。
:::
::::

## Step 2: Add a subscription {lang="en"}
## 第二步：添加订阅 {lang="zh-CN"}

::: en
Add remote resources in Quantumult X as usual (server subscription, routing or rewrite links). With no parameters, the parser only converts formats: subscriptions and rules from other clients are imported in Quantumult X format.
:::

::: zh-CN
照常在 Quantumult X 中添加远程资源（节点订阅、分流或重写链接）。不加任何参数时，解析器只做格式转换：其它客户端的订阅、规则会被转换成 Quantumult X 格式导入。
:::

## Step 3: Personalise with link parameters {lang="en"}
## 第三步：用链接参数个性化 {lang="zh-CN"}

::: en
Append `#` to the resource link to use parameters, joined with `&`. For example, keep only Hong Kong and Taiwan servers, add region flags, and enable TCP Fast Open:

```text
your-subscription-link#emoji=1&tfo=1&in=香港+台湾
```

The most common parameters:

| Parameter | Effect |
|---|---|
| `emoji=1` | Add a region flag from the server name (`2` mainland-China variant, `-1` remove flags) |
| `in=香港+台湾` | Keep only servers whose name contains “香港” or “台湾” |
| `out=倍率+测试` | Remove servers whose name contains these keywords |
| `udp=1` / `tfo=1` | Force UDP relay / TCP Fast Open on |
| `sort=1` | Sort servers by name, ascending |
| `info=1` | Show subscription traffic in the notification |

See the [Parameter reference](/guide/params) for the full list and values, and [Examples](/guide/examples) for more combinations.
:::

::: zh-CN
在资源链接后加 `#` 使用参数，不同参数用 `&` 连接。例如只保留香港、台湾节点，添加地区旗帜并开启 TCP Fast Open：

```text
你的订阅链接#emoji=1&tfo=1&in=香港+台湾
```

几个最常用的参数：

| 参数 | 作用 |
|---|---|
| `emoji=1` | 按节点名地区添加旗帜（`2` 国行版，`-1` 删除旗帜） |
| `in=香港+台湾` | 只保留名字含「香港」或「台湾」的节点 |
| `out=倍率+测试` | 删除名字含这些关键词的节点 |
| `udp=1` / `tfo=1` | 强制开启 UDP 中继 / TCP Fast Open |
| `sort=1` | 按节点名正序排列 |
| `info=1` | 通知显示订阅流量信息 |

完整参数与取值见[参数全表](/guide/params)，更多组合见[使用示例](/guide/examples)。
:::

:::: en
::: tip Prefer not to write parameters by hand
Open the Parser Helper panel while editing a remote resource and tick or fill in the options; the link parameters are generated for you. There are three panels — servers, routing and rewrites — matching the resource type.
:::
::::

:::: zh-CN
::: tip 不想手写参数
编辑远程资源时打开 Parser Helper 面板，勾选、填写选项即可自动生成链接参数；面板分节点 / 分流 / 重写三套，与资源类型对应。
:::
::::

## Notes {lang="en"}
## 注意事项 {lang="zh-CN"}

::: en
- Parameters go after the `#` in the link; special characters must be URL-encoded, e.g. a literal `+` as `%2B`, a space as `%20`, `@` as `%40`, and a literal dot as `\.`. See [Configuration](/guide/configuration#parameter-syntax-and-encoding) for the rules.
- Some features are gated by Quantumult X build (for example UA re-fetch needs 921+, a separate certificate-verification domain needs 938+, Hysteria2 needs 965+). Older builds degrade or skip them with a notification; keeping the app current is recommended.
- A filter with no matches is silent by default. For troubleshooting, add `ntf=1` for a parse summary or `dbg=1` to see the detected source format.
:::

::: zh-CN
- 参数写在链接 `#` 后；特殊字符需 URL-Encode，如字面 `+` 写 `%2B`、空格写 `%20`、`@` 写 `%40`、字面点写 `\.`。规则详见[配置说明](/guide/configuration#参数语法与编码)。
- 部分功能有 Quantumult X build 门控（如 UA 重拉需 921+、证书校验域名需 938+、Hysteria2 需 965+），旧版会自动降级或跳过并通知，建议保持 app 为较新版本。
- 筛选无匹配时默认静默；排查问题可加 `ntf=1` 看解析汇总，或 `dbg=1` 看识别到的来源格式。
:::
