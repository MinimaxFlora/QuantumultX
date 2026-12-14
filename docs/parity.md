# 功能对照清单

参考：KOP-XIAO/QuantumultX `Scripts/resource-parser.js`（Shawn，约 7869 行，无开源许可证声明）。
本项目为独立实现，保留归属致谢，不复制参考代码。

## 已实现

- 入口：`$resource.type/link/content/tag/info`，`$done({content,info})` / `$done({error})`，`$notify`
- Parser Helper UI：`$parser.hashSchema/hashToUI/uiToHash`（节点/分流/重写三套面板）
- 节点订阅：明文 URI 列表、整体 Base64、QX 原生节点行、Clash `proxies:` YAML
- 协议：SS、SSR、VMess（ws/http/tcp+tls）、VLESS（ws/http/tcp、Reality 字段）、Trojan、AnyTLS、HTTP(S)、SOCKS5、Hysteria2
- 节点参数：emoji、udp、tfo、uot、cert、csha、psha、alpn、tsession、in、out、regex、regout、rename、rrname、replace、delreg、aead、checkurl、sort（1/-1/x/0）、info、flow
- 分流：DOMAIN/HOST/IP-CIDR 等类型改写、policy、pset、replace、fcr、via、in/out/regex/regout、去重
- 重写：in/out/inhn/outhn/regex/regout/replace、cdn、hostname 合并去重
- 流量信息：`$resource.info` 与 `flow=` 参数回传 `info`
- 输出：节点 Base64、分流/重写明文、hostname 置末行

- Surge/Loon/Shadowrocket 节点行与完整配置 `[Proxy]` 提取、SIP008（含流量回传）/SSD
- Clash 完整 YAML 子集（锚点/合并键/flow/嵌套 ws-opts）、proxy-providers 提示、mieru（URI/Clash/Loon/QX 行）
- TUIC/WireGuard/Snell 等不支持协议跳过提示、HY2 端口跳跃/带宽
- Surge 模块/Loon 插件（含现代语法）/Map Local（内联+旧式）/jsonjq（build 845 门控）转换
- v2rayN 路由 JSON、domain-set（`type=domain-set` 精确域名）、relay 代理链、hide=0 禁用行保留
- profile 完整配置远程资源引导添加（open-url）、订阅链接扫码引导、Loon 导入链接引导
- ptn/npt 字形、占位符 `$type/$index/$emoji/$tag`、sfilter/srename 自定义脚本、sort 关键词分组
- UA 重拉（`UA=1`/`user-agent=`/自动重试/`UA=0` 关闭）、ntf/cnt/info 通知分级、build 门控（646/665/670/712/771/844/845/921/938 等）
- b64/cap/dbg/del/sortx/suffix/tls13 参数；emoji 地区表 130+；面板 {version,sections} 结构与三面板全字段

## 剩余差距（如实记录）

- 通知文案与参考不逐字一致（标题/分组/条数上限为近似复刻）；字段顺序与默认值个别不同（如 udp-relay/fast-open 显式输出）
- sort 关键词分组的未匹配项位置与参考个别样例不一致（按文档语义实现：`>` 靠前、`<` 靠后）
- Clash YAML 为子集解析器：多行字符串、复杂锚点别名链、proxy-providers 远程内容拉取不支持（与参考一致仅提示未导入）
- Surge/Loon 极长尾选项（脚本 argument 等）按参考策略警告或拒转，未逐项全覆盖

核心与长尾路径均有本地测试（21 项）与参考输出对照测试覆盖。
