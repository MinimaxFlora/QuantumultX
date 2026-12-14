---
title:
  en: Feature Parity
  zh-CN: 功能对照
description:
  en: Verbatim comparison results against the reference, implemented scope, and remaining differences recorded honestly.
  zh-CN: 与参考的逐字对照结果、已实现范围与剩余差异，如实记录。
categories:
  - guide
top: 30
---

::: en
Reference: KOP-XIAO/QuantumultX `Scripts/resource-parser.js` (Shawn, 7,869 lines / 378,368 bytes, 2026-12-10 version, no open-source licence statement).
This project is an independent implementation (3,095 lines) with attribution retained and no reference code copied; behaviour is aligned verbatim, including the reference's own quirks.
:::

::: zh-CN
参考：KOP-XIAO/QuantumultX `Scripts/resource-parser.js`（Shawn，7869 行 / 378,368 字节，2026-12-10 版，无开源许可证声明）。
本项目为独立实现（3095 行），保留归属致谢，不复制参考代码文本；行为逐字对齐（含参考自身怪癖）。
:::

## Verbatim comparison results (2026-12-15) {lang="en"}
## 逐字对照结果（2026-12-15） {lang="zh-CN"}

::: en
Local VM dual-run (reference and local implementation each run once, verbatim diff of `content` / `info` / notification title, subtitle, body and open-url / `error` / retry):
**810 cases, 100% verbatim agreement.** An expanded audit corpus of 990 cases (malformed input, parameter combinations, panels, build matrix, notifications) plus a clean corpus of 109 cases was also dual-run, and all deterministic differences have been eliminated (only two non-deterministic classes remain: `sort=x` random order and QR-subscription timestamps):

| Corpus | Cases | Coverage |
|---|---|---|
| Basics and parameters | 268 | Protocol URIs, ~70 parameters, URI variants, native QX, SIP008/SSD, Clash, Surge/Loon lines, routing, rewrites, modules, wrong-field, single-entry/profile, build matrix, info |
| Long tail and quirks | 451 | ~110 emoji-keyword cases, parameter combinations and invalid values, protocol-validation variants, Clash/Surge/Loon variants, SIP/SSD, routing/rewrite variants, build matrix, profile/Loon remote |
| YAML / validation / notification combinations | 52 | YAML anchor chains, block scalars, quote escapes, flow nesting, booleans and null, comments; hostname/UUID/password/ALPN/Reality/HY2 pin/mieru/Gecko validation; script arguments; provider/RULE-SET/Loon-remote guidance; `cnt` preview overflow |
| Panel round-trip | 39 | 3 resource types × 13 hash sets: `hashSchema` / `hashToUI` / `uiToHash` output verbatim-identical |

Reference quirks reproduced (behavioural parity, not defects): SIP008 and Surge named lines emit an extra space in `type= host`;
Loon plugin hostnames emit `hostname = x` (normalised to `hostname=x` with `%APPEND%`/`%INSERT%`);
table-order substring matching in the emoji table misclassifies `HONGKONG` as 🇳🇬 (NG) and `VMESS` as 🇪🇸 (ES);
the `emoji=2` Taiwan flag carries a leading space; AnyTLS without a query emits `anytls=host:443#TAG, …, tag=TAG`;
in passwords containing a comma, the part after the comma merges into the tag; an unknown build follows NaN semantics for gates
(all `>=` gates off, `<`-type server gates pass, HY2/mieru/Gecko/Clash Reality blocked).
:::

::: zh-CN
本地 VM 双跑（参考与本地各跑一遍，逐字 diff `content` / `info` / 通知标题·副标题·正文·open-url / `error` / retry），
共 **810 例，逐字一致率 100%**；扩充审计语料 990 例（异常输入/参数组合/面板/build 矩阵/通知）+ 干净语料 109 例双跑，确定性差异已全部消除（剩余仅 sort=x 随机顺序与扫码订阅时间戳两类非确定性）：

