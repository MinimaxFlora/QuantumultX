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

## 通知参数

| 参数 | 说明 |
|---|---|
| `cnt=1` | 节点显示完整列表 / 规则预览 |
