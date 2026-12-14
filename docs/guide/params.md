# 参数说明

## 节点参数

| 参数 | 说明 |
|---|---|
| `emoji=1/2/-1` | 添加 / 国行版 / 删除节点名地区旗帜 |
| `udp=1/-1` | 强制开启/关闭 `udp-relay` |
| `tfo=1/-1` | 强制开启/关闭 `fast-open` |
| `uot=1` | 开启 `udp-over-tcp`（仅 SS/SSR） |
| `cert=1/-1/域名` | TLS 证书验证开/关/校验域名 |
| `csha` / `psha` | 证书 / 公钥 SHA256 指纹 |
| `alpn` | TLS ALPN，如 `h2`、`http/1.1` |
| `in` / `out` | 按节点名保留/删除，`+` 为或、`.` 为与 |
| `regex` / `regout` | 正则保留/删除，匹配整条节点配置 |
| `rename` / `rrname` | 重命名：`旧@新`、`前缀@`、`@后缀`，`+` 连接多项 |
| `replace` | 正则替换整条配置 `regex@str` |
| `delreg` | 正则删除节点名内字段 |
| `aead=-1` | 关闭 VMess AEAD |
| `checkurl` | 指定 `server_check_url` |
| `sort=1/-1/x/0` | 正序 / 逆序 / 随机 / 原序 |
| `info=1` | 通知显示机场流量信息 |
| `flow=到期日:总GB:已用GB` | 手填流量信息 |
| `ptn=1-8` / `npt=1-8` | 节点名英文字母 / 数字字形样式 |
| `sort=🇭🇰>🇯🇵` / `sort=IEPL<IPLC` | 按关键词分组排序，`>` 靠前、`<` 靠后 |
| `sfilter` / `srename` | Base64 编码的自定义筛选/重命名脚本（入参 `servers`，返回数组） |
| `host=域名` | 替换 TLS/混淆主机名，末尾 `☠️` 补写缺失字段 |
| `obfs=vhttp/shttp` | 指定 vmess-http / shadowsocks-http |
| 占位符 | rename/replace 中可用 `$type0-8`、`$types`、`$typeu`、`$index0-8`、`$emoji1/2`、`$tag` |
| `UA=1` / `user-agent=...` | build 921+ 以指定 UA 重拉远程资源；`UA=0` 关闭自动重试 |
| `type=nodes/list/clash/domain-set/rule/module` | 强制指定来源格式 |
| `dst=rewrite/filter` | 模块/规则集转换目标 |
| `suffix=1/-1` | 节点名后/前加类型字形 |
| `del=1` | 重名节点去重删除 |
| `tls13=1` | 强制 `tls13=true` |
| `cap=1/-1/2` | 节点名大写/小写/首字母大写 |
| `sortx=1/-1` | 分组内二次排序 |
| `b64=0` | 输出明文（默认 Base64） |
| `dbg=1` | 通知追加识别格式诊断 |
| `profile=111` | 完整配置远程资源选择位（节点/分流/重写） |

示例：`#in=香港.0\.2倍率+台湾&out=BGP&regex=iplc`、`#rename=香港@HK+@[1X]`

## 分流 / 重写参数

| 参数 | 说明 |
|---|---|
| `in` / `out` | 关键词保留/禁用规则 |
| `inhn` / `outhn` | 保留/删除 hostname |
| `regex` / `regout` | 正则保留/删除 |
| `policy` | 指定分流策略组 |
| `pset=regex@policy+...` | 按关键词指定不同策略组 |
| `replace` | 正则替换规则内容 |
| `cdn=1` | GitHub 脚本地址转 `fastly.jsdelivr.net` |
| `fcr=1/2/3` | force-cellular / multi-interface / multi-interface-balance |
| `via=接口` | `via-interface`，`0` 表示 `%TUN%` |
| `relay=策略名` | 节点订阅转代理链分流规则（加在分流资源） |
| `hide=0` | 筛除规则保留为禁用行（正则筛除仍直接删除） |

## 通知参数

| 参数 | 说明 |
|---|---|
| `cnt=1` | 节点显示完整列表 / 规则预览 |
| `ntf=0/1` | 仅关键提醒 / 显示解析汇总 |
| `info=1` | 流量摘要并入通知 |