| 语料 | 例数 | 覆盖 |
|---|---|---|
| 基础与参数 | 268 | 协议 URI、约 70 个参数、URI 变体、QX 原生、SIP008/SSD、Clash、Surge/Loon 行、分流、重写、模块、wrong-field、单条/profile、build 矩阵、info |
| 长尾与怪癖 | 451 | emoji 关键词约 110 例、参数组合/非法值、协议校验变体、Clash/Surge/Loon 变体、SIP/SSD、分流/重写变体、build 矩阵、profile/Loon 远程 |
| YAML/校验/通知组合 | 52 | YAML 锚点链/block scalar/引号转义/flow 嵌套/布尔与 null/注释、主机名/UUID/密码/ALPN/Reality/HY2 pin/mieru/Gecko 校验、脚本 argument、provider/RULE-SET/Loon 远程引导、cnt 预览溢出 |
| 面板往返 | 39 | 三类资源 × 13 组 hash：`hashSchema` / `hashToUI` / `uiToHash` 输出逐字一致 |

已复制的参考怪癖（行为一致，非缺陷）：SIP008 与 Surge 命名行输出 `类型= 主机` 多一空格；
Loon 插件 hostname 输出 `hostname = x`（`%APPEND%`/`%INSERT%` 时规范化为 `hostname=x`）；
emoji 表序子串匹配使 `HONGKONG` 误判为 🇳🇬（NG）、`VMESS` 误判为 🇪🇸（ES）；
`emoji=2` 台湾旗带前导空格；AnyTLS 无 query 时 `anytls=host:443#TAG, …, tag=TAG`；
密码含逗号时逗号后部分并入 tag；未知 build 按 NaN 语义处理门控
（`>=` 门控全关、`<` 型节点门控放行、HY2/mieru/Gecko/Clash Reality 阻断）。
:::

## Implemented (verbatim-identical within corpus coverage) {lang="en"}
## 已实现（与参考逐字一致，语料覆盖范围内） {lang="zh-CN"}

::: en
- Entry points: `$resource.type/link/content/tag/info`, `$done({content,info})` / `$done({error})` / retry, `$notify`
- Parser Helper UI: `$parser.hashSchema/hashToUI/uiToHash`, three panels (25/16/14 fields),
  with labels, descriptions, placeholders, option text and round-trip output verbatim-identical
- Notifications: failures grouped by protocol and reason (`1️⃣ Protocol ×N | reason`, routine ①②③ numbering, 3 examples per group plus an unexpanded line),
  connection-adjustment / dedup / filter / rename-numbering counts, rule preview and failure grouping, provider/RULE-SET/Loon-remote/profile guidance notifications
- Server sources: plain URIs, whole-list Base64, native QX lines, Clash YAML (anchors/flow/block scalars/comments/strict boolean validation),
  v2rayN VMess JSON, SIP008/SSD, Surge/Loon/Shadowrocket lines (field order and defaults per source verbatim-identical)
- Protocols: SS/SSR/VMess/VLESS (including Reality)/Trojan/AnyTLS/HTTP(S)/SOCKS/Hysteria2 (salamander/gecko/pinSHA256)/mieru
- Parameter decoding semantics, server processing order, sort grouping, ptn/npt glyph quirks, cap/suffix/placeholders, wrong-field typing,
  single-entry detection, profile selector digits (`111` three digits / single character `1`/`8`/`9` / `0` for all)
- Routing/rewrites: type allowlist and failure reasons, DOMAIN-REGEX conversion, hide=0, hostname merging,
  Surge modules/Loon plugins/Map Local/jsonjq, script-option warnings (argument/timeout/binary-body-mode),
  v2rayN routing, domain-set, relay
