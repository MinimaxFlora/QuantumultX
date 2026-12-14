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

## 未实现 / 与参考的差距（如实记录）

- Surge/Loon/Shadowrocket 节点行与完整配置远程资源提取、SIP008/SSD、Clash proxy-providers、内置完整 YAML（锚点/flow）
- mieru、WireGuard/TUIC/Snell 识别提示、HY2 Gecko/端口跳跃细节
- Surge 模块/Loon 插件/Map Local/jsonjq 重写转换、v2rayN 路由 JSON、domain-set、relay 代理链
- ptn/npt 字形、占位符（$type/$index/$emoji/$tag）、sfilter/srename 自定义脚本、sort 关键词分组
- UA 重拉（`$done({retry})`）、订阅链接引导添加、通知 open-url 跳转、build 版本门控细节
- hide 禁用行保留、profile 选择、cnt/dbg/ntf 通知分级细节

以上差距为后续迭代项，不宣称已 1:1 全部对等；核心订阅解析路径已与参考做输出对照测试。
