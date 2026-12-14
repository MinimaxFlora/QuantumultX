---
title:
  en: FAQ
  zh-CN: 常见问题
description:
  en: No-custom-parser messages, parameters not taking effect, empty imports, Clash subscriptions and build gates.
  zh-CN: 没有自定义解析器、参数不生效、节点导入为空、Clash 订阅与版本门控等问题。
categories:
  - guide
top: 50
---

## No custom parser message {lang="en"}
## 提示「没有自定义解析器」 {lang="zh-CN"}

::: en
Long-press the icon at the bottom right of Quantumult X, tap the refresh button on the left to update resources, quit Quantumult X from the background, then reopen it and wait for the parser description to appear. Confirm the parser URL is in the `[general]` section of your configuration:
:::

::: zh-CN
长按 Quantumult X 右下角图标，点击左侧刷新按钮更新资源，后台退出 Quantumult X，再打开等待解析器说明出现。解析器地址确认写在配置 `[general]` 部分：
:::

```ini
resource_parser_url = https://qx.tatalvpai.vip/resource-parser.js
```

## Parameters have no effect {lang="en"}
## 参数不生效 {lang="zh-CN"}

::: en
Confirm the parameters are after the `#` in the link and joined with `&`; special characters must be URL-encoded: a literal `+` as `%2B` (separators excepted), a space as `%20`, a literal `@` as `%40`, a literal `&` as `%26`, and a literal dot as `\.`. Alternatively, generate parameters with the Parser Helper panel to avoid hand-encoding mistakes. See [Configuration](/guide/configuration#parameter-syntax-and-encoding) for the rules.
:::

::: zh-CN
确认参数写在链接 `#` 后、参数间用 `&` 连接；特殊字符需 URL-Encode：字面 `+` 写 `%2B`（分隔符除外）、空格 `%20`、字面 `@` 写 `%40`、字面 `&` 写 `%26`、字面点 `\.`。也可以改用 Parser Helper 面板生成参数，避免手写编码出错。规则详见[配置说明](/guide/configuration#参数语法与编码)。
:::

## Servers import empty {lang="en"}
## 节点导入为空 {lang="zh-CN"}

::: en
First refresh with all parameters removed to confirm the subscription itself works, then add parameters back one at a time to isolate the cause. A filter with no matches is silent by default; add `ntf=1` for a summary or `dbg=1` to see the detected format. When the source format is misdetected, force it with `type=`, e.g. `type=clash`.
:::

::: zh-CN
先去掉全部参数刷新，确认订阅本身可用；再逐个加回参数定位。筛选无匹配时默认静默，可加 `ntf=1` 看汇总，或 `dbg=1` 看识别格式。来源格式被误判时用 `type=` 强制指定，如 `type=clash`。
:::

## Clash subscriptions import incompletely {lang="en"}
## Clash 订阅导入不全 {lang="zh-CN"}

::: en
Remote `proxy-providers` content is not fetched (matching the reference behaviour); use a full subscription containing `proxies:`, or add the provider link separately. Clash YAML is parsed as a subset: anchors, merge keys, flow style and nested `ws-opts` are supported; multi-line strings and complex anchor-alias chains are not.
:::

::: zh-CN
`proxy-providers` 远程内容不会被拉取（与参考行为一致），请改用包含 `proxies:` 的完整订阅，或单独添加 provider 链接。Clash YAML 为子集解析：锚点、合并键、flow 写法与嵌套 `ws-opts` 已支持，多行字符串与复杂锚点别名链不支持。
:::

## Some servers are skipped {lang="en"}
## 某些节点被跳过 {lang="zh-CN"}

::: en
Protocols Quantumult X does not support, such as TUIC, WireGuard and Snell, are skipped with a notification; Hysteria2 needs build 965+. The notification states the skip reason, and `cnt=1` shows server details.
:::

::: zh-CN
TUIC、WireGuard、Snell 等 Quantumult X 不支持的协议会被跳过并通知提示；Hysteria2 需要 build 965+。通知里会说明跳过原因，可加 `cnt=1` 查看节点明细。
:::

## Older Quantumult X builds {lang="en"}
## 旧版 Quantumult X {lang="zh-CN"}

::: en
Some fields and protocols are build-gated (for example UA re-fetch needs 921+, a separate certificate-verification domain needs 938+, Hysteria2 needs 965+, jsonjq needs 845+); older builds degrade or skip them with a notification. See the full gate table in [Configuration](/guide/configuration#build-gates), and keep the app current where possible.
:::

::: zh-CN
部分字段与协议有 build 门控（如 UA 重拉需 921+、证书校验域名需 938+、Hysteria2 需 965+、jsonjq 需 845+），旧版会自动降级或跳过并通知。完整门控表见[配置说明](/guide/configuration#版本门控)，建议保持 app 为较新版本。
:::

## Does the parser need manual updates {lang="en"}
## 解析器需要手动更新吗 {lang="zh-CN"}

::: en
No. `resource_parser_url` points at the latest script on this site, and Quantumult X fetches the current version on every resource refresh.
:::

::: zh-CN
不需要。`resource_parser_url` 指向本站根路径的最新版脚本，每次刷新资源时 Quantumult X 会拉取当前版本。
:::

## Relation to the original project {lang="en"}
## 与原项目是什么关系 {lang="zh-CN"}

::: en
It is feature-matched to `resource-parser.js` from [KOP-XIAO/QuantumultX](https://github.com/KOP-XIAO/QuantumultX) (by Shawn) as an independent implementation containing none of its code, with attribution retained. Implemented scope and remaining gaps are in [Feature parity](/guide/parity).
:::

::: zh-CN
功能对标 [KOP-XIAO/QuantumultX](https://github.com/KOP-XIAO/QuantumultX) 的 `resource-parser.js`（作者 Shawn），本项目为独立实现，不包含其代码，保留归属致谢。已实现范围与剩余差距见[功能对照](/guide/parity)。
:::
