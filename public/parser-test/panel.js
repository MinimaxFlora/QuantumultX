/**
 * Quantumult X 资源解析器（MinimaxFlora 版） ⟦test-panel⟧
 * 功能对标 KOP-XIAO/QuantumultX 的 resource-parser.js，独立实现。
 * 参考与致谢：Shawn (KOP-XIAO) 及原项目致谢名单。
 * 用法：在 Quantumult X 配置 [general] 加入
 * resource_parser_url = https://qx.tatalvpai.vip/resource-parser.js
 * 参数写在订阅链接 # 后，& 连接，如 #emoji=1&tfo=1&in=香港+台湾
 */
// ==== Parser Helper UI by Quantumult-X (918+) ====
var $parser = $parser || {};
/* Parser Helper 协议要求三个函数自包含：Quantumult X 会单独抽取函数执行，
   不能依赖外部作用域的变量或函数（否则真机报 Result type error）。
   因此面板定义全部内嵌在 hashSchema 内，另两个函数只经 $parser.hashSchema 取数。 */
$parser.hashSchema = function () {
function parserResourceType() {
    var t = (typeof $resource !== "undefined" && $resource && $resource.type) || "";
    if (t === "server" || t === "uri" || !t) return "server";
    if (t === "filter") return "filter";
    return "rewrite";
}
  var PANEL_TEXT = {
    "server": {
      "in": {
        "label": "保留节点",
        "description": "用 in 按节点名匹配，命中任一标签即可保留。同一标签内用 . 连接时须同时命中，字面点写作 \\.",
        "placeholder": "香港.IPLC"
      },
      "out": {
        "label": "排除节点",
        "description": "用 out 按节点名排除，关键词写法同 in。",
        "placeholder": "BGP.试用"
      },
      "regex": {
        "label": "正则保留",
        "description": "用 regex 匹配整条配置，保留命中的节点。",
        "placeholder": "香港|IPLC"
      },
      "regout": {
        "label": "正则排除",
        "description": "用 regout 匹配整条配置，排除命中的节点。",
        "placeholder": "试用|到期"
      },
      "rename": {
        "label": "节点改名",
        "description": "用 rename 改名，填 旧名@新名、前缀@ 或 @后缀。多项用 + 连接，末尾加 ☠️ 可删除片段。",
        "placeholder": "香港@HK+@[1X]"
      },
      "rrname": {
        "label": "前置改名",
        "description": "用 rrname 先于正则替换和节点改名执行，写法同 rename。",
        "placeholder": "香港@HK"
      },
      "emoji": {
        "label": "地区旗帜",
        "description": "用 emoji 添加、移除或沿用节点名中的旗帜。",
        "options": [
          {
            "label": "沿用旗帜",
            "value": ""
          },
          {
            "label": "🇭🇰 添加旗帜",
            "value": "1"
          },
          {
            "label": "添加旗帜（国行）",
            "value": "2"
          },
          {
            "label": "移除旗帜",
            "value": "-1"
          }
        ]
      },
      "ptn": {
        "label": "字母样式",
        "description": "用 ptn 调整节点名中的英文字母。",
        "options": [
          {
            "label": "原样",
            "value": ""
          },
          {
            "label": "🅰🅱 实心方块",
            "value": "1"
          },
          {
            "label": "🄰🄱 描边方块",
            "value": "2"
          },
          {
            "label": "𝐀𝐁 加粗",
            "value": "3"
          },
          {
            "label": "𝗮𝗯 加粗小写",
            "value": "4"
          },
          {
            "label": "𝔸𝔹 双线",
            "value": "5"
          },
          {
            "label": "𝕒𝕓 双线小写",
            "value": "6"
          },
          {
            "label": "ᵃᵇ 小写上标",
            "value": "7"
          },
          {
            "label": "ᴬᴮ 大写上标",
            "value": "8"
          }
        ]
      },
      "npt": {
        "label": "数字样式",
        "description": "用 npt 调整节点名中的数字。",
        "options": [
          {
            "label": "原样",
            "value": ""
          },
          {
            "label": "①②③ 圈号",
            "value": "1"
          },
          {
            "label": "❶❷❸ 实心圈号",
            "value": "2"
          },
          {
            "label": "⓵⓶⓷ 双圈",
            "value": "3"
          },
          {
            "label": "𝟙𝟚𝟛 双线",
            "value": "4"
          },
          {
            "label": "¹²³ 上标",
            "value": "5"
          },
          {
            "label": "₁₂₃ 下标",
            "value": "6"
          },
          {
            "label": "𝟏𝟐𝟑 粗体",
            "value": "7"
          },
          {
            "label": "𝟷𝟸𝟹 等宽",
            "value": "8"
          }
        ]
      },
      "sort": {
        "label": "节点排序",
        "description": "用 sort 在改名与旗帜处理后排序。1 正序，-1 逆序，x 随机，0 沿用原序。用 > 或 < 连接关键词或正则，按整条配置分组。",
        "placeholder": "🇭🇰>🇯🇵>🇺🇸"
      },
      "udp": {
        "label": "UDP 中继",
        "description": "用 udp 为支持的协议设置 UDP 中继，留空沿用来源。",
        "options": [
          {
            "label": "沿用来源",
            "value": ""
          },
          {
            "label": "强制开启",
            "value": "1"
          },
          {
            "label": "强制关闭",
            "value": "-1"
          }
        ]
      },
      "tfo": {
        "label": "TCP Fast Open",
        "description": "用 tfo 为支持的协议设置 TCP Fast Open，留空沿用来源。",
        "options": [
          {
            "label": "沿用来源",
            "value": ""
          },
          {
            "label": "强制开启",
            "value": "1"
          },
          {
            "label": "强制关闭",
            "value": "-1"
          }
        ]
      },
      "uot": {
        "label": "UDP over TCP",
        "description": "用 uot 为 SS/SSR 节点启用 UDP over TCP（build 665+）。",
        "onValue": "1",
        "offValue": ""
      },
      "aead": {
        "label": "VMess AEAD",
        "description": "用 aead 调整 VMess AEAD，留空沿用来源。",
        "options": [
          {
            "label": "沿用来源",
            "value": ""
          },
          {
            "label": "强制开启",
            "value": "1"
          },
          {
            "label": "强制关闭",
            "value": "-1"
          }
        ]
      },
      "cert": {
        "label": "证书校验",
        "description": "cert 填 1 开启，-1 关闭。build 938+ 可填独立于握手 SNI 的校验域名。",
        "placeholder": "1 / -1 / cert.example.com"
      },
      "host": {
        "label": "主机名",
        "description": "用 host 替换 TLS 或混淆主机名。协议支持时，末尾加 ☠️ 可补写缺失字段。",
        "placeholder": "cdn.example.com"
      },
      "alpn": {
        "label": "TLS ALPN",
        "description": "alpn 用于标准 TLS（含 WSS），可填 h2、http/1.1 或有效十六进制。",
        "placeholder": "h2"
      },
      "checkurl": {
        "label": "测速地址",
        "description": "checkurl 填完整测速 URL，可含查询参数。",
        "placeholder": "https://example.com/ping",
        "keyboard": "url"
      },
      "ntf": {
        "label": "解析通知",
        "description": "用 ntf 设置解析通知。正常导入及筛选无匹配项时默认静默。",
        "options": [
          {
            "label": "异常提醒（默认）",
            "value": ""
          },
          {
            "label": "仅关键提醒",
            "value": "0"
          },
          {
            "label": "显示汇总",
            "value": "1"
          }
        ]
      },
      "cnt": {
        "label": "节点明细",
        "description": "用 cnt 列出保留节点的完整配置，优先于解析通知设置。",
        "onValue": "1",
        "offValue": ""
      },
      "info": {
        "label": "订阅流量",
        "description": "用 info 显示有效流量数据，可并入解析通知。",
        "onValue": "1",
        "offValue": ""
      },
      "flow": {
        "label": "手填流量",
        "description": "flow 可只填到期日，或填写 到期日:总量:已用量。用 info 查看摘要，流量单位为 GB。",
        "placeholder": "2027-06-30:1000:54"
      },
      "UA": {
        "label": "UA 替换",
        "description": "默认先用 Quantumult X。节点订阅无法导入且符合条件时自动换 UA 重取一次。build 921+ 的远程 HTTP(S) 资源可用所选 UA 重取一次。Shadowrocket 对应 UA=1，自定义使用 user-agent。",
        "options": [
          {
            "label": "自动重试（默认）",
            "value": ""
          },
          {
            "label": "Shadowrocket",
            "value": "UA=1"
          },
          {
            "label": "Surge iOS",
            "value": "user-agent=Surge%20iOS%2F3618"
          },
          {
            "label": "Stash",
            "value": "user-agent=Stash"
          },
          {
            "label": "Loon iOS",
            "value": "user-agent=Loon%2F991%20CFNetwork%2F3896.100.1.1.1%20Darwin%2F27.0.0"
          },
          {
            "label": "Mihomo（Clash.Meta）",
            "value": "user-agent=clash.meta"
          },
          {
            "label": "Clash Verge Rev",
            "value": "user-agent=clash-verge%2Fv2.5.10"
          }
        ]
      },
      "type": {
        "label": "来源格式",
        "description": "用 type 手动指定来源格式，默认自动识别。",
        "options": [
          {
            "label": "自动识别",
            "value": ""
          },
          {
            "label": "节点订阅",
            "value": "nodes"
          },
          {
            "label": "节点列表",
            "value": "list"
          },
          {
            "label": "Clash",
            "value": "clash"
          }
        ]
      },
      "replace": {
        "label": "正则替换",
        "description": "用 replace 对整条节点配置做正则替换。填写 正则@替换文本。多项用 + 连接。正则中的 @ 写作 %40，替换文本中的 + 写作 %2B。",
        "placeholder": "Example@Sample"
      }
    },
    "filter": {
      "in": {
        "label": "保留规则",
        "description": "用 in 保留正文命中任一关键词的规则。",
        "placeholder": "weibo"
      },
      "out": {
        "label": "排除规则",
        "description": "用 out 排除正文命中任一关键词的规则。",
        "placeholder": "ad.example.com"
      },
      "hide": {
        "label": "筛除处理",
        "description": "同时使用 in 和 out 时，hide=0 仅将 out 命中的规则保留为禁用。正则筛除直接移除。",
        "options": [
          {
            "label": "移除（默认）",
            "value": "1"
          },
          {
            "label": "保留为禁用",
            "value": "0"
          }
        ]
      },
      "regex": {
        "label": "正则保留",
        "description": "用 regex 匹配规则正文，保留命中的条目。",
        "placeholder": "weibo|bilibili"
      },
      "regout": {
        "label": "正则排除",
        "description": "用 regout 匹配规则正文，排除命中的条目。",
        "placeholder": "ad|tracking"
      },
      "policy": {
        "label": "统一策略",
        "description": "用 policy 统一策略。留空沿用原策略，来源无策略时用 Shawn。",
        "placeholder": "Proxy"
      },
      "pset": {
        "label": "策略映射",
        "description": "pset 在 policy 之后生效。填 正则@策略，多项用 + 连接。正则中的 @ 写作 %40，策略名中的 + 写作 %2B。",
        "placeholder": "weibo@Proxy"
      },
      "fcr": {
        "label": "接口模式",
        "description": "用 fcr 设置分流规则的网络接口模式。",
        "options": [
          {
            "label": "沿用来源",
            "value": ""
          },
          {
            "label": "强制蜂窝数据",
            "value": "1"
          },
          {
            "label": "混合接口",
            "value": "2"
          },
          {
            "label": "负载均衡",
            "value": "3"
          }
        ]
      },
      "via": {
        "label": "指定接口",
        "description": "用 via 指定分流规则的接口名，填 0 使用 %TUN%。",
        "placeholder": "0"
      },
      "relay": {
        "label": "代理链",
        "description": "用 relay 将节点订阅转成分流规则。填中转策略或节点名。以分流资源添加订阅，并关闭该引用的「策略偏好」。",
        "placeholder": "中转策略组或节点名"
      },
      "ntf": {
        "label": "解析通知",
        "description": "用 ntf 设置解析通知。正常导入及筛选无匹配项时默认静默。",
        "options": [
          {
            "label": "异常提醒（默认）",
            "value": ""
          },
          {
            "label": "仅关键提醒",
            "value": "0"
          },
          {
            "label": "显示汇总",
            "value": "1"
          }
        ]
      },
      "cnt": {
        "label": "规则预览",
        "description": "用 cnt 查看最多 10 条输出规则的位置和类型，优先于解析通知设置。",
        "onValue": "1",
        "offValue": ""
      },
      "type": {
        "label": "来源格式",
        "description": "用 type 手动指定来源格式，默认自动识别。",
        "options": [
          {
            "label": "自动识别",
            "value": ""
          },
          {
            "label": "分流规则",
            "value": "rule"
          },
          {
            "label": "域名集合",
            "value": "domain-set"
          }
        ]
      },
      "dst": {
        "label": "转换目标",
        "description": "用 dst 指定转换目标，默认将 Surge 模块转为重写，规则集转为分流。",
        "options": [
          {
            "label": "自动转换",
            "value": ""
          },
          {
            "label": "重写",
            "value": "rewrite"
          },
          {
            "label": "分流",
            "value": "filter"
          }
        ]
      },
      "replace": {
        "label": "正则替换",
        "description": "用 replace 对规则正文做正则替换，保留行首说明。填写 正则@替换文本。多项用 + 连接。正则中的 @ 写作 %40，替换文本中的 + 写作 %2B。",
        "placeholder": "example@sample"
      },
      "UA": {
        "label": "UA 替换",
        "description": "build 921+ 的远程 HTTP(S) 资源可用所选 UA 重取一次。Shadowrocket 对应 UA=1，自定义使用 user-agent。",
        "options": [
          {
            "label": "Quantumult X 默认",
            "value": ""
          },
          {
            "label": "Shadowrocket",
            "value": "UA=1"
          },
          {
            "label": "Surge iOS",
            "value": "user-agent=Surge%20iOS%2F3618"
          },
          {
            "label": "Stash",
            "value": "user-agent=Stash"
          },
          {
            "label": "Loon iOS",
            "value": "user-agent=Loon%2F991%20CFNetwork%2F3896.100.1.1.1%20Darwin%2F27.0.0"
          },
          {
            "label": "Mihomo（Clash.Meta）",
            "value": "user-agent=clash.meta"
          },
          {
            "label": "Clash Verge Rev",
            "value": "user-agent=clash-verge%2Fv2.5.10"
          }
        ]
      }
    },
    "rewrite": {
      "in": {
        "label": "保留规则",
        "description": "用 in 保留正文命中任一关键词的规则。",
        "placeholder": "weibo"
      },
      "out": {
        "label": "排除规则",
        "description": "用 out 排除正文命中任一关键词的规则。",
        "placeholder": "ad.example.com"
      },
      "hide": {
        "label": "筛除处理",
        "description": "hide=0 将关键词筛除的规则保留为禁用。正则筛除直接移除。",
        "options": [
          {
            "label": "移除（默认）",
            "value": "1"
          },
          {
            "label": "保留为禁用",
            "value": "0"
          }
        ]
      },
      "regex": {
        "label": "正则保留",
        "description": "用 regex 匹配规则正文和主机名，保留命中的条目。",
        "placeholder": "weibo|bilibili"
      },
      "regout": {
        "label": "正则排除",
        "description": "用 regout 匹配规则正文和主机名，排除命中的条目。",
        "placeholder": "ad|tracking"
      },
      "inhn": {
        "label": "保留主机名",
        "description": "用 inhn 保留 hostname 列表中命中任一关键词的主机名。",
        "placeholder": "api.example.com"
      },
      "outhn": {
        "label": "排除主机名",
        "description": "用 outhn 排除 hostname 列表中命中任一关键词的主机名。",
        "placeholder": "ad.example.com"
      },
      "replace": {
        "label": "正则替换",
        "description": "用 replace 对规则正文和合并后的主机名做正则替换。填写 正则@替换文本。多项用 + 连接。正则中的 @ 写作 %40，替换文本中的 + 写作 %2B。",
        "placeholder": "example@sample"
      },
      "cdn": {
        "label": "链接转 CDN",
        "description": "用 cdn 将重写规则中的 GitHub Raw 链接改为 jsDelivr 链接。",
        "onValue": "1",
        "offValue": ""
      },
      "ntf": {
        "label": "解析通知",
        "description": "用 ntf 设置解析通知。正常导入及筛选无匹配项时默认静默。",
        "options": [
          {
            "label": "异常提醒（默认）",
            "value": ""
          },
          {
            "label": "仅关键提醒",
            "value": "0"
          },
          {
            "label": "显示汇总",
            "value": "1"
          }
        ]
      },
      "cnt": {
        "label": "规则预览",
        "description": "用 cnt 查看最多 10 条输出规则的位置和类型，优先于解析通知设置。",
        "onValue": "1",
        "offValue": ""
      },
      "type": {
        "label": "来源格式",
        "description": "用 type 手动指定来源格式，默认自动识别。",
        "options": [
          {
            "label": "自动识别",
            "value": ""
          },
          {
            "label": "Surge 模块",
            "value": "module"
          }
        ]
      },
      "dst": {
        "label": "转换目标",
        "description": "用 dst 指定转换目标，默认将 Surge 模块转为重写，规则集转为分流。",
        "options": [
          {
            "label": "自动转换",
            "value": ""
          },
          {
            "label": "重写",
            "value": "rewrite"
          },
          {
            "label": "分流",
            "value": "filter"
          }
        ]
      },
      "UA": {
        "label": "UA 替换",
        "description": "build 921+ 的远程 HTTP(S) 资源可用所选 UA 重取一次。Shadowrocket 对应 UA=1，自定义使用 user-agent。",
        "options": [
          {
            "label": "Quantumult X 默认",
            "value": ""
          },
          {
            "label": "Shadowrocket",
            "value": "UA=1"
          },
          {
            "label": "Surge iOS",
            "value": "user-agent=Surge%20iOS%2F3618"
          },
          {
            "label": "Stash",
            "value": "user-agent=Stash"
          },
          {
            "label": "Loon iOS",
            "value": "user-agent=Loon%2F991%20CFNetwork%2F3896.100.1.1.1%20Darwin%2F27.0.0"
          },
          {
            "label": "Mihomo（Clash.Meta）",
            "value": "user-agent=clash.meta"
          },
          {
            "label": "Clash Verge Rev",
            "value": "user-agent=clash-verge%2Fv2.5.10"
          }
        ]
      }
    }
  };
function parserSections() {
    var kind = parserResourceType();
    var chosen = parserSectionsInner(kind);
    var link = (typeof $resource !== "undefined" && $resource && $resource.link) || "";
    var build = (typeof $environment !== "undefined" && $environment) ? Number(String($environment.version || "").split("build")[1]) : NaN;
    if (!/^https?:\/\//i.test(link) || (!isNaN(build) && build < 921)) {
        chosen.forEach(function (g) { g.items = g.items.filter(function (it) { return it.key !== "UA"; }); });
    }
    chosen.forEach(function (g) { g.items.forEach(function (it) {
        var text = (PANEL_TEXT[kind] || PANEL_TEXT.server)[it.key];
        if (!text) return;
        Object.keys(it).forEach(function (k) { if (k !== "type" && k !== "key" && !(k in text)) delete it[k]; });
        Object.keys(text).forEach(function (k) { it[k] = text[k]; });
    }); });
    return chosen;
}
function parserSectionsInner(kind) {
    function item(type, key, label, description, extra) {
        var o = { type: type, key: key, label: label, description: description || "" };
        if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
        return o;
    }
    function sel(key, label, desc, options) { return item("select", key, label, desc, { options: options }); }
    function sw(key, label, desc) { return item("switch", key, label, desc, { onValue: "1", offValue: "" }); }
    function txt(key, label, desc, ph) { return item("text", key, label, desc, ph ? { placeholder: ph } : null); }
    function tags(key, label, desc) { return item("tags", key, label, desc); }
    function grp(title, items) { return { type: "group", title: title, items: items }; }
    var tri = [{ label: "沿用来源", value: "" }, { label: "强制开启", value: "1" }, { label: "强制关闭", value: "-1" }];
    var ntf = sel("ntf", "解析通知", "正常导入与筛选无匹配默认静默；仅关键提醒只报失败，显示汇总每次刷新都通知。", [{ label: "异常提醒（默认）", value: "" }, { label: "仅关键提醒", value: "0" }, { label: "显示汇总", value: "1" }]);
    var typeDesc = "手动指定来源格式，默认自动识别。";
    var uaOpts = [{ label: "自动重试（默认）", value: "" }, { label: "Shadowrocket", value: "UA=1" },
        { label: "Surge iOS", value: "user-agent=Surge%20iOS" }, { label: "Stash", value: "user-agent=Stash" },
        { label: "Loon iOS", value: "user-agent=Loon%20iOS" }, { label: "Mihomo", value: "user-agent=mihomo" },
        { label: "Clash Verge Rev", value: "user-agent=Clash%20Verge%20Rev" }];
    var ua = sel("UA", "User-Agent 重试", "识别失败时换 UA 重新拉取（build 921+）。", uaOpts);
    var replaceDesc = "正则@文本，多项用 + 连接；正则中 @ 写 %40，右侧 + 写 %2B。";
    if (kind === "filter") return [
        grp("🔎 规则筛选", [tags("in", "保留关键词", "同标签内 . 为与，字面点写 \\.；多标签为或。"), tags("out", "禁用关键词", "命中规则将被禁用或移除，见保留禁用规则。"), sel("hide", "保留禁用规则", "移除=直接删掉禁用规则；保留时同时用 in/out 仅禁用 out 命中项，正则筛除直接移除。", [{ label: "移除", value: "1" }, { label: "保留为禁用", value: "0" }]), txt("regex", "正则保留", "只保留匹配正则的规则。"), txt("regout", "正则删除", "删除匹配正则的规则。")]),
        grp("🧭 分流策略", [txt("policy", "指定策略", "留空沿用原策略，无策略时用 Shawn。"), txt("pset", "策略映射", replaceDesc + "在指定策略之后生效。")]),
        grp("🔗 网络路由", [sel("fcr", "蜂窝与接口", "强制蜂窝/混合/负载均衡。", [{ label: "沿用来源", value: "" }, { label: "强制蜂窝", value: "1" }, { label: "混合", value: "2" }, { label: "负载均衡", value: "3" }]), txt("via", "指定接口", "填 0 使用 %TUN%。"), txt("relay", "代理链", "须以分流资源添加并关闭策略偏好。")]),
        grp("🔔 通知设置", [ntf, sw("cnt", "规则预览", "最多列 10 条位置与类型，优先于通知设置。")]),
        grp("⚙️ 高级设置", [sel("type", "来源格式", typeDesc, [{ label: "自动识别", value: "" }, { label: "分流规则", value: "rule" }, { label: "Domain Set", value: "domain-set" }]), sel("dst", "目标类型", "自动判断输出为分流或重写。", [{ label: "自动", value: "" }, { label: "重写", value: "rewrite" }, { label: "分流", value: "filter" }]), txt("replace", "正则替换", replaceDesc), ua])
    ];
    if (kind === "rewrite") return [
        grp("🔎 规则筛选", [tags("in", "保留关键词", "同标签内 . 为与，字面点写 \\.。"), tags("out", "禁用关键词", "命中规则将被禁用或移除。"), sel("hide", "保留禁用规则", "移除=直接删掉禁用规则。", [{ label: "移除", value: "1" }, { label: "保留为禁用", value: "0" }]), txt("regex", "正则保留", "只保留匹配正则的规则。"), txt("regout", "正则删除", "删除匹配正则的规则。")]),
        grp("🌐 主机筛选", [tags("inhn", "保留主机名", "只保留这些 hostname。"), tags("outhn", "删除主机名", "删除这些 hostname。")]),
        grp("✏️ 规则编辑", [txt("replace", "正则替换", replaceDesc), sw("cdn", "链接转 CDN", "GitHub 脚本链接转 jsDelivr。")]),
        grp("🔔 通知设置", [ntf, sw("cnt", "规则预览", "最多列 10 条位置与类型，优先于通知设置。")]),
        grp("⚙️ 高级设置", [sel("type", "来源格式", typeDesc, [{ label: "自动识别", value: "" }, { label: "模块/插件", value: "module" }]), sel("dst", "目标类型", "自动判断输出类型。", [{ label: "自动", value: "" }, { label: "重写", value: "rewrite" }, { label: "分流", value: "filter" }]), ua])
    ];
    var glyph = [{ label: "原样", value: "" }];
    for (var gi = 1; gi <= 8; gi++) glyph.push({ label: "样式 " + gi, value: String(gi) });
    return [
        grp("🔎 节点筛选", [tags("in", "保留关键词", "同标签内 . 为与，字面点写 \\.；多标签为或。"), tags("out", "删除关键词", "删除命中关键词的节点。"), txt("regex", "正则保留", "只保留匹配正则的节点。"), txt("regout", "正则删除", "删除匹配正则的节点。")]),
        grp("🏷️ 命名排序", [txt("rename", "重命名", "旧名@新名、前缀@、@后缀，+ 连接，末尾 ☠️ 删片段。"), txt("rrname", "前置改名", "在其它命名处理前先改名，语法同重命名。"), sel("emoji", "地区旗帜", "按节点名地区添加或移除旗帜。", [{ label: "沿用旗帜", value: "" }, { label: "🇭🇰 添加旗帜", value: "1" }, { label: "添加旗帜（国行）", value: "2" }, { label: "移除旗帜", value: "-1" }]), sel("ptn", "字母样式", "节点名英文字母字形样式。", glyph), sel("npt", "数字样式", "节点名数字字形样式。", glyph), txt("sort", "排序", "1 正序、-1 逆序、x 随机、0 原序；>关键词< 分组排序。", "🇭🇰>🇹🇼>🇯🇵")]),
        grp("🔌 连接设置", [sel("udp", "UDP 中继", "强制开/关 UDP 中继。", tri), sel("tfo", "TCP Fast Open", "强制开/关 TCP 快速打开。", tri), sw("uot", "UDP over TCP", "SS/SSR 节点 UDP over TCP（build 665+）。"), sel("aead", "AEAD", "SS AEAD 加密开关。", tri), txt("cert", "证书验证", "1 开、-1 关，或填校验域名（build 938+ 独立于 SNI）。"), txt("host", "TLS Host", "补写 tls-host，末尾 ☠️ 强制补写。"), txt("alpn", "ALPN", "如 h2,http/1.1（含 WSS 时生效）。"), item("text", "checkurl", "测速 URL", "节点 server_check_url。", { placeholder: "http://www.gstatic.com/generate_204", keyboard: "url" })]),
        grp("🔔 通知与流量", [ntf, sw("cnt", "节点明细", "通知列出完整节点配置，优先于通知设置。"), sw("info", "订阅流量", "通知显示订阅流量与到期。"), txt("flow", "流量信息", "到期日或 到期日:总量:已用量，单位 GB，配合订阅流量查看。")]),
        grp("⚙️ 高级设置", [ua, sel("type", "来源格式", typeDesc, [{ label: "自动识别", value: "" }, { label: "节点订阅", value: "nodes" }, { label: "节点列表", value: "list" }, { label: "Clash", value: "clash" }]), txt("replace", "正则替换", replaceDesc)])
    ];
}
    return { version: 1, sections: parserSections() };
};
$parser.hashToUI = function (hash) {
    var sections = $parser.hashSchema().sections, known = {}, values = {}, unknown = [], seen = {};
    sections.forEach(function (g) { g.items.forEach(function (it) { known[it.key] = it; }); });
    String(hash || "").replace(/^#/, "").split("&").forEach(function (pair) {
        if (!pair) return;
        var i = pair.indexOf("=");
        if (i < 0) { unknown.push(pair); return; }
        var k = pair.slice(0, i), v = pair.slice(i + 1);
        var declared = known[k] || k === "tls-verification" || k === "user-agent" || k === "UA";
        if (declared) { if (seen[k]) return; seen[k] = 1; }
        if (k === "tls-verification") k = "cert";
        if (k === "user-agent") {
            if (!known.UA) { unknown.push(pair); return; }
            var uaVal;
            try {
                var dec = decodeURIComponent(v);
                uaVal = !dec.trim() && !/[\x00-\x1f\x7f]/.test(dec) ? "" : "user-agent=" + encodeURIComponent(dec);
            } catch (e) { uaVal = "user-agent=" + v; }
            values.UA = values.UA ? values.UA + "&" + uaVal : uaVal;
            return;
        }
        if (k === "UA") { if (known.UA) values.UA = values.UA ? "UA=" + v + "&" + values.UA : "UA=" + v; else unknown.push(pair); return; }
        if (k === "dbg" || v === "X" && k === "type" || k === "flow" && v === "1") { unknown.push(pair); return; }
        if (!known[k]) { unknown.push(pair); return; }
        var it = known[k];
        if (it.type === "switch") values[k] = v !== "" && v !== "0";
        else if (it.type === "tags") values[k] = v.split("+").map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } });
        else if (["checkurl", "regex", "regout", "policy", "relay"].indexOf(k) >= 0) { try { values[k] = decodeURIComponent(v); } catch (e) { values[k] = v; } }
        else values[k] = v;
        if ((k === "udp" || k === "tfo") && v === "0") values[k] = "";
        if (k === "aead" && v) values[k] = v === "-1" ? "-1" : "1";
    });
    var outSections = [];
    sections.forEach(function (g) {
        var items = [];
        g.items.forEach(function (it) {
            if (!(it.key in values)) return;
            var clone = {}; Object.keys(it).forEach(function (kk) { clone[kk] = it[kk]; });
            clone.value = values[it.key];
            if (it.type === "select" && it.options && !it.options.some(function (o) { return o.value === values[it.key]; }))
                clone.options = it.options.concat([{ label: it.key === "UA" ? "保留现有 UA" : "保留现有值（" + values[it.key] + "）", value: values[it.key] }]);
            items.push(clone);
        });
        if (items.length) outSections.push({ type: "group", title: g.title, items: items });
    });
    return { version: 1, sections: outSections, unknown: unknown.join("&") };
};
$parser.uiToHash = function (values) {
    values = values || {};
    var sections = $parser.hashSchema().sections, known = {}, parts = [];
    sections.forEach(function (g) { g.items.forEach(function (it) { known[it.key] = it; }); });
    var omitEmpty = { udp: 1, tfo: 1, aead: 1, "user-agent": 1, policy: 1 };
    var encodeKeys = { checkurl: 1, regex: 1, regout: 1, policy: 1, relay: 1, "user-agent": 1 };
    Object.keys(values).forEach(function (k) {
        if (k === "__unknown") return;
        var v = values[k];
        if (v == null) return;
        if (k === "UA") {
            if (v && /^UA=1$|^UA=1&user-agent=.+|^user-agent=.+/.test(v)) parts.push(v);
            else if (v === "UA=0") parts.push(v);
            return;
        }
        var it = known[k];
        if (it && it.type === "tags") {
            var arr = v.filter(Boolean);
            if (arr.length) parts.push(k + "=" + arr.map(function (x) { return encodeURIComponent(x); }).join("+"));
            return;
        }
        if (it && it.type === "switch") { parts.push(k + "=" + (v === true || v === "1" ? "1" : "")); return; }
        v = String(v);
        if (!v && omitEmpty[k]) return;
        if (encodeKeys[k] && v) v = encodeURIComponent(v);
        else v = v.replace(/&/g, "%26");
        parts.push(k + "=" + v);
    });
    if (values.__unknown) parts.push(values.__unknown);
    return parts.join("&");
};

// end ==== Parser Helper UI by Quantumult-X (918+) ====
$done({content: $resource.content, info: {}});
