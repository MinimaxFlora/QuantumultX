# 功能对照清单

参考：KOP-XIAO/QuantumultX `Scripts/resource-parser.js`（Shawn，7869 行 / 378,368 字节，2026-12-10 版，无开源许可证声明）。
本项目为独立实现（2333 行），保留归属致谢，不复制参考代码。**不是 1:1 复刻**，剩余差距见下。

## 行数构成（2026-12-15 审计）

参考 7869 行构成：文件头文档 125、Parser Helper 面板 UI 458、参数/门控/TLS 辅助 297、
profile/远程资源 319、Parser/Type_Check/通知/主流程 794、finalize/命名/字形 326、
重写转换 1222、节点 URI/QX/SIP/VMess 656、HY2/mieru/AnyTLS/VLESS/Trojan/SS/SSD 1123、
规则通知/QX 重写/sort/rename/emoji 636、Surge/Loon/Clash 节点 1160、
Base64 库 163、YAML 库 542、工具/AND-OR-NOT 48。
其中文件头+面板+Base64+YAML+工具共 1336 行，其余约 6533 行为应用逻辑/校验/通知/转换广度；
本地实现密度更高（平均行更长）但覆盖面更窄，差距主要在逻辑广度而非排版。

行为对照（本地 VM 沙箱，360 例，字段集合规范化比较）：356 例与参考一致；
剩余 4 例为参考自身怪癖（SIP008/Surge VMess 输出 `类型= 主机` 多一空格、
Loon 插件 hostname 输出 `hostname = x` 空格格式、emoji 子串匹配把 HONGKONG 误判为尼日利亚），
本地未复制这些怪癖。

## 已实现

- 入口：`$resource.type/link/content/tag/info`，`$done({content,info})` / `$done({error})` / retry，`$notify`
- Parser Helper UI：`$parser.hashSchema/hashToUI/uiToHash`（节点/分流/重写三套面板，
  字段数 25/16/14 与参考一致；标签/描述/占位符文案与 uiToHash 输出顺序不逐字一致）
- 节点订阅：明文 URI 列表、整体 Base64（含多行折行/URL-safe/无填充）、QX 原生节点行
  （无 `tag=` 不导入、空 tag 生成名、IPv6 方括号保留）、Clash `proxies:` YAML、
  v2rayN VMess JSON（单对象/数组，含 Base64 内）、SIP008/SSD
- 协议：SS（仅 Base64 userinfo、plugin 斜杠处理）、SSR、VMess（ws/http/tcp+tls，
  WS Host 与 SNI 不一致拒转）、VLESS（ws/http/tcp、Reality）、Trojan、AnyTLS、HTTP(S)、
  SOCKS、Hysteria2（salamander/gecko 密码长度校验）、mieru（`mierus://` profile/port 形式）
- 参数解码语义与参考一致：`in/out` 先按字面 `+` 切分再逐项解码（`%2B` 为字面加号）、
  `rename/replace/pset` 必须字面 `@` 分隔（`%40` 不切分、replace/pset 编码分隔符报参数错误）、
  `sort` 的 `>`/`<` 必须字面、正则参数整值解码且 `，` 转 `,`、重复键取首值；
  本地/iCloud 路径 hash 参数仅 build 951+，旧版取内容首行 `#key=`；`sfilter/srename` 仅链接参数
- 节点处理顺序与参考一致：host/obfs/tsession/csha/psha/alpn/tls13 → in/out → regex/regout →
  sfilter → rrname → delreg → srename → replace → rename → emoji → suffix → 占位符整行 →
  sort → `$index` → cap/ptn/npt → 去重（`del=1` 删重，否则上标后缀 `¹ ²`）→ checkurl → uot
- sort：码点序比较；分组 `>` 组序在前、未命中靠后升序，`<` 未命中靠前降序、组序反转；
  `sortx` 仅影响分组内排序，单独使用无效果
- ptn/npt 字形含参考怪癖（ptn 先小写、样式 4 的 i/t、样式 7/8 的 q/z/c/v、npt 样式 3 的 7/8 互换）；
  `cap=0` 为标题式大小写；suffix 样式 0 标签、前缀带前导空格、socks5 跳过后缀；
  占位符 `$type/$types/$typeu/$index/$emoji/$tag` 含样式变体，`$emoji` 默认模式 2
- wrong-field 判型：规则加到节点、分流/重写互加、节点加到分流/重写、模块加到节点等
  返回空内容并引导到正确分类重新添加（open-url，build 670+）；模块 `[Rule]`+重写段加到分流时提取规则
- 单条识别：单个带凭据/端口的 http(s) 节点原样透传；单个订阅链接引导添加为节点资源；
  Shadowrocket `sub://` 链接引导；未知 scheme（如 `socks5://`）走 UA 重拉而非报错
- 分流：DOMAIN/HOST/IP-CIDR/IP-CIDR6 等类型改写、FINAL 保留大小写且仅两字段、
  MATCH/AND/NOT 拒转报错、OR 展开、URL-REGEX 拒绝在分流资源报错、
  `{# note #}` 注释行（build 950+ 保留）、policy、pset、replace、fcr、via、去重
- 重写：in/out/inhn/outhn/regex/regout/replace、cdn、hostname 合并去重、
  Surge 模块/Loon 插件/Map Local/jsonjq 转换、v2rayN 路由 JSON、domain-set、relay、hide=0
- build 门控：646 csha/psha、665 uot、670 open-url、712 alpn、770 obfs vhttp/shttp、
  771 tsession、821 VLESS、844 重写/分流混排、845 jsonjq、887 Clash Reality、
  891 URI Reality 字段（低版本降级为普通 TLS）、914 AnyTLS、921 UA 重拉、
  938 cert 域名、950 规则注释、951 本地路径参数、965 Hysteria2、968 mieru、969 HY2 Gecko；
  未知 build 一律不满足门控
- 流量信息：`$resource.info` 与 `flow=` 参数回传 `info`；节点输出恒为 Base64（`b64=0` 与参考一致不生效）
- emoji 地区表 160+ 条（参考约 150 条，关键词与顺序不完全相同）

## 剩余差距（如实记录）

- 通知文案未逐字对齐：标题/副标题大体一致，但失败分组、原因措辞、省略条数、
  provider/Loon 远程引导、调整/过滤/去重/改名计数为近似实现
- 字段顺序与个别默认值仍与参考不同（字段集合多数一致，顺序不保证）
- Clash YAML 为子集解析器：block scalar 仅基础支持，复杂锚点别名链、
  部分嵌套选项、proxy-providers 远程内容不拉取（与参考一致仅提示）
- Surge/Loon/Shadowrocket 长尾选项、脚本 argument、profile 远程资源处理为部分覆盖
- 重写转换长尾（Map Local/jsonjq 边界、header/body 变体、插件变量、脚本选项）未逐项全覆盖
- 节点校验严格度与参考有出入：主机名/端口/UUID/密码安全字符、TLS pin 冲突、
  源内 ALPN 列表、Reality/Gecko/mieru/HY2 细节校验
- 单条识别策略部分覆盖（个别单 URI/profile/订阅形态）；emoji 关键词顺序与匹配优先级不同
- 面板标签/描述/占位符文案与 `uiToHash` 输出顺序不同（字段结构一致）
- SIP008 流量 info、flow 汇总细节与参考有细微差异
- 真实 Quantumult X 设备行为未经验证，仅本地 VM 对照

本地测试 30 项（`npm test`：29 通过、1 项参考对照在未设置 `REFERENCE_PARSER` 时跳过；
设置后 30/30 通过）。
