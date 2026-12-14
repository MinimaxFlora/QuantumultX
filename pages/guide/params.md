---
title:
  en: Parameter Reference
  zh-CN: 参数全表
description:
  en: Every link parameter for servers, routing and rewrites, grouped by purpose, with values and effects.
  zh-CN: 节点、分流、重写全部链接参数，按用途分组，含取值与说明。
categories:
  - guide
top: 70
---

::: en
Parameters go after the `#` in the resource link, joined with `&`. In keywords, `+` means “or” and `.` means “and”; see [Configuration](/guide/configuration#parameter-syntax-and-encoding) for encoding rules. The tables below are grouped by purpose, noting which resource types each parameter applies to.
:::

::: zh-CN
参数写在资源链接 `#` 后，多个参数用 `&` 连接。关键词 `+` 为或、`.` 为与；特殊字符编码规则见[配置说明](/guide/configuration#参数语法与编码)。下表按用途分组，节点 / 分流 / 重写资源各自适用的参数已注明。
:::

## Server parameters {lang="en"}
## 节点参数 {lang="zh-CN"}

### Filtering {lang="en"}
### 筛选 {lang="zh-CN"}

::: en
| Parameter | Description |
|---|---|
| `in` / `out` | Keep / remove by server name; `+` is “or”, `.` is “and”, a literal dot is `\.` |
| `regex` / `regout` | Keep / remove by regular expression, matched against the whole server configuration |
| `del=1` | Remove duplicate servers with the same name |
| `sfilter` | Base64-encoded custom filter script (takes `servers`, returns an array) |
:::

::: zh-CN
| 参数 | 说明 |
|---|---|
| `in` / `out` | 按节点名保留 / 删除，`+` 为或、`.` 为与，字面点写 `\.` |
| `regex` / `regout` | 正则保留 / 删除，匹配整条节点配置 |
| `del=1` | 重名节点去重删除 |
| `sfilter` | Base64 编码的自定义筛选脚本（入参 `servers`，返回数组） |
:::

### Naming and sorting {lang="en"}
### 命名与排序 {lang="zh-CN"}

::: en
| Parameter | Description |
|---|---|
| `emoji=1/2/-1` | Add region flags to server names / mainland-China variant / remove flags |
| `rename` / `rrname` | Rename: `old@new`, `prefix@`, `@suffix`, multiple items joined with `+`, a trailing `☠️` deletes the fragment; `rrname` renames before other naming steps |
| `replace` | Regex-replace the whole configuration, `regex@str`, multiple items joined with `+` |
| `delreg` | Delete fields inside the server name by regular expression |
| `srename` | Base64-encoded custom rename script (takes `servers`, returns an array) |
| `ptn=1-8` / `npt=1-8` | Glyph style for Latin letters / digits in server names |
| `cap=0` | Title-case server names (first letter of each word capitalised) |
| `suffix=1/-1` | Add a type glyph after / before the server name |
| `sort=1/-1/x/0` | Ascending / descending / random / original order |
| `sort=🇭🇰>🇯🇵` / `sort=IEPL<IPLC` | Grouped sorting by keyword; `>` moves a group earlier, `<` later |
| `sortx=1/-1` | Secondary sorting within groups |

Placeholders available in renaming and replacement: `$type0-8`, `$types`, `$typeu` (protocol type), `$index0-8` (index), `$emoji1/2` (region flag), `$tag` (resource tag).
:::

::: zh-CN
| 参数 | 说明 |
|---|---|
| `emoji=1/2/-1` | 添加 / 国行版 / 删除节点名地区旗帜 |
| `rename` / `rrname` | 重命名：`旧@新`、`前缀@`、`@后缀`，`+` 连接多项，末尾 `☠️` 删片段；`rrname` 在其它命名处理前先改名 |
| `replace` | 正则替换整条配置 `regex@str`，多项用 `+` 连接 |
| `delreg` | 正则删除节点名内字段 |
| `srename` | Base64 编码的自定义重命名脚本（入参 `servers`，返回数组） |
| `ptn=1-8` / `npt=1-8` | 节点名英文字母 / 数字字形样式 |
| `cap=0` | 节点名标题式大小写（每词首字母大写） |
| `suffix=1/-1` | 节点名后 / 前加类型字形 |
| `sort=1/-1/x/0` | 正序 / 逆序 / 随机 / 原序 |
| `sort=🇭🇰>🇯🇵` / `sort=IEPL<IPLC` | 按关键词分组排序，`>` 靠前、`<` 靠后 |
| `sortx=1/-1` | 分组内二次排序 |

重命名与替换中可用占位符：`$type0-8`、`$types`、`$typeu`（协议类型）、`$index0-8`（序号）、`$emoji1/2`（地区旗帜）、`$tag`（资源标签）。
:::

### Connection and TLS {lang="en"}
### 连接与 TLS {lang="zh-CN"}

::: en
| Parameter | Description |
|---|---|
| `udp=1/-1` | Force `udp-relay` on / off |
| `tfo=1/-1` | Force `fast-open` on / off |
| `uot=1` | Enable `udp-over-tcp` (SS/SSR only, build 665+) |
| `aead=-1` | Disable VMess AEAD |
| `cert=1/-1/domain` | TLS certificate verification on / off / verification domain (domain needs build 938+, independent of SNI) |
| `csha` / `psha` | Certificate / public-key SHA256 fingerprint |
| `alpn` | TLS ALPN, e.g. `h2`, `http/1.1` (applies with WSS) |
| `host=domain` | Replace the TLS / obfuscation host name; a trailing `☠️` also fills in missing fields |
| `obfs=vhttp/shttp` | Select vmess-http / shadowsocks-http |
| `tls13=1` | Force `tls13=true` |
| `tsession=0/1/2` | TLS session: `0` disables session tickets, `1` disables session reuse, `2` disables both (build 771+) |
| `checkurl` | Set `server_check_url`, e.g. `http://www.gstatic.com/generate_204` |
:::

::: zh-CN
| 参数 | 说明 |
|---|---|
| `udp=1/-1` | 强制开启 / 关闭 `udp-relay` |
| `tfo=1/-1` | 强制开启 / 关闭 `fast-open` |
| `uot=1` | 开启 `udp-over-tcp`（仅 SS/SSR，build 665+） |
| `aead=-1` | 关闭 VMess AEAD |
| `cert=1/-1/域名` | TLS 证书验证开 / 关 / 校验域名（域名需 build 938+，独立于 SNI） |
| `csha` / `psha` | 证书 / 公钥 SHA256 指纹 |
| `alpn` | TLS ALPN，如 `h2`、`http/1.1`（含 WSS 时生效） |
| `host=域名` | 替换 TLS / 混淆主机名，末尾 `☠️` 补写缺失字段 |
| `obfs=vhttp/shttp` | 指定 vmess-http / shadowsocks-http |
| `tls13=1` | 强制 `tls13=true` |
| `tsession=0/1/2` | TLS 会话：`0` 禁用 session ticket、`1` 禁用 session reuse、`2` 两者都禁用（build 771+） |
| `checkurl` | 指定 `server_check_url`，如 `http://www.gstatic.com/generate_204` |
:::

## Routing parameters {lang="en"}
## 分流参数 {lang="zh-CN"}

::: en
| Parameter | Description |
|---|---|
| `in` / `out` | Keep / disable rules by keyword |
| `regex` / `regout` | Keep / remove by regular expression |
| `policy` | Assign a routing policy group (empty keeps the original policy; Shawn is used when there is none) |
| `pset=regex@policy+...` | Assign different policy groups by keyword; applies after `policy` |
| `replace` | Regex-replace rule content |
| `fcr=1/2/3` | force-cellular / multi-interface / multi-interface-balance |
| `via=interface` | `via-interface`; `0` means `%TUN%` |
| `relay=policy-name` | Turn a server subscription into proxy-chain routing rules (add to a routing resource; policy preference must be off) |
| `hide=0` | Keep filtered-out rules as disabled lines (regex-filtered rules are still deleted); `hide=1` removes them |
:::

::: zh-CN
| 参数 | 说明 |
|---|---|
| `in` / `out` | 关键词保留 / 禁用规则 |
| `regex` / `regout` | 正则保留 / 删除 |
| `policy` | 指定分流策略组（留空沿用原策略，无策略时用 Shawn） |
| `pset=regex@policy+...` | 按关键词指定不同策略组，在 `policy` 之后生效 |
| `replace` | 正则替换规则内容 |
| `fcr=1/2/3` | force-cellular / multi-interface / multi-interface-balance |
| `via=接口` | `via-interface`，`0` 表示 `%TUN%` |
| `relay=策略名` | 节点订阅转代理链分流规则（加在分流资源，须关闭策略偏好） |
| `hide=0` | 筛除规则保留为禁用行（正则筛除仍直接删除）；`hide=1` 直接移除 |
:::

## Rewrite parameters {lang="en"}
## 重写参数 {lang="zh-CN"}

::: en
| Parameter | Description |
|---|---|
| `in` / `out` | Keep / disable rules by keyword |
| `inhn` / `outhn` | Keep / remove hostnames |
| `regex` / `regout` | Keep / remove by regular expression |
| `replace` | Regex-replace rule content |
| `cdn=1` | Rewrite GitHub script URLs to `fastly.jsdelivr.net` |
| `hide=0` | Keep filtered-out rules as disabled lines; `hide=1` removes them |
:::

::: zh-CN
| 参数 | 说明 |
|---|---|
| `in` / `out` | 关键词保留 / 禁用规则 |
| `inhn` / `outhn` | 保留 / 删除 hostname |
| `regex` / `regout` | 正则保留 / 删除 |
| `replace` | 正则替换规则内容 |
| `cdn=1` | GitHub 脚本地址转 `fastly.jsdelivr.net` |
| `hide=0` | 筛除规则保留为禁用行；`hide=1` 直接移除 |
:::

## Notifications and traffic {lang="en"}
## 通知与流量 {lang="zh-CN"}

::: en
| Parameter | Description |
|---|---|
| `ntf=0/1` | Key alerts only / show a parse summary (default: alerts only on anomalies) |
| `cnt=1` | Show the full server list / a rule preview (up to 10 positions and types); takes precedence over `ntf` |
| `info=1` | Show provider traffic info in the notification / merge the traffic summary into it |
| `flow=expiry-date:total-GB:used-GB` | Enter traffic info manually; view it with `info=1` |
:::

::: zh-CN
| 参数 | 说明 |
|---|---|
| `ntf=0/1` | 仅关键提醒 / 显示解析汇总（默认异常时才提醒） |
| `cnt=1` | 节点显示完整列表 / 规则预览（最多 10 条位置与类型），优先于 `ntf` |
| `info=1` | 通知显示机场流量信息 / 流量摘要并入通知 |
| `flow=到期日:总GB:已用GB` | 手填流量信息，配合 `info=1` 查看 |
:::

## Source and output {lang="en"}
## 来源与输出 {lang="zh-CN"}

::: en
| Parameter | Description |
|---|---|
| `type=nodes/list/clash/domain-set/rule/module` | Force the source format (default: auto-detect) |
| `dst=rewrite/filter` | Conversion target for modules / rule sets (default: auto-detect) |
| `UA=1` / `user-agent=...` | On build 921+, re-fetch the remote resource with the given UA; `UA=0` disables automatic retry |
| `b64=0` | No effect, matching the reference: server output is always Base64 |
| `dbg=1` | Append detected-format diagnostics to the notification |
| `profile=111` | Selector digits for full-configuration resources: servers / routing / rewrites in order (`1` = selected); a single character `1` = rewrites only, `8` = routing only, `9` = routing + rewrites; `0` / `000` / omitted = all |
:::

::: zh-CN
| 参数 | 说明 |
|---|---|
| `type=nodes/list/clash/domain-set/rule/module` | 强制指定来源格式（默认自动识别） |
| `dst=rewrite/filter` | 模块 / 规则集转换目标（默认自动判断） |
| `UA=1` / `user-agent=...` | build 921+ 以指定 UA 重拉远程资源；`UA=0` 关闭自动重试 |
| `b64=0` | 与参考一致实际不生效，节点输出恒为 Base64 |
| `dbg=1` | 通知追加识别格式诊断 |
| `profile=111` | 完整配置远程资源选择位：三位依次为节点 / 分流 / 重写（`1`=选）；单字符 `1`=仅重写、`8`=仅分流、`9`=分流+重写；`0`/`000`/不填为全选 |
:::

## Examples {lang="en"}
## 示例 {lang="zh-CN"}

```text
#in=香港.0\.2倍率+台湾&out=BGP&regex=iplc
#rename=香港@HK+@[1X]
#emoji=1&tfo=1&in=香港+台湾&sort=🇭🇰>🇹🇼>🇯🇵
```

::: en
More combinations are in [Examples](/guide/examples).
:::

::: zh-CN
更多组合见[使用示例](/guide/examples)。
:::