- Build gates: 646/665/670/712/770/771/821/844/845/887/891/914/921/938/950/951/965/968/969, plus unknown-build semantics
- Emoji region table: 150 entries / 608 keywords, table-order priority, substring, case-sensitive
- Traffic info: `$resource.info` ignored, string-info summary, `flow=` pass-through and summary, SIP008 info;
  server output always Base64 (`b64=0` ineffective, matching the reference)
:::

::: zh-CN
- 入口：`$resource.type/link/content/tag/info`，`$done({content,info})` / `$done({error})` / retry，`$notify`
- Parser Helper UI：`$parser.hashSchema/hashToUI/uiToHash` 三套面板（字段 25/16/14），
  标签/描述/占位符/选项文案与往返输出逐字一致
- 通知：失败按协议+原因分组（`1️⃣ Protocol ×N | reason`、例行 ①②③ 编号、每组 3 例+未展开行）、
  连接调整/去重/筛除/重名编号计数、规则预览与失败分组、provider/RULE-SET/Loon 远程/profile 引导通知
- 节点来源：明文 URI、整体 Base64、QX 原生行、Clash YAML（锚点/flow/block scalar/注释/布尔严格校验）、
  v2rayN VMess JSON、SIP008/SSD、Surge/Loon/Shadowrocket 行（各来源字段顺序与默认值逐字一致）
- 协议：SS/SSR/VMess/VLESS（含 Reality）/Trojan/AnyTLS/HTTP(S)/SOCKS/Hysteria2（salamander/gecko/pinSHA256）/mieru
- 参数解码语义、节点处理顺序、sort 分组、ptn/npt 字形怪癖、cap/suffix/占位符、wrong-field 判型、
  单条识别、profile 选择位（`111` 三位 / 单字符 `1`/`8`/`9` / `0` 全选）
- 分流/重写：类型白名单与失败原因、DOMAIN-REGEX 转换、hide=0、hostname 合并、
  Surge 模块/Loon 插件/Map Local/jsonjq、脚本选项警告（argument/timeout/binary-body-mode）、
  v2rayN 路由、domain-set、relay
- build 门控：646/665/670/712/770/771/821/844/845/887/891/914/921/938/950/951/965/968/969 及未知 build 语义
- emoji 地区表 150 条 / 608 关键词，表序优先、子串、大小写敏感
- 流量 info：`$resource.info` 忽略、字符串 info 摘要、`flow=` 回传与摘要、SIP008 info；
  节点输出恒 Base64（`b64=0` 与参考一致不生效）
:::

## Remaining differences / unverified (recorded honestly) {lang="en"}
## 剩余差异 / 未验证（如实记录） {lang="zh-CN"}

::: en
- Differences within the 810-case corpus are zero; the long tail outside the corpus (deeper YAML nesting, rare script-option combinations, extreme validation input)
  has not been enumerated item by item, so 1:1 over the full input space cannot be claimed
- Real Quantumult X device behaviour is unverified (panel rendering/backfill, notification taps and UA re-fetch are local VM comparisons)
- Line count 2,765 vs the reference's 7,869: the local implementation is denser (long lines, data tables), so the line gap does not imply a feature gap;
  panel text and emoji keywords are behavioural data tables in an original structure

Local tests: 31 (`npm test`: 30 passing, 1 reference comparison skipped when `REFERENCE_PARSER` is unset).
:::

::: zh-CN
- 810 例语料内差异清零；语料外长尾（更深的 YAML 嵌套、罕见脚本选项组合、极端校验输入）
  未逐项穷举，不能宣称全输入空间 1:1
- 真实 Quantumult X 设备行为未经验证（面板渲染/回填、通知点按、UA 重拉均为本地 VM 对照）
- 行数 2765 vs 参考 7869：本地实现密度更高（长行、数据表），行数差不代表功能差；
  面板文案与 emoji 关键词为行为数据表，结构为自有实现

本地测试 31 项（`npm test`：30 通过、1 项参考对照在未设置 `REFERENCE_PARSER` 时跳过）。
:::
