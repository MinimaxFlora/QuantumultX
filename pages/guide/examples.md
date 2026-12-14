---
title:
  en: Examples
  zh-CN: 使用示例
description:
  en: Ready-made parameter combinations for server subscriptions, routing rules, rewrites and troubleshooting.
  zh-CN: 节点订阅、分流、重写与排查的现成参数组合。
categories:
  - guide
top: 60
---

::: en
Append the parameters below after the `#` in a resource link. Parameter meanings are in the [Parameter reference](/guide/params).
:::

::: zh-CN
以下示例把参数接在资源链接 `#` 后即可；参数含义查[参数全表](/guide/params)。
:::

## Server subscriptions {lang="en"}
## 节点订阅 {lang="zh-CN"}

::: en
Keep only Hong Kong and Taiwan servers, add flags, and enable TFO:

```text
subscription-link#emoji=1&tfo=1&in=香港+台湾
```

Remove high-multiplier and test servers:

```text
subscription-link#out=倍率+测试+过期
```

Keep low-multiplier Hong Kong servers (`.` is “and”, a literal dot is `\.`) and exclude BGP routes:

```text
subscription-link#in=香港.0\.2倍率+台湾&out=BGP
```

Rename, then sort grouped by region:

```text
subscription-link#rename=香港@HK+日本@JP&sort=🇭🇰>🇹🇼>🇯🇵>🇸🇬
```

Add a uniform prefix to every server, deduplicate, and sort by name ascending:

```text
subscription-link#rename=机场名@&del=1&sort=1
```

Force certificate verification and set the check URL:

```text
subscription-link#cert=1&checkurl=http://www.gstatic.com/generate_204
```

Force UDP relay and TFO on, and re-add flags after removing existing ones:

```text
subscription-link#udp=1&tfo=1&emoji=1
```
:::

::: zh-CN
只保留香港、台湾节点并添加旗帜、开启 TFO：

```text
订阅链接#emoji=1&tfo=1&in=香港+台湾
```

删除高倍率与测试节点：

```text
订阅链接#out=倍率+测试+过期
```

保留低倍率香港节点（`.` 为与，字面点写 `\.`），同时排除 BGP 线路：

```text
订阅链接#in=香港.0\.2倍率+台湾&out=BGP
```

重命名并按地区分组排序：

```text
订阅链接#rename=香港@HK+日本@JP&sort=🇭🇰>🇹🇼>🇯🇵>🇸🇬
```

给所有节点加统一前缀、去重、按名正序：

```text
订阅链接#rename=机场名@&del=1&sort=1
```

强制证书验证、指定测速地址：

```text
订阅链接#cert=1&checkurl=http://www.gstatic.com/generate_204
```

强制开启 UDP 中继与 TFO，删除已有旗帜后重新添加：

```text
订阅链接#udp=1&tfo=1&emoji=1
```
:::

## Routing rules {lang="en"}
## 分流规则 {lang="zh-CN"}

::: en
Assign a policy group and keep disabled rules:

```text
rules-link#policy=Proxy&hide=0
```

Map different policies by keyword:

```text
rules-link#pset=Netflix@流媒体+ChatGPT@AI
```

Keep only streaming-related rules, with the rest retained as visible disabled lines:

```text
rules-link#in=Netflix+YouTube&hide=0&policy=流媒体
```
:::

::: zh-CN
指定策略组并保留禁用规则：

```text
规则链接#policy=Proxy&hide=0
```

按关键词映射不同策略：

```text
规则链接#pset=Netflix@流媒体+ChatGPT@AI
```

只保留流媒体相关规则，其余禁用行保留可见：

```text
规则链接#in=Netflix+YouTube&hide=0&policy=流媒体
```
:::

## Rewrite rules {lang="en"}
## 重写规则 {lang="zh-CN"}

::: en
Keep only a given hostname and rewrite scripts to a CDN:

```text
rewrite-link#inhn=example.com&cdn=1
```

Remove every rewrite for one hostname:

```text
rewrite-link#outhn=ads.example.com
```
:::

::: zh-CN
只保留指定主机名、脚本转 CDN：

```text
重写链接#inhn=example.com&cdn=1
```

删除某个 hostname 的全部重写：

```text
重写链接#outhn=ads.example.com
```
:::

## Notifications and troubleshooting {lang="en"}
## 通知与排查 {lang="zh-CN"}

::: en
Show a summary and traffic on every refresh:

```text
subscription-link#ntf=1&info=1
```

When an import is empty or the format is misdetected, add diagnostics to see the detection result:

```text
subscription-link#dbg=1&ntf=1
```

When the source format is misdetected, force it (Clash YAML here):

```text
subscription-link#type=clash
```
:::

::: zh-CN
每次刷新显示汇总与流量：

```text
订阅链接#ntf=1&info=1
```

导入为空或格式识别不对时，加诊断看识别结果：

```text
订阅链接#dbg=1&ntf=1
```

来源格式被误判时强制指定（如 Clash YAML）：

```text
订阅链接#type=clash
```
:::
