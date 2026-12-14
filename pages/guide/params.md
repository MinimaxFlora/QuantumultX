---
title: 参数全表
categories:
  - guide
top: 70
---

# 参数全表

参数写在资源链接 `#` 后，多个参数用 `&` 连接。关键词 `+` 为或、`.` 为与；特殊字符编码规则见[配置说明](/guide/configuration#参数语法与编码)。下表按用途分组，节点 / 分流 / 重写资源各自适用的参数已注明。

## 节点参数

### 筛选

| 参数 | 说明 |
|---|---|
| `in` / `out` | 按节点名保留 / 删除，`+` 为或、`.` 为与，字面点写 `\.` |
| `regex` / `regout` | 正则保留 / 删除，匹配整条节点配置 |
| `del=1` | 重名节点去重删除 |
| `sfilter` | Base64 编码的自定义筛选脚本（入参 `servers`，返回数组） |

### 命名与排序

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

### 连接与 TLS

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

## 分流参数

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

## 重写参数

| 参数 | 说明 |
|---|---|
| `in` / `out` | 关键词保留 / 禁用规则 |
| `inhn` / `outhn` | 保留 / 删除 hostname |
| `regex` / `regout` | 正则保留 / 删除 |
| `replace` | 正则替换规则内容 |
| `cdn=1` | GitHub 脚本地址转 `fastly.jsdelivr.net` |
| `hide=0` | 筛除规则保留为禁用行；`hide=1` 直接移除 |

## 通知与流量

| 参数 | 说明 |
|---|---|
| `ntf=0/1` | 仅关键提醒 / 显示解析汇总（默认异常时才提醒） |
| `cnt=1` | 节点显示完整列表 / 规则预览（最多 10 条位置与类型），优先于 `ntf` |
| `info=1` | 通知显示机场流量信息 / 流量摘要并入通知 |
| `flow=到期日:总GB:已用GB` | 手填流量信息，配合 `info=1` 查看 |

## 来源与输出

| 参数 | 说明 |
|---|---|
| `type=nodes/list/clash/domain-set/rule/module` | 强制指定来源格式（默认自动识别） |
| `dst=rewrite/filter` | 模块 / 规则集转换目标（默认自动判断） |
| `UA=1` / `user-agent=...` | build 921+ 以指定 UA 重拉远程资源；`UA=0` 关闭自动重试 |
| `b64=0` | 与参考一致实际不生效，节点输出恒为 Base64 |
| `dbg=1` | 通知追加识别格式诊断 |
| `profile=111` | 完整配置远程资源选择位：三位依次为节点 / 分流 / 重写（`1`=选）；单字符 `1`=仅重写、`8`=仅分流、`9`=分流+重写；`0`/`000`/不填为全选 |

## 示例

```text
#in=香港.0\.2倍率+台湾&out=BGP&regex=iplc
#rename=香港@HK+@[1X]
#emoji=1&tfo=1&in=香港+台湾&sort=🇭🇰>🇹🇼>🇯🇵
```

更多组合见[使用示例](/guide/examples)。
