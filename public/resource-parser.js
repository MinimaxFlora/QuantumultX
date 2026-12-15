/**
 * Quantumult X 资源解析器（MinimaxFlora 版） ⟦2026-12-15f⟧
 * 功能对标 KOP-XIAO/QuantumultX 的 resource-parser.js，独立实现。
 * 参考与致谢：Shawn (KOP-XIAO) 及原项目致谢名单。
 * 参数写在订阅链接 # 后，& 连接，如 #emoji=1&tfo=1&in=香港+台湾
 */

/**
 * 使用说明，
 * 在 Quantumult X 配置文件中 [general] 部分，加入
 * resource_parser_url = https://qx.tatalvpai.vip/resource-parser.js
 * 如提示"没有自定义解析器"，请长按右下角图标后点击左侧刷新按钮，更新资源，后台退出 app，直到出现解析器说明
 */

// ==== Parser Helper UI by Quantumult-X (918+) ====
var $parser = $parser || {};

// schema：作者声明的全部参数（不带 value）
$parser.hashSchema = function () {
  // helper 必须定义在函数体内部 —— 协议要求三个函数自包含
  function parserResourceType() {
    var t = String((typeof $resource !== "undefined" && $resource && $resource.type) || "").toLowerCase();
    if (t === "server" || t === "uri") return t;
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
    if ((link && !/^https?:\/\//i.test(link)) || (build > 0 && build < 921)) {
        chosen.forEach(function (g) { g.items = g.items.filter(function (it) { return it.key !== "UA"; }); });
    }
    chosen.forEach(function (g) { g.items.forEach(function (it) {
        var text = (PANEL_TEXT[kind] || PANEL_TEXT.server)[it.key];
        if (!text) return;
        Object.keys(it).forEach(function (k) { if (k !== "type" && k !== "key" && !(k in text)) delete it[k]; });
        Object.keys(text).forEach(function (k) { it[k] = text[k]; });
    }); });
    if (kind === "uri") chosen.forEach(function (g) { g.items.forEach(function (it) {
        if (it.key !== "UA") return;
        it.description = "build 921+ 的远程 HTTP(S) 资源可用所选 UA 重取一次。Shadowrocket 对应 UA=1，自定义使用 user-agent。";
        if (it.options && it.options[0]) it.options[0] = { label: "Quantumult X 默认", value: "" };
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

// hashToUI：回填已声明的字段，保留未识别参数的原文。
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
        else if (it.type === "tags") values[k] = v.split("+").filter(Boolean).map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } });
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

// uiToHash：按字段语法写入 fragment，透传未识别参数。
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



//beginning 解析器正常使用，調試註釋此部分

/* Quantumult X 的 JavaScriptCore 没有 atob/btoa，Base64 必须纯 JS 实现 */
var B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
var REGIONS = [
    ["🏳️‍🌈", ["流量", "套餐", "剩余", "重置", "到期", "时间", "应急", "过期", "Bandwidth", "expire", "Traffic", "traffic"]],
    ["🇴🇲", ["阿曼", " OM "]],
    ["🇦🇩", ["安道尔", "安道爾", "Andorra"]],
    ["🇦🇴", ["安哥拉"]],
    ["🇦🇫", ["阿富汗"]],
    ["🇩🇿", ["阿尔及利亚", "阿爾及利亞"]],
    ["🇫🇴", ["法羅群島", "法罗群岛"]],
    ["🇧🇲", ["百慕大"]],
    ["🇦🇽", ["奧蘭群島", "奥兰群岛"]],
    ["🇦🇿", ["阿塞拜疆", "Azerbaijan"]],
    ["🇦🇹", ["奥地利", "奧地利", "Austria", "维也纳"]],
    ["🇦🇺", ["AU", "Australia", "Sydney", "澳大利亚", "澳洲", "墨尔本", "悉尼", "土澳", "京澳", "廣澳", "滬澳", "沪澳", "广澳"]],
    ["🇧🇪", ["BE", "比利時", "比利时", "Belgium"]],
    ["🇧🇬", ["保加利亚", "保加利亞", "Bulgaria"]],
    ["🇵🇰", ["巴基斯坦", "Pakistan", "PAKISTAN"]],
    ["🇧🇭", ["巴林", "Bahrain"]],
    ["🇵🇾", ["巴拉圭", "Paraguay"]],
    ["🇧🇧", ["巴巴多斯"]],
    ["🇬🇶", ["赤道几内亚", "赤道幾內亞"]],
    ["🇹🇱", ["东帝汶", "東帝汶"]],
    ["🇰🇭", ["柬埔寨", "Cambodia"]],
    ["🇿🇼", ["津巴布韦", "津巴布韋"]],
    ["🇺🇦", ["烏克蘭", "乌克兰", "Ukraine"]],
    ["🇺🇿", ["乌兹别克斯坦", "烏茲別克斯坦", "Uzbekistan"]],
    ["🇭🇷", ["克罗地亚", "HR", "克羅地亞", "Croatia"]],
    ["🇨🇦", ["CA", "Canada", "CANADA", "CAN", "Waterloo", "加拿大", "蒙特利尔", "温哥华", "楓葉", "枫叶", "滑铁卢", "多伦多"]],
    ["🇨🇭", ["瑞士", "苏黎世", "Switzerland", "CH "]],
    ["🇳🇬", ["尼日利亚", "NG", "尼日利亞", "拉各斯", "Nigeria"]],
    ["🇨🇿", ["Czechia", "捷克"]],
    ["🇸🇰", ["斯洛伐克", "SK", "Slovakia"]],
    ["🇸🇮", ["斯洛文尼亚", "斯洛文尼亞", "Slovenia"]],
    ["🇦🇲", ["亚美尼亚", "亞美尼亞", "Armenia"]],
    ["🇷🇸", ["RS ", "RS_", "塞尔维亚", "塞爾維亞", "Seville", "Sevilla"]],
    ["🇲🇩", ["摩爾多瓦", " MD-", "摩尔多瓦", "Moldova", " MD "]],
    ["🇩🇪", ["DE ", "DE-", "DE_", "German", "GERMAN", "德国", "德國", "法兰克福", "京德", "滬德", "廣德", "沪德", "广德"]],
    ["🇩🇰", ["DK", "DNK", "丹麦", "丹麥", "Denmark"]],
    ["🇪🇸", ["ES", "西班牙", "Spain"]],
    ["🇪🇺", ["EU", "欧盟", "欧罗巴", "欧洲", "European"]],
    ["🇫🇮", ["Finland", "芬兰", "芬蘭", "赫尔辛基"]],
    ["🇫🇷", ["FR", "France", "法国", "法國", "巴黎"]],
    ["🇷🇪", ["留尼汪", "留尼旺", "Réunion", "Reunion"]],
    ["🇨🇼", ["库拉索", "庫拉索", "Curaçao"]],
    ["🇬🇧", ["UK", "GB ", "England", "United Kingdom", "英国", "伦敦", "英", "Britain"]],
    ["🇲🇴", ["MO", "Macao", "Macau", "MAC", "澳门", "澳門", "CTM"]],
    ["🇰🇿", ["哈萨克斯坦", "哈薩克斯坦", "Kazakhstan"]],
    ["🇱🇦", ["老挝", "老挝", "Laos"]],
    ["🇭🇺", ["匈牙利", "Hungary"]],
    ["🇭🇳", ["洪都拉斯"]],
    ["🇱🇹", ["立陶宛", "Lithuania"]],
    ["🇱🇰", ["斯里兰卡", "斯里蘭卡", "Sri Lanka"]],
    ["🇧🇾", ["BY", "白俄罗斯", "白俄羅斯", "White Russia", "Republic of Belarus", "Belarus"]],
    ["🇷🇺", ["RU ", "RU-", "RU_", "RUS", "Russia", "俄罗斯", "毛子", "俄国", "俄羅斯", "伯力", "莫斯科", "圣彼得堡", "西伯利亚", "新西伯利亚", "京俄", "杭俄", "廣俄", "滬俄", "广俄", "沪俄"]],
    ["🇸🇬", ["SG", "Singapore", "SINGAPORE", "新加坡", "狮城", "獅城", "沪新", "京新", "泉新", "穗新", "深新", "杭新", "广新", "廣新", "滬新"]],
    ["🇺🇸", ["US", "USA", "America", "United States", "美国", "美", "京美", "波特兰", "达拉斯", "俄勒冈", "凤凰城", "费利蒙", "硅谷", "矽谷", "拉斯维加斯", "洛杉矶", "圣何塞", "圣荷西", "圣克拉拉", "西雅图", "芝加哥", "沪美", "哥伦布", "纽约"]],
    ["🇹🇼", ["TW", "Taiwan", "TAIWAN", "台湾", "台北", "台中", "新北", "彰化", "CHT", "台", "HINET"]],
    ["🇮🇩", ["ID ", "ID-", "IDN ", "Indonesia", "印尼", "印度尼西亚", "雅加达"]],
    ["🇮🇪", ["Ireland", "IRELAND", "IE ", "爱尔兰", "愛爾蘭", "都柏林"]],
    ["🇮🇱", ["Israel", "以色列"]],
    ["🇮🇳", ["India", "IND", "INDIA", "印度", "孟买", "Mumbai", "IN "]],
    ["🇮🇸", ["IS", "ISL", "冰岛", "冰島", "Iceland"]],
    ["🇰🇵", ["KP", "朝鲜", "North Korea", "朝鮮"]],
    ["🇰🇷", ["KR", "Korea", "KOR", "韩国", "首尔", "韩", "韓", "春川"]],
    ["🇬🇭", ["加纳", "Ghana", "迦納"]],
    ["🇱🇺", ["卢森堡", "盧森堡", "LU ", "Luxembourg"]],
    ["🇱🇻", ["Latvia", "Latvija", "拉脱维亚"]],
    ["🇧🇩", ["孟加拉", "Bengal"]],
    ["🇲🇽️", [" MEX", "MX", "墨西哥", "Mexico", "MEXICO"]],
    ["🇲🇾", [" MY", "MY-", "Malaysia", "MALAYSIA", "马来西亚", "马来", "馬來", "大马", "大馬", "馬來西亞", "吉隆坡"]],
    ["🇲🇲", ["缅甸", "緬甸"]],
    ["🇳🇮", ["尼加拉瓜"]],
    ["🇳🇱", [" NL", "NL-", "Netherlands", "荷兰", "荷蘭", "尼德蘭", "阿姆斯特丹"]],
    ["🇵🇭", [" PH", "Philippines", "菲律宾", "菲律賓"]],
    ["🇷🇴", [" RO ", "罗马尼亚", "Rumania", "羅馬尼亞"]],
    ["🇸🇦", ["沙特", "利雅得", "Saudi Arabia", "Saudi"]],
    ["🇸🇪", ["SE", "Sweden", "瑞典"]],
    ["🇹🇭", [" TH", "Thailand", "泰国", "泰國", "曼谷"]],
    ["🇹🇷", ["TR ", "TR-", "TR_", "TUR", "Turkey", "土耳其", "伊斯坦布尔"]],
    ["🇻🇳", ["VN", "越南", "胡志明市", "Vietnam"]],
    ["🇮🇹", ["Italy", " IT ", "Nachash", "意大利", "米兰", "義大利"]],
    ["🇿🇦", ["South Africa", "南非", "Johannesburg"]],
    ["🇦🇪", ["United Arab Emirates", "阿联酋", "AE ", "迪拜", "阿聯酋", "Dubai"]],
    ["🇧🇷", ["BR", "Brazil", "巴西", "圣保罗"]],
    ["🇯🇵", ["JP", "Japan", "JAPAN", "日本", "东京", "大阪", "埼玉", "京日", "苏日", "沪日", "上日", "穗日", "川日", "中日", "泉日", "杭日", "深日", "辽日", "广日", "Tokyo"]],
    ["🇦🇷", ["AR ", "Argentina", "阿根廷", "AR-"]],
    ["🇳🇴", ["Norway", "挪威", "NO"]],
    ["🇵🇱", [" PL", "POL", "波兰", "波蘭", "Poland"]],
    ["🇨🇱", ["智利", "Chile", "CHILE"]],
    ["🇳🇿", ["新西蘭", "新西兰", "New Zealand"]],
    ["🇬🇷", ["希腊", "希臘", "Greece"]],
    ["🇪🇬", ["埃及", "Egypt"]],
    ["🇮🇲", ["马恩岛", "馬恩島", "Isle of Man", "Mannin"]],
    ["🇵🇹", ["葡萄牙", "Portugal"]],
    ["🇲🇳", ["蒙古", "Mongolia"]],
    ["🇵🇪", ["秘鲁", "祕魯", "Peru"]],
    ["🇨🇴", ["哥伦比亚", "哥倫比亞", "Colombia"]],
    ["🇪🇪", ["爱沙尼亚", "愛沙尼亞", "Estonia"]],
    ["🇱🇾", ["利比亚", "利比亞", "Libya"]],
    ["🇲🇰", ["马其顿", "馬其頓", "Macedonia"]],
    ["🇲🇹", ["马耳他", "馬其他", "Malta"]],
    ["🇻🇪", ["委内瑞拉", "Venezuela"]],
    ["🇧🇦", ["波黑共和国", "波黑", "Bosnia and Herzegovina"]],
    ["🇬🇪", ["格魯吉亞", "格鲁吉亚", "Georgia"]],
    ["🇦🇱", ["阿爾巴尼亞", "阿尔巴尼亚", "Albania"]],
    ["🇨🇾", ["CY", "塞浦路斯", "Cyprus"]],
    ["🇨🇷", ["哥斯达黎加", "哥斯達尼加", "Costa Rica"]],
    ["🇹🇳", ["突尼斯", "Tunisia"]],
    ["🇻🇦", ["梵蒂冈", "梵蒂岡"]],
    ["🇷🇼", ["卢旺达", "盧旺達"]],
    ["🇵🇦", ["巴拿马", "巴拿馬", "Panama"]],
    ["🇮🇷", ["伊朗", "Iran"]],
    ["🇯🇴", ["约旦", "約旦", "Jordan"]],
    ["🇺🇾", ["乌拉圭", "烏拉圭", "Uruguay"]],
    ["🇰🇪", ["肯尼亚", "肯尼亞", "Kenya"]],
    ["🇰🇬", ["吉尔吉斯坦", "吉尔吉斯斯坦", "Kyrghyzstan"]],
    ["🇳🇵", ["尼泊尔", "尼泊爾", "Nepal"]],
    ["🇽🇰", ["科索沃", "Kosovo"]],
    ["🇲🇦", ["摩洛哥", "Morocco"]],
    ["🇪🇨", ["厄瓜多尔", "厄瓜多爾", "EC", "Ecuador"]],
    ["🇲🇺", ["毛里求斯", "Mauritius"]],
    ["🇵🇷", ["波多黎各", "PR ", "PR-", "Puerto Rico"]],
    ["🇬🇹", ["危地马拉", "危地馬拉", " GT "]],
    ["🇭🇰", ["HK", "Hongkong", "Hong Kong", "HongKong", "HONG KONG", "香港", "深港", "沪港", "呼港", "HKT", "HKBN", "HGC", "WTT", "CMI", "穗港", "京港", "港"]],
    ["🇨🇳", ["CN", "China", "回国", "中国", "中國", "江苏", "北京", "上海", "广州", "深圳", "杭州", "徐州", "青岛", "宁波", "镇江", "back"]],
    ["🇨🇺", ["古巴"]],
    ["🇸🇲", ["圣马力诺", "聖馬利諾"]],
    ["🇰🇾", ["开曼群岛", "開曼群島"]],
    ["🇫🇯", ["斐济", "斐濟"]],
    ["🇬🇱", ["格陵兰", "格陵蘭"]],
    ["🇬🇮", ["直布罗陀", "直布羅陀"]],
    ["🇲🇪", ["黑山"]],
    ["🇱🇮", ["列支敦士登"]],
    ["🇬🇺", ["关岛", "關島"]],
    ["🇦🇶", ["南极", "南極"]],
    ["🇧🇹", ["不丹"]],
    ["🇲🇻", ["马尔代夫", "馬爾代夫"]],
    ["🇮🇶", ["伊拉克"]],
    ["🇸🇨", ["塞舌尔", "塞舌爾"]],
    ["🇶🇦", ["卡塔尔", "卡塔爾", " QA "]],
    ["🇸🇾", ["叙利亚", "敘利亞", " SY "]],
    ["🇱🇧", ["黎巴嫩", "LB", "Lebanon"]],
    ["🇧🇳", ["文莱", "汶萊", "BRN", "Negara Brunei Darussalam"]],
    ["🇨🇻", ["佛得角"]],
    ["🇸🇷", ["苏里南", "蘇里南"]],
    ["🇲🇨", ["摩纳哥", "摩納哥"]],
    ["🇯🇲", ["牙买加", "牙買加 "]],
    ["🌏", ["亚洲", "Asia"]],
    ["🇹🇬", ["多哥"]],
    ["🇵🇸", ["巴勒斯坦"]],
    ["🇬🇫", ["法屬圭亞那", "法属圭亚那"]],
    ["🇹🇹", ["特立尼达和多巴哥", "特立尼達和多巴哥"]],
];
var lastConvertReason = null;
var PROTOCOL_LABELS = { ss: "Shadowsocks", shadowsocks: "Shadowsocks", ssr: "ShadowsocksR", shadowsocksr: "ShadowsocksR", vmess: "VMess", vless: "VLESS", trojan: "Trojan", anytls: "AnyTLS", http: "HTTP", https: "HTTPS", socks: "SOCKS5", socks5: "SOCKS5", ssocks: "SOCKS5", hysteria2: "Hysteria 2", hy2: "Hysteria 2", mieru: "mieru", mierus: "mieru", tuic: "TUIC", wireguard: "WireGuard", snell: "Snell", hysteria: "Hysteria", naive: "NaiveProxy" };
var SUPER_SMALL = { a: "ᵃ", b: "ᵇ", c: "ᶜ", d: "ᵈ", e: "ᵉ", f: "ᶠ", g: "ᵍ", h: "ʰ", i: "ⁱ", j: "ʲ", k: "ᵏ", l: "ˡ", m: "ᵐ", n: "ⁿ", o: "ᵒ", p: "ᵖ", q: "ᵒ⃒", r: "ʳ", s: "ˢ", t: "ᵗ", u: "ᵘ", v: "ᵛ", w: "ʷ", x: "ˣ", y: "ʸ", z: "ᙆ" };
var SMALL_CAPS = { a: "ᴬ", b: "ᴮ", c: "ᒼ", d: "ᴰ", e: "ᴱ", f: "ᶠ", g: "ᴳ", h: "ᴴ", i: "ᴵ", j: "ᴶ", k: "ᴷ", l: "ᴸ", m: "ᴹ", n: "ᴺ", o: "ᴼ", p: "ᴾ", q: "ᴼ̴", r: "ᴿ", s: "ˢ", t: "ᵀ", u: "ᵁ", v: "ᵛ", w: "ᵂ", x: "ˣ", y: "ʸ", z: "ᙆ" };
var TYPE_LABELS = { shadowsocks: ["ss", "SS"], shadowsocksr: ["ssr", "SR"], vmess: ["vmess", "VM"], vless: ["vless", "VL"], trojan: ["trojan", "TR"], anytls: ["anytls", "AT"], http: ["http", "HT"], socks5: ["socks", "SK"], hysteria2: ["hy2", "HY"], mieru: ["mieru", "MI"] };
var UNSUPPORTED_SCHEMES = { tuic: "TUIC", wireguard: "WireGuard", snell: "Snell", hysteria: "Hysteria", naive: "NaiveProxy" };
var notifyQueue = [];

var __doneCalled = false;
function finish(result) {
    if (__doneCalled) return;
    __doneCalled = true;
    if (typeof $done !== "function") return;
    var out = {};
    if (result && typeof result.content === "string") out.content = result.content;
    if (result && typeof result.error === "string" && result.error) out.error = result.error;
    if (result && result.info && typeof result.info === "object") {
        var info = {};
        Object.keys(result.info).forEach(function (k) {
            var v = result.info[k];
            if (typeof v === "number" && isFinite(v)) info[k] = v;
        });
        if (Object.keys(info).length) out.info = info;
    }
    if (result && result.retry && typeof result.retry.user_agent === "string" && result.retry.user_agent) {
        out.retry = { user_agent: result.retry.user_agent };
        if (out.content === undefined && !out.error) out.error = "资源解析需要换 User-Agent 重试，请升级 Quantumult X 后重新添加。";
    }
    if (out.content === undefined && !out.error && !out.retry) out.error = "资源解析失败，请检查订阅地址和解析参数。";
    $done(out);
}
try { main(); } catch (e) { finish({ error: "解析失败: " + (e && e.message ? e.message : e) }); }

function buildNum() {
    if (typeof $environment === "undefined" || !$environment) return NaN;
    return Number(String($environment.version || "").split("build")[1]);
}
function gate(min) { return buildNum() >= min; }
function b64decode(s) {
    s = String(s).replace(/-/g, "+").replace(/_/g, "/").replace(/\s/g, "");
    while (s.length % 4) s += "=";
    var bytes = [];
    for (var i = 0; i < s.length; i += 4) {
        var a = B64_CHARS.indexOf(s[i]), b = B64_CHARS.indexOf(s[i + 1]);
        var c = s[i + 2] === "=" ? -1 : B64_CHARS.indexOf(s[i + 2]);
        var d = s[i + 3] === "=" ? -1 : B64_CHARS.indexOf(s[i + 3]);
        if (a < 0 || b < 0 || (s[i + 2] !== "=" && c < 0) || (s[i + 3] !== "=" && d < 0)) throw new Error("invalid base64");
        bytes.push((a << 2) | (b >> 4));
        if (c >= 0) bytes.push(((b & 15) << 4) | (c >> 2));
        if (d >= 0) bytes.push(((c & 3) << 6) | d);
    }
    try {
        return decodeURIComponent(bytes.map(function (x) { return "%" + ("0" + x.toString(16)).slice(-2); }).join(""));
    } catch (e) {
        return bytes.map(function (x) { return String.fromCharCode(x); }).join("");
    }
}
function b64encode(s) {
    var utf8 = "", pct = encodeURIComponent(String(s));
    for (var pi = 0; pi < pct.length; pi++) {
        if (pct[pi] === "%") { utf8 += String.fromCharCode(parseInt(pct.slice(pi + 1, pi + 3), 16)); pi += 2; }
        else utf8 += pct[pi];
    }
    var out = "";
    for (var i = 0; i < utf8.length; i += 3) {
        var a = utf8.charCodeAt(i);
        var b = i + 1 < utf8.length ? utf8.charCodeAt(i + 1) : -1;
        var c = i + 2 < utf8.length ? utf8.charCodeAt(i + 2) : -1;
        out += B64_CHARS[a >> 2];
        out += B64_CHARS[((a & 3) << 4) | (b < 0 ? 0 : b >> 4)];
        out += b < 0 ? "=" : B64_CHARS[((b & 15) << 2) | (c < 0 ? 0 : c >> 6)];
        out += c < 0 ? "=" : B64_CHARS[c & 63];
    }
    return out;
}
function safeDecode(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }

/* 参数保留原始值，分隔符（+ @ < > ☠️）须字面出现；解码按参数语法选择性进行：
   in/out 等先按 + 切分再逐项解码，regex 整体解码，replace/pset 按字面 @/+ 切分后解码两侧，
   rename/rrname 按 + 切分、@ 为字面分隔符且两侧解码，sort 不解码。 */
function parseAssignments(input, key) {
    if (!input || !String(input).trim()) return [];
    var pairs = [], start = 0, separator = -1;
    for (var i = 0; i <= input.length; i++) {
        if (input[i] === "\\" && i + 1 < input.length) i++;
        else if (input[i] === "@" && separator < 0) separator = i;
        else if (i === input.length || (input[i] === "+" && separator >= 0)) {
            if (separator <= start) throw new Error("assignment");
            var source = decodeURIComponent(input.slice(start, separator));
            var value = decodeURIComponent(input.slice(separator + 1, i)).replace(/\\([+@])/g, "$1");
            if (key === "pset") {
                value = value.trim();
                if (!value || /[,\x00-\x1f\x7f]/.test(value)) throw new Error("assignment");
            } else {
                source = source.replace(/，/g, ",");
                value = value.replace(/，/g, ",");
            }
            pairs.push({ pattern: new RegExp(source, key === "pset" ? "" : "gmi"), value: value });
            start = i + 1;
            separator = -1;
        }
    }
    return pairs;
}
function parseParams(link, content) {
    link = String(link || "");
    var remote = /^https?:\/\//i.test(link);
    var useLink = remote || (buildNum() >= 951 && link.indexOf("#") >= 0);
    var raw = "";
    if (useLink) {
        var hashIdx = link.indexOf("#");
        if (hashIdx >= 0) raw = link.slice(hashIdx + 1);
    } else if (content) {
        var first = String(content).split(/\r?\n/)[0].trim();
        if (/^#[ \t]*[a-z][\w-]*=/i.test(first)) raw = first.slice(first.indexOf("#") + 1);
    }
    var params = {};
    raw.split("&").forEach(function (pair) {
        var i = pair.indexOf("=");
        if (i < 1) return;
        var k = pair.slice(0, i).trim();
        if (!(k in params)) params[k] = pair.slice(i + 1);
    });
    if (!useLink) { delete params.sfilter; delete params.srename; }
    var decodeKeys = ["policy", "relay", "checkurl", "alpn", "user-agent", "cert", "tls-verification", "csha", "psha"];
    decodeKeys.forEach(function (k) {
        if (params[k] === undefined) return;
        try { params[k] = decodeURIComponent(params[k]); }
        catch (e) { params.__error = params.__error || "资源参数编码无效，请检查百分号转义。"; params[k] = ""; }
    });
    if (params.policy !== undefined) {
        params.policy = params.policy.trim();
        if (/[,\x00-\x1f\x7f]/.test(params.policy)) params.__error = params.__error || "policy 参数无效，请检查策略名称。";
    }
    ["regex", "regout", "delreg"].forEach(function (k) {
        if (params[k] === undefined) return;
        try { params[k] = decodeURIComponent(params[k]).replace(/，/g, ","); }
        catch (e) { params.__error = params.__error || "资源参数编码无效，请检查百分号转义。"; params[k] = ""; }
    });
    params.__terms = {};
    ["in", "out", "inhn", "outhn"].forEach(function (k) {
        if (params[k] === undefined) return;
        var terms = params[k].split("+").filter(Boolean).map(function (t) {
            try { return decodeURIComponent(t); }
            catch (e) { params.__error = params.__error || "资源参数编码无效，请检查百分号转义。"; return ""; }
        });
        params.__terms[k] = terms;
        params[k] = terms.join("+");
    });
    ["replace", "pset"].forEach(function (k) {
        if (!params[k]) return;
        try { params["__" + k] = parseAssignments(params[k], k); }
        catch (e) { params.__error = params.__error || (k + " 参数无效，请检查正则、@ 分隔符和目标值。"); }
    });
    return params;
}
function alpnValue(value) {
    value = String(value || "").trim();
    if (!value) return "";
    if (value === "h2") return "026832";
    if (value === "http/1.1") return "08687474702f312e31";
    if (!/^(?:(?:[0-9a-f]{2})+|[0-9a-f]{2}(?::[0-9a-f]{2})+)$/i.test(value)) return null;
    var hex = value.replace(/:/g, "").toLowerCase();
    for (var i = 0; i < hex.length;) {
        var bytes = parseInt(hex.slice(i, i + 2), 16);
        i += 2 * (1 + bytes);
        if (!bytes || i > hex.length) return null;
    }
    return hex;
}

function regionFlag(name, mode) {
    for (var i = 0; i < REGIONS.length; i++) {
        for (var j = 0; j < REGIONS[i][1].length; j++) {
            if (String(name).indexOf(REGIONS[i][1][j]) >= 0) {
                var f = REGIONS[i][0];
                if (mode === "2" && f === "🇹🇼") f = " 🇨🇳";
                return f;
            }
        }
    }
    return "🏴‍☠️";
}
function stripFlags(name) {
    return name.replace(/(?:\uD83C[\uDDE6-\uDDFF]){2}/g, "").trim();
}

function splitUnescapedDot(s) {
    var parts = [], cur = "";
    for (var i = 0; i < s.length; i++) {
        if (s[i] === "\\" && s[i + 1] === ".") { cur += "\\."; i++; }
        else if (s[i] === ".") { parts.push(cur); cur = ""; }
        else cur += s[i];
    }
    parts.push(cur);
    return parts;
}
function keywordMatch(name, expr, terms, caseSensitive) {
    var list = terms || String(expr).split("+");
    var hay = caseSensitive ? String(name) : String(name).toLowerCase();
    return list.some(function (orPart) {
        return splitUnescapedDot(orPart).every(function (kw) {
            var needle = kw.replace(/\\\./g, ".");
            return hay.indexOf(caseSensitive ? needle : needle.toLowerCase()) >= 0;
        });
    });
}
function paramTerms(params, key) {
    return params.__terms && params.__terms[key] ? params.__terms[key] : undefined;
}
/* replace/pset：expr 为原始参数值，按字面 @/+ 切分后解码两侧（%40/%2B 为字面字符）。 */
function applyAssignments(text, expr, isRegex, parsed) {
    if (isRegex) {
        var pairs = parsed;
        if (!pairs) { try { pairs = parseAssignments(expr, "replace"); } catch (e) { return text; } }
        pairs.forEach(function (p) { text = text.replace(p.pattern, p.value); });
        return text;
    }
    return applyRename(text, expr);
}
function applyRename(text, expr) {
    String(expr).split("+").forEach(function (item) {
        var i = item.indexOf("@");
        var fromRaw = i < 0 ? item : item.slice(0, i);
        var toRaw = i < 0 ? undefined : item.slice(i + 1);
        var from = fromRaw ? safeDecode(fromRaw) : fromRaw;
        var to = toRaw ? safeDecode(toRaw) : toRaw;
        if (from && to) {
            text = text.split(from).join(to);
        } else if (from && to === "") {
            text = from + text.trim();
        } else if (to && from === "") {
            text = text.trim() + to;
        } else if (from && from.indexOf("☠️") >= 0) {
            splitUnescapedDot(from.slice(0, from.length - 2)).forEach(function (kw) {
                text = text.split(kw.replace(/\\\./g, ".")).join("");
            });
        } else if (from === "" && to === "") {
            text = text.replace(/@/g, "");
        }
    });
    return text;
}

function parseQuery(qs) {
    var out = {};
    String(qs || "").split("&").forEach(function (pair) {
        if (!pair) return;
        var i = pair.indexOf("=");
        out[i < 0 ? pair : pair.slice(0, i)] = i < 0 ? "" : safeDecode(pair.slice(i + 1));
    });
    return out;
}
function splitURI(uri) {
    var m = uri.match(/^([a-z0-9+.-]+):\/\/(.*)$/i);
    if (m) {
        var hashIdx = m[2].lastIndexOf("#");
        m = [m[0], m[1], hashIdx >= 0 ? m[2].slice(0, m[2].indexOf("#")) : m[2], hashIdx >= 0 ? m[2].slice(hashIdx + 1) : undefined];
    }
    if (!m) return null;
    var rest = m[2], q = "";
    var qi = rest.indexOf("?");
    if (qi >= 0) { q = rest.slice(qi + 1); rest = rest.slice(0, qi); }
    return { scheme: m[1].toLowerCase(), rest: rest, query: parseQuery(q), tag: safeDecode(m[3] || ""), rawTag: m[3], hasTag: m[3] !== undefined };
}
function splitAuthority(rest) {
    var at = rest.lastIndexOf("@");
    var userinfo = at >= 0 ? rest.slice(0, at) : "";
    var hostport = (at >= 0 ? rest.slice(at + 1) : rest).split("/")[0];
    var host, port;
    if (hostport[0] === "[") {
        var end = hostport.indexOf("]");
        host = hostport.slice(1, end);
        port = hostport[end + 1] === ":" ? hostport.slice(end + 2) : null;
    } else {
        var ci = hostport.lastIndexOf(":");
        host = ci >= 0 ? hostport.slice(0, ci) : hostport;
        port = ci >= 0 ? hostport.slice(ci + 1) : null;
    }
    return { userinfo: userinfo, host: host, port: port, hasAt: at >= 0 };
}
function nodeLine(type, host, port, fields, tag) {
    if (fields && fields.password != null) {
        if (/[\u0000-\u001f\u007f]/.test(String(fields.password))) return null;
        if (String(fields.password).indexOf(",") >= 0)
            fields = Object.assign({}, fields, { password: String(fields.password).split(",")[0] });
    }
    if (String(host).indexOf(":") >= 0 && String(host)[0] !== "[") host = "[" + host + "]";
    var parts = [type + "=" + host + (port === undefined || port === null ? "" : ":" + port)];
    Object.keys(fields).forEach(function (k) {
        if (fields[k] !== undefined && fields[k] !== null && (fields[k] !== "" || k === "method" || (k === "password" && type === "shadowsocks"))) parts.push(k + "=" + fields[k]);
    });
    parts.push("tag=" + (tag || ""));
    return parts.join(", ");
}
function certValue(params, sourceVerification) {
    var raw = params.cert !== undefined ? params.cert : params["tls-verification"];
    if (raw !== undefined && raw !== null && String(raw).trim() !== "") {
        var v = String(raw).trim(), low = v.toLowerCase();
        if (low === "1" || low === "true") return "true";
        if (low === "-1" || low === "0" || low === "false") return "false";
        if (gate(938) && /^(?=.{1,253}$)(?!-)(?:[A-Za-z0-9-]{1,63}\.)+[A-Za-z0-9-]{2,63}$/.test(v)) return v;
    }
    return sourceVerification || "true";
}
function tlsFields(q, params, defaults) {
    var f = {};
    var insecure = q.allowInsecure === "1" || q.allowInsecure === true || q.insecure === "1" || q.insecure === true || q["skip-cert-verify"] === "true" || q["skip-cert-verify"] === true;
    var source = q.vcn || (insecure ? "false" : "true");
    if (defaults && defaults.verification) source = defaults.verification;
    if (!defaults || defaults.hostField !== false) {
        var sni = (defaults && defaults.sni) || q.sni || q.peer || "";
        if (sni) f["tls-host"] = sni;
    }
    f["tls-verification"] = certValue(params, source);
    return f;
}
function udpParamValue(params, udpDefault) {
    if (params.udp === undefined || params.udp === "" || params.udp === "0") return udpDefault ? "true" : "false";
    return params.udp === "-1" ? "false" : "true";
}
function commonFields(params, udpDefault) {
    var f = {};
    f["udp-relay"] = udpParamValue(params, udpDefault);
    f["fast-open"] = params.tfo === "1" ? "true" : "false";
    return f;
}
function merge(dst, src) { Object.keys(src).forEach(function (k) { dst[k] = src[k]; }); return dst; }
function failConvert(reason) { lastConvertReason = reason; return null; }
function validServerHost(host) {
    host = String(host || "");
    if (!host || host.indexOf("_") >= 0) return false;
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return host.split(".").every(function (x) { return Number(x) <= 255; });
    return true;
}
function validServerPort(port) {
    return /^\d+$/.test(String(port)) && Number(port) >= 1 && Number(port) <= 65535;
}

function convertSS(uri, params) {
    var p = splitURI(uri); if (!p) return null;
    var a = splitAuthority(p.rest), method, password;
    if (!a.hasAt) {
        var decoded = b64decode(safeDecode(p.rest.split("/")[0]));
        var dat = decoded.lastIndexOf("@");
        if (dat < 0) return null;
        var ui = decoded.slice(0, dat), hp = decoded.slice(dat + 1);
        var dci = ui.indexOf(":");
        if (dci < 0) return null;
        method = ui.slice(0, dci); password = ui.slice(dci + 1);
        var hci = hp.lastIndexOf(":");
        a = { host: hci >= 0 ? hp.slice(0, hci) : hp, port: hci >= 0 ? hp.slice(hci + 1) : null, hasAt: true };
        if (a.host[0] === "[" && a.host[a.host.length - 1] === "]") a.host = a.host.slice(1, -1);
    } else if (a.userinfo.indexOf(":") >= 0) {
        var ci = a.userinfo.indexOf(":");
        var rawPass = a.userinfo.slice(ci + 1);
        if (rawPass.indexOf("%") < 0) return null;
        method = safeDecode(a.userinfo.slice(0, ci)); password = safeDecode(rawPass).replace(/\s+$/, "");
        if (a.port === null) return null;
    } else {
        var dec2 = b64decode(safeDecode(a.userinfo)), di = dec2.indexOf(":");
        if (di < 0) return null;
        method = dec2.slice(0, di); password = dec2.slice(di + 1);
        if (a.port === null) return null;
    }
    var f = { password: password, method: method };
    var plugin = p.query.plugin || "";
    if (/obfs-local|simple-obfs/.test(plugin)) {
        var pq = parseQuery(plugin.split(";").slice(1).join("&"));
        if (pq.obfs === "http") { f.obfs = "http"; if (pq["obfs-host"]) f["obfs-host"] = pq["obfs-host"]; }
        if (pq.obfs === "tls") { f.obfs = "tls"; if (pq["obfs-host"]) f["obfs-host"] = pq["obfs-host"]; }
    }
    if (/v2ray-plugin/.test(plugin)) {
        var vq = parseQuery(plugin.split(";").slice(1).join("&"));
        f.obfs = vq.tls !== undefined ? "wss" : "ws";
        if (vq.path) f["obfs-uri"] = vq.path;
        if (vq.host) f["obfs-host"] = vq.host;
    }
    merge(f, commonFields(params));
    return nodeLine("shadowsocks", a.host, a.port, f, p.tag);
}
function convertSSR(uri, params) {
    var body = b64decode(uri.slice(6).split("#")[0]);
    var qpos = body.indexOf("/?");
    var main = qpos >= 0 ? body.slice(0, qpos) : body;
    var parts = main.split(":");
    if (parts.length !== 6) return null;
    var q = parseQuery(qpos >= 0 ? body.slice(qpos + 2) : "");
    var f = { password: b64decode(parts[5]), method: parts[3] };
    if (parts[4] && parts[4] !== "plain") f.obfs = parts[4];
    if (q.obfsparam && parts[4] && parts[4] !== "plain") f["obfs-host"] = b64decode(q.obfsparam);
    if (q.protoparam) f["ssr-protocol-param"] = b64decode(q.protoparam);
    if (parts[2] && parts[2] !== "origin") f["ssr-protocol"] = parts[2];
    merge(f, commonFields(params));
    var line = nodeLine("shadowsocks", parts[0], parts[1], f, q.remarks ? b64decode(q.remarks) : "");
    if (line && parts[2] === "origin") line = line.replace(/, tag=/, ", ssr-origin=true, tag=");
    return line;
}
function vmessRecordToQX(cfg, params) {
    if (!cfg || !cfg.id) return failConvert("v2rayN VMess 节点字段或 UUID 无效");
    if (!validServerHost(cfg.add)) return failConvert("服务器地址无效");
    if (!validServerPort(cfg.port)) return failConvert("端口超出有效范围");
    var cipher = String(cfg.scy || "auto").toLowerCase();
    if (cipher === "auto" || cipher === "") cipher = "aes-128-gcm";
    if (cipher === "chacha20-poly1305") cipher = "chacha20-ietf-poly1305";
    if (["none", "aes-128-gcm", "chacha20-poly1305", "chacha20-ietf-poly1305"].indexOf(cipher) < 0) return failConvert("v2rayN VMess 加密方式无法等价转换");
    var f = { method: cipher, password: cfg.id };
    var net = String(cfg.net || "tcp").toLowerCase();
    if (net === "raw") net = "tcp";
    var tls = cfg.tls === "tls";
    if (cfg.tls && cfg.tls !== "none" && !tls) return null;
    var path = cfg.path ? (String(cfg.path)[0] === "/" ? cfg.path : "/" + cfg.path) : "/";
    if (net === "ws") {
        if (tls && cfg.sni && cfg.host && String(cfg.sni).toLowerCase() !== String(cfg.host).toLowerCase()) return failConvert("当前目标格式无法分别保留 WebSocket Host 和 TLS 握手域名");
        f.obfs = tls ? "wss" : "ws";
        if (tls) { merge(f, tlsFields({ allowInsecure: cfg.allowInsecure, insecure: cfg.insecure, vcn: cfg.vcn }, params, { hostField: false })); if (cfg.alpn) f["tls-alpn"] = String(cfg.alpn).split(",").map(function (x) { x = x.trim(); return x.length.toString(16).padStart(2, "0") + Array.from(x).map(function (c) { return c.charCodeAt(0).toString(16).padStart(2, "0"); }).join(""); }).join(""); f.tls13 = "false"; }
        if (cfg.host) f["obfs-host"] = cfg.host;
        f["obfs-uri"] = path;
    } else if (net === "tcp" || net === "none") {
        if (tls && cfg.type === "http") return failConvert("当前目标格式无法同时保留 VMess HTTP 混淆和 TLS");
        if (tls) {
            f.obfs = "over-tls";
            merge(f, tlsFields({ allowInsecure: cfg.allowInsecure, insecure: cfg.insecure, vcn: cfg.vcn }, params, { hostField: false }));
            f.tls13 = "false";
            var hh = cfg.sni || cfg.host;
            if (hh) f["obfs-host"] = hh;
        } else if (cfg.type === "http") {
            f.obfs = "http";
            if (cfg.host) f["obfs-host"] = cfg.host;
            f["obfs-uri"] = path;
        } else if (cfg.type && cfg.type !== "none" && cfg.type !== "vmess") return failConvert("当前目标格式不支持此传输方式");
    } else return failConvert(net === "httpupgrade" ? "不支持 HTTP Upgrade 传输" : transportReason(net));
    f["fast-open"] = params.tfo === "1" ? "true" : "false";
    f["udp-relay"] = udpParamValue(params, false);
    var aead = params.aead === "-1" ? false : (params.aead === "1" || params.aead === "0") ? true : !(cfg.aid !== undefined && cfg.aid !== null && String(cfg.aid) !== "" && String(cfg.aid) !== "0");
    f.aead = aead ? "true" : "false";
    return nodeLine("vmess", cfg.add, String(Number(cfg.port)), f, cfg.ps || "");
}
function convertVMess(uri, params) {
    var body = uri.slice(8).split("#")[0];
    var cfg;
    try { cfg = JSON.parse(b64decode(body)); } catch (e) { return null; }
    return vmessRecordToQX(cfg, params);
}
function convertVLESS(uri, params) {
    var p = splitURI(uri); if (!p) return null;
    var a = splitAuthority(p.rest), q = p.query;
    var f = {};
    if (a.userinfo) f.password = safeDecode(a.userinfo);
    f.method = "none";
    var typeRaw = q.type, type = (typeRaw === undefined ? "tcp" : typeRaw).toLowerCase();
    var security = q.security || "";
    var secure = security === "tls" || security === "reality";
    var insecure = q.allowInsecure === "1" || q.insecure === "1";
    if (!secure) {
        if (type === "ws") {
            f.obfs = "ws";
            if (q.host) f["obfs-host"] = q.host;
            if (q.path) f["obfs-uri"] = q.path;
        } else if (type === "http" || type === "httpupgrade") {
            f.obfs = "http";
            if (q.host) f["obfs-host"] = q.host;
            if (q.path) f["obfs-uri"] = q.path;
        } else if (q.sni || q.peer) f["tls-host"] = q.sni || q.peer;
    } else if (type === "ws") {
        if (q.host && q.sni && q.host.toLowerCase() !== q.sni.toLowerCase() && !insecure)
            return failConvert("当前目标格式无法分别保留 WebSocket Host 和 TLS 握手域名");
        f.obfs = "wss";
        if (!q.pbk) f["tls-verification"] = certValue(params, insecure ? "false" : "true");
        if (q.host || q.sni) f["obfs-host"] = q.host || q.sni;
        if (q.path) f["obfs-uri"] = q.path;
    } else if (type === "http" || type === "httpupgrade") {
        f.obfs = "http";
        if (q.host) f["obfs-host"] = q.host;
        if (q.path) f["obfs-uri"] = q.path;
    } else if (type === "tcp") {
        f.obfs = "over-tls";
        if (security === "tls" && !q.pbk) f["tls-verification"] = certValue(params, insecure ? "false" : "true");
        else if (security === "reality" && !q.pbk && !(buildNum() >= 891) && !(buildNum() < 821)) f["tls-verification"] = certValue(params, "true");
        if (q.host || q.sni || q.peer) f["obfs-host"] = q.host || q.sni || q.peer;
        if (q.path) f["obfs-uri"] = q.path;
    } else if (["grpc", "xhttp", "quic", "kcp", "mkcp", "h2", "http2"].indexOf(type) >= 0) {
        return failConvert(transportReason(type));
    } else {
        return failConvert("当前目标格式不支持此传输方式");
    }
    merge(f, commonFields(params));
    if (q.pbk && buildNum() >= 891) f["reality-base64-pubkey"] = q.pbk;
    else if (q.pbk && security !== "reality") f["reality-base64-pubkey"] = q.pbk;
    if (q.sid && (buildNum() >= 891 || security !== "reality")) f["reality-hex-shortid"] = q.sid;
    if (q.flow) f["vless-flow"] = q.flow;
    return nodeLine("vless", a.host, a.port, f, p.tag);
}
function convertTrojan(uri, params) {
    var p = splitURI(uri); if (!p) return null;
    var a = splitAuthority(p.rest), q = p.query;
    if (!a.hasAt) return failConvert("分享链接缺少有效的服务器、端口或认证");
    var f = {};
    if (a.userinfo) f.password = safeDecode(a.userinfo);
    if ((q.type || "").toLowerCase() === "ws" && (q.security || "").toLowerCase() === "tls") f.obfs = "wss";
    else f["over-tls"] = "true";
    merge(f, tlsFields(q, params, { hostField: false }));
    if ((q.type || "").toLowerCase() === "ws") {
        if (q.host) f["obfs-host"] = q.host;
        if (q.path) f["obfs-uri"] = q.path;
    } else if (q.sni || q.peer) f["tls-host"] = q.sni || q.peer;
    if (q.pbk) f["reality-base64-pubkey"] = q.pbk;
    if (q.sid) f["reality-hex-shortid"] = q.sid;
    merge(f, commonFields(params));
    var tport = a.port && /^\d+\.\d+$/.test(a.port) ? a.port.split(".")[0] : a.port;
    return nodeLine("trojan", a.host, tport, f, p.tag);
}
function convertAnyTLS(uri, params) {
    var p = splitURI(uri); if (!p) return null;
    var a = splitAuthority(p.rest);
    if (!a.hasAt) return failConvert("无法读取节点字段");
    var tag = p.tag;
    if (uri.indexOf("?") < 0 && p.hasTag) {
        a.port = (a.port === null ? "" : a.port) + "#" + (p.rawTag || "");
        var hashParts = uri.split("#");
        tag = safeDecode(hashParts[hashParts.length - 1] || "");
    } else if (p.hasTag && uri.indexOf("#") !== uri.lastIndexOf("#")) {
        var hp2 = uri.split("#");
        tag = safeDecode(hp2[hp2.length - 1] || "");
    }
    var f = {};
    if (a.userinfo) f.password = safeDecode(a.userinfo);
    f["over-tls"] = "true";
    var tf = tlsFields(p.query, params);
    f["tls-verification"] = tf["tls-verification"];
    f["udp-relay"] = udpParamValue(params, true);
    if (tf["tls-host"]) f["tls-host"] = tf["tls-host"];
    if (params.tfo === "1") f["fast-open"] = "true";
    return nodeLine("anytls", a.host, a.port, f, tag);
}
function convertHTTP(uri, params, socks) {
    var p = splitURI(uri); if (!p) return null;
    var a = splitAuthority(p.rest);
    var user = "", pass = "", hasPass = false;
    if (a.hasAt) {
        var ui = a.userinfo;
        if (ui.indexOf(":") < 0) {
            var dec = "";
            try { dec = b64decode(ui); } catch (e) { dec = ""; }
            if (dec.indexOf(":") >= 0) ui = dec;
            else return failConvert("HTTP(S) 链接未包含可识别的代理地址");
        }
        var ci = ui.indexOf(":");
        user = safeDecode(ui.slice(0, ci));
        pass = safeDecode(ui.slice(ci + 1)); hasPass = true;
        if (!user) return failConvert("HTTP(S) 链接未包含可识别的代理地址");
    }
    if (!a.host || a.host.indexOf("_") >= 0) return failConvert("HTTP(S) 链接未包含可识别的代理地址");
    if (a.port !== null && !validServerPort(a.port)) return failConvert("HTTP(S) 链接未包含可识别的代理地址");
    var f = {};
    if (user) f.username = user;
    if (hasPass && pass) f.password = pass;
    else if (hasPass) f.password = "";
    var tls = p.scheme === "https" || p.scheme === "ssocks";
    if (tls) { f["over-tls"] = "true"; merge(f, tlsFields(p.query, params)); if (p.scheme === "https") f.tls13 = "false"; }
    f["fast-open"] = params.tfo === "1" ? "true" : "false";
    var line = nodeLine(socks ? "socks5" : "http", a.host, a.port, f, p.tag);
    if (line && hasPass && !pass) line = line.indexOf(", over-tls=") >= 0 ? line.replace(", over-tls=", ", password=, over-tls=") : line.replace(", fast-open=", ", password=, fast-open=");
    return line;
}
function convertHY2(uri, params) {
    var p = splitURI(uri); if (!p) return null;
    var a = splitAuthority(p.rest), q = p.query;
    var portList = null;
    if (a.port && a.port.indexOf(",") >= 0) { portList = a.port; a.port = a.port.split(",")[0]; }
    if (!a.hasAt || !a.host || !a.userinfo) return failConvert("缺少服务器或认证密码");
    if (a.port === "") return failConvert(a.host.indexOf(":") >= 0 ? "服务器地址无效" : "缺少服务器或认证密码");
    if (!validServerHost(a.host)) return failConvert("服务器地址无效");
    if (a.port === null) a.port = "443";
    else if (!validServerPort(a.port)) return failConvert("端口超出有效范围");
    else a.port = String(Number(a.port));
    if (q.insecure === "") return failConvert("布尔参数无效");
    var pin = q.pinSHA256 || q["pin-sha256"];
    if (pin !== undefined && !/^[0-9a-fA-F]{64}$/.test(String(pin).replace(/:/g, ""))) return failConvert("SHA-256 指纹格式无效");
    var obfsKind = "";
    if (q.obfs === "gecko" || q["gecko-password"]) {
        if ((q["gecko-password"] || q["obfs-password"] || "").length < 4) return failConvert("Gecko 密钥缺失、少于 4 字节或无法安全表示");
        obfsKind = "gecko";
    } else if (q.obfs === "salamander") {
        if ((q["obfs-password"] || "").length < 4) return failConvert("Salamander 密钥缺失、少于 4 字节或无法安全表示");
        obfsKind = "salamander";
    } else if (q.obfs && q.obfs !== "none") return failConvert("不支持此 Hysteria2 混淆类型");
    var f = { password: safeDecode(a.userinfo) };
    merge(f, tlsFields(q, params));
    if (pin) {
        var nf = {};
        Object.keys(f).forEach(function (k) {
            nf[k] = k === "tls-verification" ? "true" : f[k];
            if (k === "tls-verification") nf["tls-cert-sha256"] = String(pin).replace(/:/g, "").toLowerCase();
        });
        if (!("tls-verification" in nf)) { nf["tls-verification"] = "true"; nf["tls-cert-sha256"] = String(pin).replace(/:/g, "").toLowerCase(); }
        f = nf;
    }
    f["udp-relay"] = udpParamValue(params, true);
    var down = q.down || q["download-bandwidth"] ? String(q.down || q["download-bandwidth"]).replace(/[^0-9.]/g, "") : "";
    var hopping = portList || q.mport || q["port-hopping"] || "";
    if (obfsKind === "salamander") f["salamander-password"] = q["obfs-password"] || "";
    if (down) f["download-bandwidth"] = down;
    if (hopping) f["port-hopping"] = hopping;
    if (q["hop-interval"] || q["port-hopping-interval"]) f["port-hopping-interval"] = q["hop-interval"] || q["port-hopping-interval"];
    if (obfsKind === "gecko") f["gecko-password"] = q["gecko-password"] || q["obfs-password"] || "";
    return nodeLine("hysteria2", a.host, a.port, f, String(p.tag).replace(/=/g, "＝"));
}
function convertURI(uri, params) {
    var scheme = (uri.match(/^([a-z0-9+.-]+):\/\//i) || [])[1];
    if (!scheme) return null;
    switch (scheme.toLowerCase()) {
        case "ss": return convertSS(uri, params);
        case "ssr": return convertSSR(uri, params);
        case "vmess": return convertVMess(uri, params);
        case "vless": return convertVLESS(uri, params);
        case "trojan": return convertTrojan(uri, params);
        case "anytls": return convertAnyTLS(uri, params);
        case "http": case "https": return convertHTTP(uri, params, false);
        case "socks": case "ssocks": return convertHTTP(uri, params, true);
        case "hysteria2": case "hy2": return convertHY2(uri, params);
        default: return null;
    }
}

function parseClashProxies(content) {
    var nodes = [], lines = content.split(/\r?\n/), inProxies = false, cur = null;
    function flush() { if (cur && cur.name) nodes.push(cur); cur = null; }
    lines.forEach(function (line) {
        if (/^proxies:\s*$/.test(line)) { inProxies = true; return; }
        if (inProxies && /^\S/.test(line)) { inProxies = false; flush(); }
        if (!inProxies) return;
        var item = line.match(/^\s*-\s*(.*)$/);
        if (item) {
            flush(); cur = {};
            if (item[1]) {
                var kv = item[1].match(/^([\w-]+):\s*(.*)$/);
                if (kv) cur[kv[1]] = stripQuotes(kv[2]);
            }
            return;
        }
        var m = line.match(/^\s+([\w-]+):\s*(.*)$/);
        if (m && cur) cur[m[1]] = stripQuotes(m[2]);
    });
    flush();
    return nodes;
}
function stripQuotes(v) {
    v = String(v).trim();
    if ((v[0] === '"' && v[v.length - 1] === '"') || (v[0] === "'" && v[v.length - 1] === "'")) return v.slice(1, -1);
    return v;
}
function transportReason(net) {
    var map = { grpc: "不支持 gRPC 传输", h2: "不支持 HTTP/2 传输", http2: "不支持 HTTP/2 传输", xhttp: "不支持 XHTTP 传输", quic: "不支持 QUIC 传输", kcp: "不支持 mKCP 传输", mkcp: "不支持 mKCP 传输" };
    return map[String(net || "").toLowerCase()] || "当前目标格式不支持此传输方式";
}
function clashToQX(n, params) {
    var type = (n.type || "").toLowerCase();
    var host = n.server, port = n.port, tag = n.name;
    if (!type) { clashToQX.reason = "缺少 Clash 节点类型"; return null; }
    if (!host) { clashToQX.reason = "服务器地址无效"; return null; }
    if (!port || !/^\d+$/.test(String(port)) || Number(port) < 1 || Number(port) > 65535) { clashToQX.reason = "端口超出有效范围"; return null; }
    var boolKeys = ["udp", "tfo", "tls", "skip-cert-verify", "udp-over-tcp", "fast-open"];
    for (var bi = 0; bi < boolKeys.length; bi++) {
        var bv = n[boolKeys[bi]];
        if (bv !== undefined && bv !== "true" && bv !== "false") { clashToQX.reason = "布尔参数无效"; return null; }
    }
    var pwVal = n.password !== undefined ? n.password : n.uuid;
    if (pwVal !== undefined && /[\u0000-\u001f\u007f]/.test(String(pwVal))) { clashToQX.reason = "认证密码缺失或无效"; return null; }
    var f = {};
    if (type === "ss") {
        f = { password: n.password, method: n.cipher };
        f["udp-relay"] = udpParamValue(params, n.udp === "true");
        f["udp-over-tcp"] = n["udp-over-tcp"] === "true" ? "true" : "false";
        f["fast-open"] = params.tfo === "1" ? "true" : "false";
        if (n.plugin === "obfs") { f.obfs = n["plugin-opts.mode"] || "http"; if (n["plugin-opts.host"]) f["obfs-host"] = n["plugin-opts.host"]; }
        if (n.plugin === "v2ray-plugin") {
            f.obfs = n["plugin-opts.tls"] === "true" ? "wss" : "ws";
            if (n["plugin-opts.host"]) f["obfs-host"] = n["plugin-opts.host"];
            if (n["plugin-opts.path"]) f["obfs-uri"] = n["plugin-opts.path"];
            if (f.obfs === "wss") f["tls-verification"] = certValue(params, n["skip-cert-verify"] === "true" ? "false" : "true");
        }
        return nodeLine("shadowsocks", host, port, f, tag);
    }
    if (type === "ssr") {
        f = { password: n.password, method: n.cipher };
        merge(f, commonFields(params, n.udp === "true"));
        if (n.protocol) f["ssr-protocol"] = n.protocol;
        if (n["protocol-param"]) f["ssr-protocol-param"] = n["protocol-param"];
        if (n.obfs) f.obfs = n.obfs;
        if (n["obfs-param"] && n.obfs && n.obfs !== "plain") f["obfs-host"] = n["obfs-param"];
        return nodeLine("shadowsocks", host, port, f, tag);
    }
    if (type === "vmess" || type === "vless") {
        f = { password: n.uuid, method: type === "vless" ? "none" : (n.cipher === "auto" ? "aes-128-gcm" : n.cipher || "aes-128-gcm") };
        merge(f, commonFields(params, n.udp === "true"));
        var reality = n["reality-opts.public-key"] || n["reality-opts.short-id"];
        var sni = n.servername || n.sni || "";
        var wsHost = n["ws-opts.headers.Host"] || n["ws-opts.host"] || "";
        if (n.network === "ws") {
            f.obfs = n.tls === "true" || reality ? "wss" : "ws";
            var clashVerification = null;
            if (f.obfs === "wss" && !reality) {
                if (sni && wsHost && sni.toLowerCase() !== wsHost.toLowerCase()) { clashToQX.reason = "当前目标格式无法分别保留 WebSocket Host 和 TLS 握手域名"; return null; }
                clashVerification = certValue(params, n["skip-cert-verify"] === "true" ? "false" : "true");
            }
            if (wsHost || sni) f["obfs-host"] = wsHost || sni;
            if (n["ws-opts.path"]) f["obfs-uri"] = n["ws-opts.path"];
            if (clashVerification !== null) f["tls-verification"] = clashVerification;
        } else if (n.network === "http") {
            f.obfs = "http";
            var httpHost = n["http-opts.headers.Host"] || "";
            if (httpHost) f["obfs-host"] = httpHost.split(",")[0];
            f["obfs-uri"] = (n["http-opts.path"] || "/").split(",")[0];
        } else if (n.network && n.network !== "tcp") {
            clashToQX.reason = transportReason(n.network);
            return null;
        } else if (n.tls === "true" || reality) {
            f.obfs = "over-tls";
            if (sni) f["obfs-host"] = sni;
            if (!reality) f["tls-verification"] = certValue(params, n["skip-cert-verify"] === "true" ? "false" : "true");
        }
        if (reality) {
            var pubkey = n["reality-opts.public-key"] || "", shortId = n["reality-opts.short-id"] || "";
            if (!(buildNum() >= 887)) { clashToQX.reason = "REALITY 需要 Quantumult X build 887+"; return null; }
            if (!/^[A-Za-z0-9_-]{43}=?$/.test(pubkey) || (shortId && !/^(?:[0-9a-fA-F]{2}){1,8}$/.test(shortId))) { clashToQX.reason = "Clash REALITY 公钥或 Short ID 格式无效"; return null; }
            if (n.flow) f["vless-flow"] = n.flow;
            f["reality-base64-pubkey"] = pubkey;
            if (shortId) f["reality-hex-shortid"] = shortId;
        } else if (n.flow) f["vless-flow"] = n.flow;
        return nodeLine(type, host, port, f, tag);
    }
    if (type === "trojan" || type === "anytls") {
        if (n.network && n.network !== "tcp" && n.network !== "ws") { clashToQX.reason = transportReason(n.network); return null; }
        if (type === "trojan" && n.network === "ws") {
            var twsHost = n["ws-opts.headers.Host"] || n["ws-opts.host"] || "";
            if (n.sni && twsHost && n.sni.toLowerCase() !== twsHost.toLowerCase()) { clashToQX.reason = "当前目标格式无法分别保留 WebSocket Host 和 TLS 握手域名"; return null; }
        }
        f = { password: n.password, "over-tls": "true" };
        merge(f, tlsFields({ sni: n.sni || "", "skip-cert-verify": n["skip-cert-verify"] }, params));
        if (n.alpn) {
            var alpnHex = n.alpn.split(",").map(function (a) { return alpnValue(a.trim()); }).join("");
            if (alpnHex) f["tls-alpn"] = alpnHex;
        }
        if (type === "trojan") f.tls13 = "false";
        if (type === "anytls") {
            var atf = { password: f.password, "over-tls": "true" };
            if (f["tls-host"]) atf["tls-host"] = f["tls-host"];
            atf["udp-relay"] = udpParamValue(params, true);
            atf["tls-verification"] = f["tls-verification"];
            if (params.tfo === "1") atf["fast-open"] = "true";
            f = atf;
        } else merge(f, commonFields(params, n.udp === "true"));
        return nodeLine(type, host, port, f, tag);
    }
    if (type === "http" || type === "socks5") {
        if (n.username) f.username = n.username;
        if (n.password) f.password = n.password;
        if (n.tls === "true") { f["over-tls"] = "true"; merge(f, tlsFields({ sni: n.sni || "", "skip-cert-verify": n["skip-cert-verify"] }, params)); }
        f["udp-relay"] = udpParamValue(params, false);
        return nodeLine(type, host, port, f, tag);
    }
    if (type === "hysteria2" || type === "hy2") {
        f = { password: n.password };
        merge(f, tlsFields({ sni: n.sni || "", "skip-cert-verify": n["skip-cert-verify"] }, params));
        f["udp-relay"] = udpParamValue(params, true);
        if (n.obfs === "salamander") { f["salamander-password"] = n["obfs-password"] || ""; if (f["salamander-password"].length < 4) return null; }
        else if (n.obfs === "gecko") { f["gecko-password"] = n["obfs-password"] || ""; if (f["gecko-password"].length < 4) return null; }
        else if (n.obfs) { f.obfs = n.obfs; if (n["obfs-password"]) f["obfs-password"] = n["obfs-password"]; }
        if (n.down) f["download-bandwidth"] = String(n.down).replace(/[^0-9.]/g, "");
        if (n.ports) f["port-hopping"] = n.ports;
        return nodeLine("hysteria2", host, port, f, tag);
    }
    return null;
}

function nodeTag(line) {
    var m = line.match(/,\s*tag=([^,]*)(?:,|\s*$)/);
    return m ? m[1] : "";
}
function setNodeTag(line, tag) {
    return line.replace(/,\s*tag=[^,]*/, ", tag=" + tag);
}
function applyNodeParams(line, params) {
    if (!line) return line;
    var nodeType = nodeTypeOf(line);
    var isHY2 = nodeType === "hysteria2";
    function setField(name, value) {
        var re = new RegExp("(,\\s*" + name + "=)[^,]*");
        if (re.test(line)) line = line.replace(re, "$1" + value);
        else line = line.replace(/, tag=/, ", " + name + "=" + value + ", tag=");
    }
    if (params.host && !isHY2) {
        var skull = params.host.indexOf("☠️") >= 0;
        var hostVal = skull ? params.host.split("☠️")[0] : params.host;
        if (/-host\s*=/.test(line)) {
            line = line.replace(/host\s*=[^,]*/, "host=" + hostVal);
            if (!params.cert) line = line.replace(/tls-verification=(?!true|false)[^,]*/, "tls-verification=true");
        }
        else if (skull && /over-tls\s*=\s*true/.test(line)) line = line.replace(/, tag=/, ", tls-host=" + hostVal + ", tag=");
        else if (skull && /obfs\s*=/.test(line)) line = line.replace(/, tag=/, ", obfs-host=" + hostVal + ", tag=");
    }
    if (gate(770) && (params.obfs === "vhttp" || params.obfs === "shttp") && /obfs\s*=\s*http(?=[,\s]|$)/.test(line))
        line = line.replace(/obfs\s*=\s*http/, "obfs=" + (params.obfs === "vhttp" ? "vmess-http" : "shadowsocks-http"));
    var tlsTransport = /over-tls\s*=\s*true|obfs\s*=\s*(wss|over-tls)/.test(line) || /^(trojan|anytls|hysteria2)\s*=/.test(line);
    if (params.tls13 === "1" && tlsTransport && /^(vmess|http)\s*=/.test(line)) {
        if (/tls13=/.test(line)) line = line.replace(/tls13=[^,]*/, "tls13=true");
        else line = line.replace(/, tag=/, ", tls13=true, tag=");
    }
    var certRaw = params.cert !== undefined ? params.cert : params["tls-verification"];
    if (certRaw !== undefined && String(certRaw).trim() !== "" && /tls-verification=/.test(line)) {
        var curVer = (line.match(/tls-verification=([^,]*)/) || [])[1] || "true";
        line = line.replace(/tls-verification=[^,]*/, "tls-verification=" + certValue(params, curVer));
    }
    if (params.udp !== undefined && params.udp !== "" && params.udp !== "0") {
        if (nodeType === "http" || nodeType === "socks5") setField("udp-relay", "false");
        else if (isHY2) { if (params.udp === "1" || params.udp === "-1") setField("udp-relay", params.udp === "1" ? "true" : "false"); }
        else setField("udp-relay", params.udp === "-1" ? "false" : "true");
    }
    if (!isHY2 && params.tfo !== undefined && params.tfo !== "" && params.tfo !== "0")
        setField("fast-open", params.tfo === "1" ? "true" : "false");
    if (gate(646) && tlsTransport && (params.csha || params.psha)) {
        var shaField = params.psha ? "tls-pubkey-sha256" : "tls-cert-sha256";
        var shaVal = String(params.psha || params.csha).replace(/[:\s]/g, "").toLowerCase();
        var certOff = certRaw !== undefined && String(certRaw).trim() !== "" && certValue(params, "true") === "false";
        if (isHY2) {
            if (!certOff && !/tls-(cert|pubkey)-sha256=/.test(line)) {
                if (/tls-verification=/.test(line))
                    line = line.replace(/tls-verification=[^,]*/, "tls-verification=true, " + shaField + "=" + shaVal);
                else line = line.replace(/, tag=/, ", tls-verification=true, " + shaField + "=" + shaVal + ", tag=");
            } else if (!certOff && /tls-verification=(?!true)[^,]*/.test(line) && /tls-(cert|pubkey)-sha256=/.test(line)) {
                line = line.replace(/tls-verification=[^,]*/, "tls-verification=true");
            }
        } else {
            if (params.csha && !/tls-cert-sha256=/.test(line)) line = line.replace(/, tag=/, ", tls-cert-sha256=" + String(params.csha).replace(/[:\s]/g, "").toLowerCase() + ", tag=");
            if (params.psha && !/tls-pubkey-sha256=/.test(line)) line = line.replace(/, tag=/, ", tls-pubkey-sha256=" + String(params.psha).replace(/[:\s]/g, "").toLowerCase() + ", tag=");
            if (/tls-verification=(?!true|false)[^,]*/.test(line)) line = line.replace(/tls-verification=[^,]*/, "tls-verification=true");
        }
    }
    if (!isHY2 && gate(712) && params.alpn && tlsTransport && !/reality-base64-pubkey=/.test(line)) {
        var hex = alpnValue(params.alpn);
        if (hex) {
            line = line.replace(/, tls-alpn=[^,]*/g, "");
            line = line.replace(/, tag=/, ", tls-alpn=" + hex + ", tag=");
        }
    }
    if (!isHY2 && gate(771) && params.tsession !== undefined && params.tsession !== "") {
        var extra = "";
        if (params.tsession === "0" || params.tsession === "2") extra += ", tls-no-session-ticket=true";
        if (params.tsession === "1" || params.tsession === "2") extra += ", tls-no-session-reuse=true";
        if (extra) line = line.replace(/, tag=/, extra + ", tag=");
    }
    return line;
}
function sortCompare(a, b) {
    var na = nodeTag(a).replace(/\$index\d?/g, "").trim(), nb = nodeTag(b).replace(/\$index\d?/g, "").trim();
    return na === nb ? 0 : na > nb ? 1 : -1;
}
function processNodes(lines, params, resourceTag) {
    parseNodes.rawCount = lines.filter(Boolean).length;
    parseNodes.counts = { filtered: 0, duplicates: 0, numbered: 0 };
    var beforeFilter = lines.filter(Boolean).length;
    var out = lines.filter(Boolean).map(function (l) { return applyNodeParams(l, params); });
    if (params.in) out = out.filter(function (l) { return keywordMatch(nodeTag(l), params.in, paramTerms(params, "in")); });
    if (params.out) out = out.filter(function (l) { return !keywordMatch(nodeTag(l), params.out, paramTerms(params, "out")); });
    try {
        if (params.regex) { var r1 = new RegExp(params.regex, "i"); out = out.filter(function (l) { return r1.test(l); }); }
    } catch (e) { params.__error = "regex 筛选正则无效，请检查参数。"; return []; }
    try {
        if (params.regout) { var r2 = new RegExp(params.regout, "i"); out = out.filter(function (l) { return !r2.test(l); }); }
    } catch (e) { params.__error = "regout 筛选正则无效，请检查参数。"; return []; }
    parseNodes.counts.filtered = beforeFilter - out.length;
    if (params.sfilter) {
        try { out = runUserScript(params.sfilter, out, "sfilter"); } catch (e) {
            notifyOnce("✅ 节点导入成功", /return|array/i.test(String(e && e.message)) ? "脚本筛选失败 | sfilter 需为每个节点返回布尔值或 0/1。" : "脚本筛选失败，请检查 sfilter 参数。");
        }
    }
    if (parseNodes.adjustments && parseNodes.adjustments.length)
        parseNodes.adjustments = parseNodes.adjustments.filter(function (a) { return !a.line || out.indexOf(applyNodeParams(a.line, params)) >= 0; });
    if (params.rrname) out = out.map(function (l) { return setNodeTag(l, applyRename(nodeTag(l), params.rrname)); });
    if (params.delreg) out = out.map(function (l) {
        try {
            var t0 = nodeTag(l), t1 = t0.replace(new RegExp(params.delreg, "gmi"), "");
            return setNodeTag(l, t1);
        } catch (e) { return l; }
    });
    if (params.srename) {
        try { out = runUserScript(params.srename, out, "srename"); } catch (e) {
            notifyOnce("⚠️ 节点处理需检查", /return|array/i.test(String(e && e.message)) ? "脚本重命名失败 | srename 需为每个节点返回一个名称。" : "脚本重命名失败，请检查 srename 参数。");
        }
    }
    if (params.replace) out = out.map(function (l) { return applyAssignments(l, params.replace, true, params.__replace); })
        .filter(function (l) { return l.trim() && /,?\s*tag=/.test(l); });
    if (params.rename) out = out.map(function (l) { var t = applyRename(nodeTag(l), params.rename); return setNodeTag(l, params.delreg ? t.replace(/^\s+/, "") : t); });
    if (params.emoji === "1" || params.emoji === "2" || params.emoji === "-1") out = out.map(function (l) {
        var tag = nodeTag(l);
        if (params.emoji === "-1") tag = stripFlags(tag);
        else tag = regionFlag(tag, params.emoji) + " " + stripFlags(tag);
        return setNodeTag(l, tag.replace(/ {2}/g, " ").trim());
    });
    if (params.suffix === "1" || params.suffix === "-1") out = out.map(function (l) {
        var type = nodeTypeOf(l);
        if (type === "shadowsocks" && /ssr-(protocol|origin)=/.test(l)) type = "shadowsocksr";
        var label = TYPE_LABELS[type] ? "「" + typeGlyph(TYPE_LABELS[type][0], "0", false) + "」" : "";
        if (!label) return l;
        if (params.suffix === "1") return type === "socks5" ? l : setNodeTag(l, nodeTag(l) + " " + label);
        return setNodeTag(l, " " + label + " " + nodeTag(l));
    });
    out = out.map(function (l) { return expandPlaceholders(l, l, 0, params, resourceTag); });
    if (params.sort === "x") {
        for (var i = out.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = out[i]; out[i] = out[j]; out[j] = t; }
    } else if (params.sort === "1") out.sort(sortCompare);
    else if (params.sort === "-1") out.sort(function (a, b) { return sortCompare(b, a); });
    else if (params.sort && params.sort !== "0") out = sortGrouped(out, params.sort, params.sortx);
    var seen = {}, nextSuffix = {}, result = [];
    out.forEach(function (line) {
        var tag = nodeTag(line);
        tag = tag.replace(/\$index([0-8])?/g, function (_, s) {
            var n = String(result.length + 1);
            return !s || s === "0" ? n : applyNpt(n, s);
        });
        if (!tag.trim()) tag = "";
        line = setNodeTag(line, tag);
        if (tag === "🏴‍☠️") {
            var hp2 = (line.split("=")[1] || "").split(",")[0].trim();
            tag = tag + " " + hp2;
            line = setNodeTag(line, tag);
        }
        if (!tag) {
            var hostPart = (line.split("=")[1] || "").split(",")[0].trim();
            var type2 = nodeTypeOf(line);
            if (type2 === "shadowsocks" && /ssr-(protocol|origin)=/.test(line)) type2 = "shadowsocksr";
            tag = "[" + type2 + "] " + hostPart;
            line = setNodeTag(line, tag);
        }
        tag = tag.replace(/\s+$/, "");
        if (params.cap === "1") tag = tag.toUpperCase();
        else if (params.cap === "-1") tag = tag.toLowerCase();
        else if (params.cap === "0") tag = tag.split(" ").map(function (w) { return w.slice(0, 1).toUpperCase() + w.slice(1).toLowerCase(); }).join(" ");
        if (params.ptn) tag = applyPtn(tag, params.ptn);
        if (params.npt) tag = applyNpt(tag, params.npt);
        var key = tag.trim();
        if (seen[key]) {
            if (params.del === "1") { parseNodes.counts.duplicates++; return; }
            parseNodes.counts.numbered++;
            var base = tag, next = nextSuffix[key] || 1;
            do { tag = base + " " + applyNpt(String(next++), "5") + " "; } while (seen[tag.trim()]);
            nextSuffix[key] = next;
        }
        seen[tag.trim()] = 1;
        line = setNodeTag(line, tag);
        if (params.checkurl) line = line + ", server_check_url=" + params.checkurl;
        if (params.uot === "1" && gate(665) && /^shadowsocks\s*=/.test(line)) {
            line = /udp-over-tcp\s*=\s*false/.test(line) ? line.replace(/udp-over-tcp\s*=\s*false/, "udp-over-tcp=true") : line + ", udp-over-tcp=true";
        }
        result.push(line.replace(", ssr-origin=true", ""));
    });
    return result;
}

function nodeGateSkip(line) {
    var type = nodeTypeOf(line), b = buildNum();
    if (type === "vless" && b < 821) return "需要 Quantumult X build 821+";
    if (type === "anytls" && b < 914) return "需要 Quantumult X build 914+";
    if (type === "hysteria2" && !(Number.isInteger(b) && b >= 965)) return "需要 Quantumult X build 965+";
    if (type === "mieru" && !(Number.isInteger(b) && b >= 968)) return "需要 Quantumult X build 968+";
    if (/gecko-password=/.test(line) && b < 969) return "Gecko 需要 build 969+";
    return null;
}
function protocolLabel(raw, line) {
    var m = String(raw || "").replace(/^[\s\ufeff]+/, "").match(/^([a-z0-9+.-]+):\/\//i) || String(raw || "").match(/^\s*-?\s*(?:name:[^\n]*\n\s*)?type:\s*([a-z0-9-]+)/im) || String(line || "").match(/^([a-z0-9]+)\s*=/i) || String(raw || "").match(/^[^=]+=\s*([a-z0-9-]+)\s*,/i);
    var k = m ? m[1].toLowerCase() : "";
    return PROTOCOL_LABELS[k] || (k ? k : "节点");
}
function inferNodeReason(raw) {
    var row = String(raw || "");
    var scheme = (row.match(/^([a-z0-9+.-]+):\/\//i) || [])[1];
    if (scheme) scheme = scheme.toLowerCase();
    if (scheme === "vmess") {
        try {
            var cfg = JSON.parse(b64decode(row.slice(8).split("#")[0].split("?")[0]));
            if (!cfg || !cfg.add || !cfg.port || !cfg.id) return "v2rayN VMess 节点字段或 UUID 无效";
            if (!/^\d+$/.test(String(cfg.port)) || Number(cfg.port) < 1 || Number(cfg.port) > 65535) return "端口超出有效范围";
            var scy = String(cfg.scy || "auto").toLowerCase();
            if (["auto", "", "none", "aes-128-gcm", "chacha20-poly1305", "chacha20-ietf-poly1305"].indexOf(scy) < 0) return "v2rayN VMess 加密方式无法等价转换";
            var net = String(cfg.net || "tcp").toLowerCase();
            if (net === "grpc") return "不支持 gRPC 传输";
            if (net === "kcp" || net === "mkcp") return "不支持 mKCP 传输";
            if (net === "h2" || net === "http2") return "不支持 HTTP/2 传输";
            if (net === "ws" && cfg.tls === "tls" && cfg.sni && cfg.host && String(cfg.sni).toLowerCase() !== String(cfg.host).toLowerCase())
                return "当前目标格式无法分别保留 WebSocket Host 和 TLS 握手域名";
            if (net !== "ws" && net !== "tcp" && net !== "none" && net !== "raw") return transportReason(net);
            if (cfg.tls === "tls" && cfg.type === "http") return "当前目标格式不支持此传输方式";
        } catch (e) { /* fallthrough */ }
    }
    if ((scheme === "vless" || scheme === "trojan") && /[?&]type=grpc/i.test(row)) return "不支持 gRPC 传输";
    if (scheme === "vless" && /[?&]security=reality/i.test(row)) return "当前目标格式无法分别保留 WebSocket Host 和 TLS 握手域名";
    if (scheme === "hysteria2" || scheme === "hy2") {
        if (/[?&]pinSHA256=/i.test(row)) return "SHA-256 指纹格式无效";
        if (/[?&]obfs=gecko/i.test(row)) return "Gecko 密钥缺失、少于 4 字节或无法安全表示";
        if (/[?&]obfs=salamander/i.test(row)) return "Salamander 密钥缺失、少于 4 字节或无法安全表示";
        var obfsM = row.match(/[?&]obfs=([^&#]+)/i);
        if (obfsM && !/^(salamander|gecko|none)$/i.test(obfsM[1])) return "不支持此 Hysteria2 混淆类型";
    }
    if (scheme === "mierus") return "mierus 仅支持含 profile 的单端口 TCP 节点";
    if (scheme === "mieru") return "mieru:// 是完整客户端配置，请使用可等价转换的 mierus:// 链接";
    if (UNSUPPORTED_SCHEMES[scheme]) return "Quantumult X 版本暂未支持此协议";
    return "无法读取节点字段";
}
function formatIssueGroups(issues, maxGroups) {
    var groups = [], byKey = {};
    issues.forEach(function (it) {
        var key = it.protocol + "\u0000" + it.reason;
        if (!byKey[key]) { byKey[key] = { protocol: it.protocol, reason: it.reason, rows: [] }; groups.push(byKey[key]); }
        byKey[key].rows.push(it.row);
    });

    var nums = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"];
    var example = 0;
    groups = groups.map(function (g, i) { return { g: g, i: i }; }).sort(function (a, b) {
        var tier = function (g) { return g.reason === "无法读取节点字段" ? 2 : g.reason === "HTTP(S) 链接未包含可识别的代理地址" ? 1 : 0; };
        return tier(a.g) - tier(b.g) || a.i - b.i;
    }).map(function (x) { return x.g; });
    var cap = maxGroups || 3;
    var hiddenRows = groups.slice(cap).reduce(function (sum, g) { return sum + g.rows.length; }, 0);
    var shownGroups = groups.slice(0, cap).map(function (g, gi) {
        var head = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣", "🔟"][gi] + " " + g.protocol + " ×" + g.rows.length + " | " + g.reason;
        var shown = g.rows.slice(0, 3).map(function (r) { return (nums[example++] || (example + ".")) + " " + r; });
        var out = [head].concat(shown);
        if (g.rows.length > 3) out.push("\u00a0------------------" + (g.rows.length - 3) + "条未展开------------------");
        return out.join("\n");
    });
    if (hiddenRows) shownGroups.push((hiddenRows >= 10 ? "\u00a0" : "\u00a0\u00a0") + "--------------其他原因" + hiddenRows + "条未展开--------------");
    return shownGroups.join("\n");
}
function clashSnippets(text) {
    var lines = String(text).split(/\r?\n/), out = [], cur = null, inProxies = false;
    lines.forEach(function (line) {
        if (/^proxies:\s*$/.test(line)) { inProxies = true; return; }
        if (inProxies && /^\S/.test(line)) inProxies = false;
        if (!inProxies) return;
        if (/^\s*-\s/.test(line) || /^\s*-\s*$/.test(line)) { if (cur) out.push(cur.join("\n")); cur = [line]; }
        else if (cur) cur.push(line);
    });
    if (cur) out.push(cur.join("\n"));
    return out;
}
function parseNodes(content, params, resourceTag) {
    var text = content;
    var lines = [];
    parseNodes.issues = [];
    parseNodes.adjustments = [];
    parseNodes.unsupported = parseNodes.issues;
    function keep(line, raw, meta) {
        meta = meta || {};
        if (!line) {
            var reason = meta.reason || lastConvertReason || inferNodeReason(raw);
            var rawScheme = (String(raw).trim().match(/^([a-z0-9+.-]+):\/\//i) || [])[1];
            if (rawScheme) {
                rawScheme = rawScheme.toLowerCase();
                var gb = buildNum();
                if ((rawScheme === "hysteria2" || rawScheme === "hy2") && !(Number.isInteger(gb) && gb >= 965)) reason = "需要 Quantumult X build 965+";
                else if ((rawScheme === "mieru" || rawScheme === "mierus") && !(Number.isInteger(gb) && gb >= 968)) reason = "需要 Quantumult X build 968+";
                else if (rawScheme === "vless" && gb < 821) reason = "需要 Quantumult X build 821+";
                else if (rawScheme === "anytls" && gb < 914) reason = "需要 Quantumult X build 914+";
                else if (/[?&]obfs=gecko/i.test(String(raw)) && gb < 969) reason = "Gecko 需要 build 969+";
            }
            var soft = !!meta.soft || /^(https?|socks5?|snell):\/\//i.test(String(raw).trim());
            parseNodes.issues.push({ protocol: meta.protocol || protocolLabel(raw), reason: reason, row: raw, soft: soft });
            return;
        }
        var skip = nodeGateSkip(line);
        if (skip) { parseNodes.issues.push({ protocol: protocolLabel(raw, line), reason: skip, row: raw }); return; }
        if (gate(646) && (params.csha || params.psha) && /over-tls\s*=\s*true|obfs\s*=\s*(wss|over-tls)|^(trojan|anytls|hysteria2)\s*=/.test(line)) {
            var shaBad = [params.csha, params.psha].some(function (v) { return v && !/^[0-9a-fA-F]{64}$/.test(String(v).replace(/[:\s]/g, "")); });
            if (shaBad) { parseNodes.issues.push({ protocol: protocolLabel(raw, line), reason: "SHA-256 指纹格式无效", row: raw }); return; }
            if (nodeTypeOf(line) !== "hysteria2") {
                var certRaw2 = params.cert !== undefined ? params.cert : params["tls-verification"];
                var verField = (line.match(/tls-verification=([^,]*)/) || [])[1];
                var effVer = certRaw2 !== undefined && String(certRaw2).trim() !== "" ? certValue(params, verField || "true") : verField;
                if (effVer === "false") { parseNodes.issues.push({ protocol: protocolLabel(raw, line), reason: "关闭证书验证会使 SHA-256 指纹失效", row: raw }); return; }
            }
        }
        if (/^vless:\/\//i.test(String(raw)) && /[?&]type=ws/i.test(raw) && /[?&]security=tls/i.test(raw)) {
            var qm = String(raw).split("?")[1] || "";
            var qq = parseQuery(qm.split("#")[0]);
            if (qq.host && qq.sni && qq.host.toLowerCase() !== qq.sni.toLowerCase() && !params.host)
                parseNodes.adjustments.push({ protocol: "VLESS", reason: "已按来源 WebSocket Host 导入，Quantumult X 同时用该域名发起 TLS 握手", row: raw, line: line });
        }
        lines.push(line);
    }
    var sip = parseSIP008(text, params);
    if (sip && sip.fatal) { parseNodes.fatalError = sip.fatal; return processNodes([], params, resourceTag); }
    if (sip) {
        sip.lines.forEach(function (l) { keep(l, l); });
        parseNodes.lastInfo = sip.info;
        if (!sip.lines.length && !parseNodes.issues.length) parseNodes.emptyOK = true;
        return processNodes(lines, params, resourceTag);
    }
    if (/^\s*[\[{]/.test(text)) {
        try {
            var jdata = JSON.parse(text);
            if (Array.isArray(jdata) && !jdata.length) { parseNodes.fatalError = "无法识别节点内容。请核对资源地址、返回格式和解析参数。"; return processNodes([], params, resourceTag); }
            if (jdata && typeof jdata === "object" && !Array.isArray(jdata) && (jdata.error || jdata.message) && !jdata.servers) {
                parseNodes.fatalError = "订阅返回错误信息。请检查订阅地址、服务状态或 User-Agent。";
                return processNodes([], params, resourceTag);
            }
        } catch (e) { /* not JSON */ }
    }
    var ssd = parseSSD(text, params);
    if (ssd) { ssd.forEach(function (l) { keep(l, l); }); return processNodes(lines, params, resourceTag); }
    var decoded = text;
    if (!/:\/\//.test(text) && /^[A-Za-z0-9+/=_\s-]+$/.test(text) && text.replace(/\s/g, "").length >= 8) {
        try {
            var d = b64decode(text);
            if (/:\/\//.test(d) || /^proxies:/m.test(d) || /^\s*[\[{]/.test(d) || /^(shadowsocks|vmess|vless|trojan|anytls|http|socks5|hysteria2|mieru)\s*=/m.test(d)) decoded = d;
        } catch (e) { /* keep */ }
    }
    /* v2rayN VMess JSON：单对象或数组 */
    if (/^\s*[\[{]/.test(decoded)) {
        try {
            var json = JSON.parse(decoded);
            var records = Array.isArray(json) ? json : [json];
            if (records.length && records.every(function (r) { return r && typeof r === "object" && "add" in r && "id" in r; })) {
                records.forEach(function (r) { lastConvertReason = null; keep(vmessRecordToQX(r, params), JSON.stringify(r)); });
                return processNodes(lines, params, resourceTag);
            }
        } catch (e) { /* not JSON */ }
    }
    if (params.type === "clash" && !/^proxies:/m.test(decoded) && !/^proxy-providers:/m.test(decoded)) {
        parseNodes.clashError = true;
        return processNodes([], params, resourceTag);
    }
    if (/^proxies:/m.test(decoded) || /^proxy-providers:/m.test(decoded)) {
        var yaml = parseYAML(decoded);
        var providers = yaml["proxy-providers"] || {};
        var pnames = Object.keys(providers);
        var selfUrl = String(parseNodes.resourceLink || "").split("#")[0];
        var providerUrls = pnames.map(function (k) { var v = providers[k] || {}; return v.url || ""; }).filter(function (u) { return /^https?:\/\//i.test(u) && u !== selfUrl; });
        var fileProviders = pnames.filter(function (k) { var v = providers[k] || {}; return v.type && v.type !== "http"; }).length;
        if (providerUrls.length) {
            var httpProviders = pnames.map(function (k) { return providers[k] || {}; }).filter(function (v) { return /^https?:\/\//i.test(v.url || ""); });
            var pres = { server_remote: httpProviders.map(function (v, i) {
                return v.url + ", opt-parser=true, tag=Clash 子订阅 " + (i + 1) + (v.interval ? ", update-interval=" + v.interval : "");
            }) };
            var providerBody = "1️⃣ 发现 " + providerUrls.length + " 个 Clash HTTP 子订阅。点按通知，在节点资源中确认添加。";
            if (fileProviders) providerBody += "\n2️⃣ Clash provider " + fileProviders + " 个未导入 | 需要手动导入 file 或未知类型。";
            notifyOnce((yaml.proxies && yaml.proxies.length) ? "✅ 节点导入成功" : "ℹ️ 暂无节点导入", providerBody, addResourceUrl(pres));
            parseNodes.providerGuide = true;
        } else if (fileProviders) notifyOnce("⚠️ 节点处理需检查", "Clash provider " + fileProviders + " 个未导入 | 需要手动导入 file 或未知类型。");
        else if (pnames.length) {
            if (!(yaml.proxies && yaml.proxies.length)) {
                parseNodes.fatalError = "Clash 资源没有可直接导入的节点。请查看解析通知。";
                parseNodes.fatalBody = "1️⃣ Clash provider " + pnames.length + " 个未导入 | HTTP 地址无效或指向当前资源。";
            } else notifyOnce("⚠️ 节点处理需检查", "Clash provider " + pnames.length + " 个未导入 | HTTP 地址无效或指向当前资源。");
        }
        var proxies = yaml.proxies || [];
        var snippets = clashSnippets(decoded);
        proxies.forEach(function (n, idx) {
            var flat = flattenClashNode(n);
            var rawRow = snippets[idx] || flat.name || flat.type || "clash";
            var label = PROTOCOL_LABELS[(flat.type || "").toLowerCase()] || flat.type || "节点";
            if ((flat.type || "").toLowerCase() === "mieru") {
                keep(nodeLine("mieru", flat.server, flat.port, { username: flat.username || "", password: flat.password || "", "udp-relay": flat.udp === "true" ? "true" : "false" }, flat.name), rawRow, { protocol: label });
                return;
            }
            if (UNSUPPORTED_SCHEMES[(flat.type || "").toLowerCase()]) { parseNodes.issues.push({ protocol: label, reason: "Quantumult X 版本暂未支持此协议", row: rawRow }); return; }
            clashToQX.reason = null;
            keep(clashToQX(flat, params), rawRow, { protocol: label, reason: clashToQX.reason || undefined });
        });
        return processNodes(lines, params, resourceTag);
    }
    var sections = extractConfigSections(decoded);
    var proxyRows = null;
    ["proxy", "proxies", "server"].forEach(function (k) { if (sections[k] && sections[k].some(function (r) { return r.trim(); })) proxyRows = sections[k]; });
    var rows = proxyRows || decoded.split(/\r?\n/);
    var loonConfig = false;
    if (proxyRows) {
        loonConfig = proxyRows.some(function (r) {
            var mm = String(r).trim().match(/^[^=]+?=\s*(.+)$/);
            if (!mm) return false;
            var pp = splitCSVRespectQuotes(mm[1]);
            var tt = (pp[0] || "").trim().toLowerCase();
            if (tt === "vless" || tt === "snell" || tt === "mieru") return true;
            return pp.length > 3 && pp[3].indexOf("=") < 0 &&
                ["shadowsocks", "ss", "vmess", "trojan", "hysteria2", "hy2", "anytls", "socks5", "http", "https"].indexOf(tt) >= 0;
        });
    }
    if (!proxyRows) {
        var candRows = rows.map(function (r) { return r.trim(); }).filter(function (r) { return r && r[0] !== "#" && r[0] !== ";"; });
        var schemeRows = candRows.filter(function (r) { return /^[a-z0-9+.-]+:\/\//i.test(r); });
        if (schemeRows.length && schemeRows.every(function (r) { return /^https?:\/\//i.test(r); }) &&
            !candRows.some(function (r) { return /^(shadowsocks|vmess|vless|trojan|anytls|http|socks5|hysteria2|mieru)\s*=/.test(r) || /^[^=]+=\s*(ss|shadowsocks|vmess|vless|trojan|anytls|https?|socks5|hysteria2|hy2|mieru)\s*,/i.test(r); }))
            parseNodes.httpOnly = true;
    }
    rows.forEach(function (rawRow) {
        var row = rawRow.trim();
        if (!row || row[0] === "#" || row[0] === ";") return;
        if (/^(shadowsocks|vmess|vless|trojan|anytls|http|socks5|hysteria2|mieru)\s*=/.test(row)) {
            if (!/(?:^|,)\s*tag=/.test(row)) { parseNodes.unrecognized = true; return; }
            if (/^(http|socks5)\s*=/.test(row) && !/udp-relay\s*=/.test(row))
                row = row.replace(/,\s*tag=/, ", udp-relay=false, tag=");
            keep(normalizeQXLine(row), row);
            return;
        }
        var scheme = (row.match(/^([a-z0-9+.-]+):\/\//i) || [])[1];
        if (scheme && scheme !== scheme.toLowerCase() && !/^(hy2|hysteria2|mieru|mierus|https?)$/i.test(scheme)) {
            parseNodes.issues.push({ protocol: protocolLabel(row), reason: "Quantumult X 版本暂未支持此协议", row: rawRow });
            return;
        }
        if (scheme && (scheme.toLowerCase() === "tuic" || scheme.toLowerCase() === "wireguard")) { parseNodes.issues.push({ protocol: PROTOCOL_LABELS[scheme.toLowerCase()], reason: "Quantumult X 版本暂未支持此协议", row: rawRow }); return; }
        if (scheme && (scheme.toLowerCase() === "mieru" || scheme.toLowerCase() === "mierus")) {
            lastConvertReason = null;
            keep(convertMieru(row, params), rawRow);
            return;
        }
        if (scheme) {
            if (scheme.toLowerCase() === "hysteria") { parseNodes.issues.push({ protocol: "Hysteria", reason: "Quantumult X 版本暂未支持此协议", row: rawRow }); return; }
            if (/^(ss|ssr|vmess|vless|trojan|anytls|https?|socks|ssocks|hysteria2|hy2|ssd)$/.test(scheme.toLowerCase())) {
                var convertedUri = null;
                lastConvertReason = null;
                try { convertedUri = convertURI(row, params); } catch (e) { convertedUri = null; }
                keep(convertedUri, rawRow);
            }
            else {
                parseNodes.unrecognized = true;
                parseNodes.issues.push({
                    protocol: scheme.toLowerCase() === "socks5" ? "SOCKS5" : "节点",
                    reason: "Quantumult X 版本暂未支持此协议", row: rawRow, soft: /^(socks5?|snell):\/\//i.test(row)
                });
            }
            return;
        }
        convertSurgeLine.reason = null;
        lastConvertReason = null;
        var named = parseNamedNodeLine(row, params, !!proxyRows, loonConfig);
        if (named && named.unsupported) {
            if (named.unsupported === "snell") parseNodes.issues.push({ protocol: "节点", reason: "无法等价转换此 Loon 节点协议", row: row });
            else parseNodes.issues.push({ protocol: PROTOCOL_LABELS[named.unsupported] || named.unsupported, reason: "Quantumult X 版本暂未支持此协议", row: row });
            return;
        }
        if (named) keep(named, row);
        else if (/^[^=]+=\s*(ssr|socks5|socks5-tls)\s*,/i.test(row)) parseNodes.unrecognized = true;
        else if (/^[^=]+=\s*(ss|shadowsocks|vmess|vless|trojan|anytls|https?|hysteria2|hy2|mieru)\s*,/i.test(row)) keep(null, row, { reason: convertSurgeLine.reason || undefined });
        else if (/^[^=]+=\s*[a-z0-9-]+\s*,/i.test(row)) parseNodes.unrecognized = true;
    });
    return processNodes(lines, params, resourceTag);
}

function processRules(content, params, isFilter, report) {
    report = report || { failures: [], warnings: [] };
    var hostnames = [], hnRows = 0, hnPrefix = "hostname=", hnAppend = false;
    var rawRows = content.split(/\r?\n/).map(function (r) { return r.trim(); }).filter(function (r) {
        return r && r[0] !== "#" && r[0] !== ";" && r.indexOf("//") !== 0;
    });
    var rows = [];
    rawRows.forEach(function (row) {
        var hn = row.match(/^(hostname\s*=\s*)(.*)$/i);
        if (hn) {
            hnRows++;
            if (hnRows === 1) hnPrefix = hn[1];
            if (/%(APPEND|INSERT)%/i.test(hn[2])) hnAppend = true;
            hn[2].replace(/%(APPEND|INSERT)%/gi, "").split(",").forEach(function (h) { h = h.trim(); if (h) hostnames.push(h); });
            return;
        }
        rows.push(row);
    });
    var hadHostnames = hnRows > 0;
    if (!isFilter) {
        var recognized = hadHostnames || rows.some(function (r) {
            var b = noteBody(r).replace(/^-/, "");
            return /^\S+\s+url\s+(reject|302|307|script-|request-|response-|echo-response|jsonjq)/.test(b) || !!convertURLRewriteRow(b) || isRuleRow(b);
        }) || rows.every(function (r) { return /^\[[^\]]+\]$/.test(noteBody(r).trim()); });
        var convertedRows = [];
        rows.forEach(function (row) {
            if (/^\[[^\]]+\]$/.test(noteBody(row).trim())) return;
            var bareReject = noteBody(row).match(/^(\S+)\s+reject$/);
            if (bareReject && recognized) { convertedRows.push(bareReject[1] + " url reject"); return; }
            var body = noteBody(row);
            var disabled = body[0] === "-";
            var core = disabled ? body.slice(1) : body;
            if (/^\S+\s+url\s+\S+/.test(core)) {
                if (/^\S+\s+url\s+(reject|302|307|script-|request-|response-|echo-response|jsonjq)/.test(core)) recognized = true;
                convertedRows.push(row);
                return;
            }
            var surge = convertURLRewriteRow(core);
            if (surge) { recognized = true; convertedRows.push(disabled ? "-" + surge : surge); return; }
            if (isRuleRow(core) || /^(AND|OR|NOT)[,\(]/i.test(core)) {
                var type = (core.split(",")[0] || "").trim().toUpperCase();
                var knownTypes = ["DOMAIN", "DOMAIN-SUFFIX", "DOMAIN-KEYWORD", "DOMAIN-WILDCARD", "HOST", "HOST-SUFFIX", "HOST-KEYWORD", "HOST-WILDCARD", "IP-CIDR", "IP-CIDR6", "IP6-CIDR", "GEOIP", "USER-AGENT", "IP-ASN", "URL-REGEX", "DOMAIN-REGEX", "FINAL", "DOMAIN-SET", "AND", "OR", "NOT"];
                if (knownTypes.indexOf(type) < 0) return;
                if (disabled) return;
                convertRuleRow.reason = null;
                var cv = convertRuleRow(row, params);
                if (cv) { recognized = true; cv.split("\n").forEach(function (x) { convertedRows.push(x); }); }
                else if (cv === null) report.failures.push({ row: row, reason: convertRuleRow.reason || "无法识别为分流规则、域名或 IP 地址" });
                return;
            }
        });
        rows = convertedRows;
        if (!recognized && rawRows.length) report.unrecognized = true;
    }
    if (params.inhn) hostnames = hostnames.filter(function (h) { return keywordMatch(h, params.inhn, paramTerms(params, "inhn"), true); });
    if (params.outhn) hostnames = hostnames.filter(function (h) { return !keywordMatch(h, params.outhn, paramTerms(params, "outhn"), true); });
    var beforeFilter = rows.filter(function (r) { return !isDisabledRow(r); }).length;
    var disabledRows = [];
    if (params.in || params.out) {
        rows = rows.filter(function (r) {
            var keep = (!params.in || keywordMatch(noteBody(r), params.in, paramTerms(params, "in"), isFilter)) && !(params.out && keywordMatch(noteBody(r), params.out, paramTerms(params, "out"), isFilter));
            if (!keep && params.hide !== undefined && params.hide !== "1")
                disabledRows.push(/ url /.test(r) ? r.replace(" url ", " - ") : "-" + r);
            return keep;
        });
    }
    if (params.regex) { var r1 = new RegExp(params.regex, "i"); rows = rows.filter(function (r) { return r1.test(noteBody(r)); }); hostnames = hostnames.filter(function (h) { return r1.test(h); }); }
    if (params.regout) { var r2 = new RegExp(params.regout, "i"); rows = rows.filter(function (r) { return !r2.test(noteBody(r)); }); hostnames = hostnames.filter(function (h) { return !r2.test(h); }); }
    rows = disabledRows.concat(rows);
    if (params.in || params.out || params.regex || params.regout)
        report.filtered = (report.filtered || 0) + Math.max(beforeFilter - rows.filter(function (r) { return !isDisabledRow(r); }).length, 0);
    if (params.replace) {
        rows = rows.map(function (r) { var np = splitNote(r); return joinNote(np.note, applyAssignments(np.body, params.replace, true, params.__replace)); });
        hostnames = hostnames.map(function (h) { return applyAssignments(h, params.replace, true, params.__replace); });
    }
    if (params.cdn) rows = rows.map(function (r) {
        return r.replace(/https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/([^/]+)\//g, "https://fastly.jsdelivr.net/gh/$1/$2@$3/");
    });
    if (isFilter) {
        rows = rows.filter(function (row) { if (/^(AND|OR|NOT)[,\(]/i.test(row.trim())) { notifyOnce("⚠️ 分流规则未导入", "复合规则暂不支持，已跳过\n" + row); return false; } return true; }).map(function (row) {
            var parts = row.split(",").map(function (s) { return s.trim(); });
            if (parts.length < 2) return row;
            parts[0] = parts[0].toLowerCase()
                .replace(/^domain-suffix$/, "host-suffix").replace(/^domain-keyword$/, "host-keyword")
                .replace(/^domain$/, "host").replace(/^ip-cidr6$/, "ip6-cidr");
            if (params.policy && parts.length >= 3) parts[2] = params.policy;
            else if (parts.length === 2 && !/^(final|match)$/.test(parts[0])) parts.push(params.policy || "Shawn");
            if (params.fcr === "1") parts.push("force-cellular");
            if (params.fcr === "2") parts.push("multi-interface");
            if (params.fcr === "3") parts.push("multi-interface-balance");
            if (params.via) parts.push("via-interface=" + (params.via === "0" ? "%TUN%" : params.via));
            return parts.join(", ");
        });
        rows = applyPset(rows, params);
    }
    var seen = {}, deduped = [];
    rows.forEach(function (r) { if (!seen[r]) { seen[r] = 1; deduped.push(r); } });
    report.deduped = (report.deduped || 0) + (rows.length - deduped.length);
    if (hadHostnames) {
        var hseen = {}, uniq = [];
        hostnames.forEach(function (h) { if (!hseen[h]) { hseen[h] = 1; uniq.push(h); } });
        var prefix = uniq.length && hnRows === 1 && !hnAppend && !params.inhn && !params.outhn && !params.regex && !params.regout && uniq.length === hostnames.length ? hnPrefix : "hostname=";
        var hnLine = prefix + uniq.join(", ");
        if (params.replace) hnLine = applyAssignments(hnLine, params.replace, true, params.__replace);
        deduped.push(hnLine);
    }
    return deduped;
}


/* ---- 长尾补齐：字形/占位符/脚本/排序分组 ---- */
function glyphLetter(ch, style) {
    var up = ch.toUpperCase(), lo = ch.toLowerCase(), code = up.charCodeAt(0) - 65;
    if (code < 0 || code > 25) return ch;
    switch (String(style)) {
        case "1": return String.fromCodePoint(0x1F170 + code);
        case "2": return String.fromCodePoint(0x1F130 + code);
        case "3": return String.fromCodePoint(0x1D400 + code);
        case "4": return lo === "i" ? "i" : lo === "t" ? "𝐭" : String.fromCodePoint(0x1D5EE + code);
        case "5": return up === "C" ? "ℂ" : up === "H" ? "ℍ" : up === "N" ? "ℕ" : up === "P" ? "ℙ" : up === "Q" ? "ℚ" : up === "R" ? "ℝ" : up === "Z" ? "ℤ" : String.fromCodePoint(0x1D538 + code);
        case "6": return String.fromCodePoint(0x1D552 + code);
        case "7": return SUPER_SMALL[lo] || ch;
        case "8": return SMALL_CAPS[lo] || ch;
        default: return ch;
    }
}
function glyphDigit(ch, style) {
    var d = ch.charCodeAt(0) - 48;
    if (d < 0 || d > 9) return ch;
    switch (String(style)) {
        case "1": return d === 0 ? "⓪" : String.fromCodePoint(0x2460 + d - 1);
        case "2": return d === 0 ? "⓪" : String.fromCodePoint(0x2776 + d - 1);
        case "3": return "⓪⓵⓶⓷⓸⓹⓺⓼⓻⓽"[d];
        case "4": return String.fromCodePoint(0x1D7D8 + d);
        case "5": return "⁰¹²³⁴⁵⁶⁷⁸⁹"[d];
        case "6": return "₀₁₂₃₄₅₆₇₈₉"[d];
        case "7": return String.fromCodePoint(0x1D7CE + d);
        case "8": return String.fromCodePoint(0x1D7F6 + d);
        default: return ch;
    }
}
function applyPtn(text, style) {
    if (String(style) === "0") return String(text).toLowerCase();
    if (!/^[1-8]$/.test(String(style))) return String(text);
    return String(text).toLowerCase().replace(/[a-z]/g, function (c) { return glyphLetter(c, style); });
}
function applyNpt(text, style) { return String(text).replace(/[0-9]/g, function (c) { return glyphDigit(c, style); }); }
function nodeTypeOf(line) { var m = String(line).match(/^([a-z0-9]+)\s*=/i); return m ? m[1].toLowerCase() : ""; }
function typeGlyph(label, style, short) {
    var text = label.toLowerCase();
    function map(fn) { return text.split("").map(fn).join(""); }
    switch (String(style)) {
        case "0": return map(function (c) { return /[0-9]/.test(c) ? String.fromCodePoint(0x1D7CE + Number(c)) : String.fromCodePoint(0x1D41A + c.charCodeAt(0) - 97); });
        case "1": return map(function (c) { return /[0-9]/.test(c) ? String.fromCodePoint(0x1D7CE + Number(c)) : String.fromCodePoint(0x1D400 + c.charCodeAt(0) - 97); });
        case "2": return map(function (c) { return /[0-9]/.test(c) ? "⓪❶❷❸❹❺❻❼❽❾"[Number(c)] : String.fromCodePoint(0x1F150 + c.charCodeAt(0) - 97); });
        case "3": return map(function (c) { return /[0-9]/.test(c) ? c : String.fromCodePoint(0x1F170 + c.charCodeAt(0) - 97); });
        case "4": return map(function (c) { return /[0-9]/.test(c) ? "⓪①②③④⑤⑥⑦⑧⑨"[Number(c)] : String.fromCodePoint(0x24D0 + c.charCodeAt(0) - 97); });
        case "5": return map(function (c) { return /[0-9]/.test(c) ? c : String.fromCodePoint(0x1F130 + c.charCodeAt(0) - 97); });
        case "6": return map(function (c, i) {
            if (/[0-9]/.test(c)) return String.fromCodePoint(0x1D7D8 + Number(c));
            if (i === 0 || short) return glyphLetter(c, "5");
            return String.fromCodePoint(0x1D552 + c.charCodeAt(0) - 97);
        });
        case "7": return map(function (c) { return /[0-9]/.test(c) ? "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)] : (SUPER_SMALL[c] || c); });
        case "8": return label === "anytls" && !short ? "𝖠𝖭𝖸𝖳𝖫𝖲" : text.toUpperCase();
        case "u": return map(function (c) { return c === "v" ? "ⱽ" : (SMALL_CAPS[c] || c.toUpperCase()); });
        default: return text.toUpperCase();
    }
}
function expandPlaceholders(text, line, index, params, resourceTag) {
    var type = nodeTypeOf(line);
    if (type === "shadowsocks" && /ssr-(protocol|origin)=/.test(line)) type = "shadowsocksr";
    var labels = TYPE_LABELS[type] || [type, type.toUpperCase()];
    var out = String(text);
    out = out.replace(/\$type([0-8])s(?![a-zA-Z0-9])/g, function (_, s) { return typeGlyph(labels[1], s, true); });
    out = out.replace(/\$types(?![a-zA-Z0-9])/g, typeGlyph(labels[1], "8", true));
    out = out.replace(/\$typeu(?![a-zA-Z0-9])/g, typeGlyph(labels[1], "u", true));
    out = out.replace(/\$type([0-8])(?![a-zA-Z0-9])/g, function (_, s) { return typeGlyph(labels[0], s, false); });
    out = out.replace(/\$type(?![a-zA-Z0-9])/g, typeGlyph(labels[0], "8", false));
    out = out.replace(/\$emoji([12])?/g, function (_, s) { return regionFlag(nodeTag(out), s || "2"); });
    out = out.replace(/\$tag([0-8])([0-8])?/g, function (_, a, b) {
        var t = resourceTag || "";
        if (a === "0" && !b) return t;
        var r = a === "0" ? t : applyPtn(t, a);
        return b && b !== "0" ? applyNpt(r, b) : r;
    });
    out = out.replace(/\$tag(?![0-9a-zA-Z])/g, resourceTag || "");
    return out;
}
function runUserScript(encoded, servers, kind) {
    var code = b64decode(encoded);
    var names = servers.map(function (l) { return nodeTag(l); });
    var types = servers.map(function (l) { return nodeTypeOf(l) || "unknown"; });
    var nodes = { names: names, types: types };
    var tools = {
        filter: function (list) {
            var regs = Array.prototype.slice.call(arguments, 1);
            return list.map(function (n) { return regs.some(function (r) { return r.test(n); }); });
        },
        rename: {
            replace: function (list, re, to) { return list.map(function (n) { return n.replace(re, to); }); },
            delete: function (list) {
                var regs = Array.prototype.slice.call(arguments, 1);
                return list.map(function (n) { regs.forEach(function (r) { n = n.replace(new RegExp(r.source, "g"), ""); }); return n; });
            },
            trim: function (list) { return list.map(function (n) { return n.trim().replace(/\s{2,}/g, " "); }); }
        },
        getNodeInfo: function () { return nodes; }
    };
    var dollar = kind === "srename" ? tools.rename : tools;
    var fn = new Function("nodes", "$", "AND", "OR", "NOT",
        code + "\n;return typeof " + (kind === "srename" ? "rename" : "filter") + " === 'function' ? " + (kind === "srename" ? "rename" : "filter") + "(nodes) : undefined;");
    var AND = function () { var a = arguments; return names.map(function (_, i) { return Array.prototype.every.call(a, function (x) { return x[i]; }); }); };
    var OR = function () { var a = arguments; return names.map(function (_, i) { return Array.prototype.some.call(a, function (x) { return x[i]; }); }); };
    var NOT = function (a) { return a.map(function (x) { return !x; }); };
    var out = fn(nodes, dollar, AND, OR, NOT);
    if (!Array.isArray(out) || out.length !== servers.length) throw new Error("script must return array for each node");
    if (kind === "sfilter") return servers.filter(function (_, i) { return !!out[i]; });
    return servers.map(function (l, i) { return setNodeTag(l, String(out[i])); });
}
function sortGrouped(lines, expr, sortx) {
    var lt = expr.indexOf("<") >= 0;
    var keys = expr.split(lt ? "<" : ">");
    var regs = keys.map(function (k) { try { return new RegExp(k, "i"); } catch (e) { return null; } });
    var groups = keys.map(function () { return []; });
    var unmatched = [];
    lines.forEach(function (line) {
        for (var i = 0; i < regs.length; i++) {
            if (regs[i] && regs[i].test(line)) { groups[i].push(line); return; }
        }
        unmatched.push(line);
    });
    if (sortx === "1") groups.forEach(function (g) { g.sort(sortCompare); });
    if (sortx === "-1") groups.forEach(function (g) { g.sort(function (a, b) { return sortCompare(b, a); }); });
    var out = [];
    if (!lt) {
        groups.forEach(function (g) { out = out.concat(g); });
        out = out.concat(unmatched.sort(sortCompare));
    } else {
        unmatched.sort(function (a, b) { return sortCompare(b, a); });
        out = out.concat(unmatched);
        for (var i = groups.length - 1; i >= 0; i--) out = out.concat(groups[i]);
    }
    return out;
}

/* ---- YAML 子集解析（锚点/合并键/flow/嵌套） ---- */
function parseYAML(text) {
    var anchors = {};
    var lines = String(text).split(/\r?\n/).map(function (l) { return l.replace(/\t/g, "  "); })
        .filter(function (l) { return l.trim() && !/^\s*#/.test(l) && l.trim() !== "---"; });
    var pos = 0;
    function indentOf(l) { return l.match(/^ */)[0].length; }
    function scalar(v) {
        v = String(v).trim();
        if (v[0] !== '"' && v[0] !== "'") v = v.replace(/\s+#.*$/, "");
        if (v === "" || v === "~" || v === "null") return null;
        if (v === "true") return true;
        if (v === "false") return false;
        if (/^-?\d+$/.test(v)) return Number(v);
        if (/^-?\d+\.\d+$/.test(v)) return Number(v);
        if ((v[0] === '"' && v[v.length - 1] === '"') || (v[0] === "'" && v[v.length - 1] === "'")) {
            try { return v[0] === '"' ? JSON.parse(v) : v.slice(1, -1).replace(/''/g, "'"); } catch (e) { return v.slice(1, -1); }
        }
        if (v[0] === "*") return anchors[v.slice(1)];
        return v;
    }
    function flow(v) {
        v = String(v).trim();
        if (v[0] === "{") {
            var obj = {}, inner = v.slice(1, v.lastIndexOf("}"));
            splitFlow(inner).forEach(function (pair) {
                var i = pair.indexOf(":");
                if (i > 0) obj[pair.slice(0, i).trim()] = flow(pair.slice(i + 1));
            });
            return obj;
        }
        if (v[0] === "[") return splitFlow(v.slice(1, v.lastIndexOf("]"))).filter(Boolean).map(flow);
        return scalar(v);
    }
    function splitFlow(s) {
        var parts = [], depth = 0, quote = "", cur = "";
        for (var i = 0; i < s.length; i++) {
            var c = s[i];
            if (quote) { cur += c; if (c === quote) quote = ""; continue; }
            if (c === '"' || c === "'") { quote = c; cur += c; continue; }
            if (c === "{" || c === "[") depth++;
            if (c === "}" || c === "]") depth--;
            if (c === "," && depth === 0) { parts.push(cur); cur = ""; continue; }
            cur += c;
        }
        if (cur.trim()) parts.push(cur);
        return parts;
    }
    function parseBlock(minIndent) {
        if (pos >= lines.length) return null;
        var ind = indentOf(lines[pos]);
        if (ind < minIndent) return null;
        if (/^\s*-\s/.test(lines[pos]) || /^\s*-\s*$/.test(lines[pos])) {
            var arr = [];
            while (pos < lines.length && indentOf(lines[pos]) === ind && /^\s*-(\s|$)/.test(lines[pos])) {
                var rest = lines[pos].replace(/^\s*-\s?/, "");
                var anchorM = rest.match(/^&([\w-]+)\s*(.*)$/);
                var anchorName = null;
                if (anchorM) { anchorName = anchorM[1]; rest = anchorM[2]; }
                if (!rest) { pos++; var item = parseBlock(ind + 1); arr.push(item); if (anchorName) anchors[anchorName] = item; }
                else if (/^[\w'"<][^:]*:/.test(rest) && rest[0] !== "{" && rest[0] !== "[") {
                    lines[pos] = " ".repeat(ind + 2) + rest;
                    var objItem = parseBlock(ind + 2);
                    arr.push(objItem); if (anchorName) anchors[anchorName] = objItem;
                } else { var flowItem = flow(rest); arr.push(flowItem); if (anchorName) anchors[anchorName] = flowItem; pos++; }
            }
            return arr;
        }
        var obj = {};
        while (pos < lines.length && indentOf(lines[pos]) === ind && !/^\s*-(\s|$)/.test(lines[pos])) {
            var m = lines[pos].trim().match(/^([^:]+):\s*(.*)$/);
            if (!m) { pos++; continue; }
            var key = stripQuotes(m[1].trim()), val = m[2];
            pos++;
            var am = val.match(/^&([\w-]+)\s*(.*)$/);
            var an = null;
            if (am) { an = am[1]; val = am[2]; }
            var parsed;
            if (/^[|>][+-]?\d*$/.test(val)) {
                var blockLines = [];
                while (pos < lines.length && indentOf(lines[pos]) > ind) { blockLines.push(lines[pos].trim()); pos++; }
                parsed = blockLines.join(val[0] === ">" ? " " : "\n").trim();
            }
            else if (val === "") parsed = pos < lines.length && indentOf(lines[pos]) > ind ? parseBlock(ind + 1) : null;
            else parsed = flow(val);
            if (an) anchors[an] = parsed;
            if (key === "<<" && parsed && typeof parsed === "object") {
                Object.keys(parsed).forEach(function (k) { if (!(k in obj)) obj[k] = parsed[k]; });
            } else obj[key] = parsed;
        }
        return obj;
    }
    return parseBlock(0) || {};
}
function flattenClashNode(n) {
    var out = {};
    Object.keys(n || {}).forEach(function (k) {
        var v = n[k];
        if (v && typeof v === "object" && !Array.isArray(v)) {
            Object.keys(v).forEach(function (k2) {
                var v2 = v[k2];
                if (v2 && typeof v2 === "object" && !Array.isArray(v2)) {
                    Object.keys(v2).forEach(function (k3) { out[k + "." + k2 + "." + k3] = String(v2[k3]); });
                } else out[k + "." + k2] = String(v2);
            });
        } else out[k] = Array.isArray(v) ? v.join(",") : String(v);
    });
    if (out["ws-opts.headers.Host"]) out["ws-opts.host"] = out["ws-opts.headers.Host"];
    return out;
}

/* ---- Surge / Loon / Shadowrocket 节点行与完整配置 ---- */
function normalizeQXLine(row) {
    var parts = splitCSVRespectQuotes(row), tagIdx = -1;
    parts.forEach(function (p, i) { if (/^tag=/.test(p)) tagIdx = i; });
    if (tagIdx >= 0 && tagIdx !== parts.length - 1) parts.push(parts.splice(tagIdx, 1)[0]);
    return parts.join(", ").replace(/method=chacha20-poly1305(?=,)/, "method=chacha20-ietf-poly1305");
}
function splitCSVRespectQuotes(s) {
    var parts = [], quote = "", cur = "";
    for (var i = 0; i < s.length; i++) {
        var c = s[i];
        if (quote) { cur += c; if (c === quote) quote = ""; continue; }
        if (c === '"' || c === "'") { quote = c; cur += c; continue; }
        if (c === ",") { parts.push(cur.trim()); cur = ""; continue; }
        cur += c;
    }
    if (cur.trim()) parts.push(cur.trim());
    return parts;
}
function kvOptions(parts) {
    var o = {};
    parts.forEach(function (p) {
        var i = p.indexOf("=");
        if (i > 0) o[p.slice(0, i).trim().toLowerCase()] = stripQuotes(p.slice(i + 1).trim());
    });
    return o;
}
function boolOpt(v, dflt) { return v === undefined ? dflt : /^(true|1|yes)$/i.test(v); }
function convertSurgeLine(name, type, host, port, o, params) {
    type = type.toLowerCase();
    var f = {}, qxType = null;
    var udp = boolOpt(o["udp-relay"] !== undefined ? o["udp-relay"] : o.udp, undefined), tfo = boolOpt(o.__loon ? (o["fast-open"] || o.tfo) : o.tfo, undefined);
    function finish(t) {
        if (o.__loon) {
            if (udp !== undefined) f["udp-relay"] = params.udp === "1" ? "true" : params.udp === "-1" ? "false" : (udp ? "true" : "false");
            else if (params.udp === "1") f["udp-relay"] = "true"; else if (params.udp === "-1") f["udp-relay"] = "false";
            if (tfo !== undefined) f["fast-open"] = tfo ? "true" : "false";
            return nodeLine(t, host, port, f, name);
        }
        f["fast-open"] = params.tfo === "1" ? "true" : params.tfo === "-1" ? "false" : (tfo !== undefined ? (tfo ? "true" : "false") : "false");
        if (params.udp === "1") f["udp-relay"] = "true"; else if (params.udp === "-1") f["udp-relay"] = "false";
        else if (udp !== undefined) f["udp-relay"] = udp ? "true" : "false";
        else if (t !== "vmess" && t !== "vless") f["udp-relay"] = "false";
        return nodeLine(t, " " + host, port, f, name);
    }
    function tls(sni) {
        f["over-tls"] = "true";
        if (sni) f["tls-host"] = sni;
        f["tls-verification"] = certValue(params, boolOpt(o["skip-cert-verify"], false) ? "false" : "true");
    }
    if (type === "ss" || type === "shadowsocks") {
        if (!o.__loon && !o["encrypt-method"]) { convertSurgeLine.reason = "无法读取节点字段"; return null; }
        f.method = o["encrypt-method"] || o.method || "aes-256-gcm";
        f.password = o.password || "";
        if (o.obfs) { f.obfs = o.obfs; if (o["obfs-host"]) f["obfs-host"] = o["obfs-host"]; if (o["obfs-uri"] && o["obfs-uri"] !== "/") f["obfs-uri"] = o["obfs-uri"]; }
        return finish("shadowsocks");
    }
    if (type === "vmess" || type === "vless") {
        f.password = o.username || o.uuid || "";
        f.method = type === "vless" ? "none" : (o["encrypt-method"] || "aes-128-gcm");
        var ws = boolOpt(o.ws, false);
        if (ws) {
            f.obfs = boolOpt(o.tls, false) ? "wss" : "ws";
            if (f.obfs === "wss" && !o.__loon) {
                f.tls13 = "false";
                f["tls-verification"] = certValue(params, boolOpt(o["skip-cert-verify"], false) ? "false" : "true");
            }
            if (o["ws-path"]) f["obfs-uri"] = o["ws-path"];
            var wh = (o["ws-headers"] || "").match(/Host\s*:\s*([^,;]+)/i);
            if (wh) f["obfs-host"] = wh[1].trim();
            if (f.obfs === "wss" && o.__loon) { f["tls-verification"] = boolOpt(o["skip-cert-verify"], false) ? "false" : "true"; }
        } else if (boolOpt(o.tls, false)) {
            if (type === "vless" && !o.__loon) { convertSurgeLine.reason = "Loon TLS 字段要求启用 TLS"; return null; }
            if (o.__loon) {
                f.obfs = "over-tls";
                f["tls-verification"] = certValue(params, boolOpt(o["skip-cert-verify"], false) ? "false" : "true");
                if (o.sni || o["tls-host"]) f["obfs-host"] = o.sni || o["tls-host"];
            } else tls(o.sni || o["tls-host"]);
        }
        if (o.__loon) {
            var lf = {};
            if (f.obfs) lf.obfs = f.obfs;
            if (f["tls-verification"]) lf["tls-verification"] = f["tls-verification"];
            if (f["obfs-host"]) lf["obfs-host"] = f["obfs-host"];
            if (f["obfs-uri"]) lf["obfs-uri"] = f["obfs-uri"];
            lf.method = f.method;
            lf.password = f.password;
            if (udp !== undefined) lf["udp-relay"] = udp ? "true" : "false";
            if (tfo !== undefined) lf["fast-open"] = tfo ? "true" : "false";
            return nodeLine(type, host, port, lf, name);
        }
        return finish(type);
    }
    if (type === "trojan") {
        f.password = o.password || "";
        if (o.__loon) {
            var tf2 = { "over-tls": "true", "tls-verification": certValue(params, boolOpt(o["skip-cert-verify"], false) ? "false" : "true") };
            if (o.sni) tf2["tls-host"] = o.sni;
            tf2.password = f.password;
            if (udp !== undefined) tf2["udp-relay"] = udpParamValue(params, udp);
            return nodeLine("trojan", host, port, tf2, name);
        }
        f["over-tls"] = "true";
        f["fast-open"] = params.tfo === "1" ? "true" : "false";
        f.tls13 = "false";
        if (o.sni) f["tls-host"] = o.sni;
        f["tls-verification"] = certValue(params, boolOpt(o["skip-cert-verify"], false) ? "false" : "true");
        if (params.udp === "1") f["udp-relay"] = "true";
        else if (udp !== undefined) f["udp-relay"] = udp ? "true" : "false";
        return nodeLine("trojan", " " + host, port, f, name);
    }
    if (type === "anytls") {
        f.password = o.password || "";
        if (o.__loon) {
            var af = { "over-tls": "true", "tls-verification": certValue(params, boolOpt(o["skip-cert-verify"], false) ? "false" : "true") };
            if (o.sni) af["tls-host"] = o.sni;
            af.password = f.password;
            if (udp !== undefined) af["udp-relay"] = params.udp === "1" ? "true" : params.udp === "-1" ? "false" : (udp ? "true" : "false");
            else if (params.udp === "1") af["udp-relay"] = "true"; else if (params.udp === "-1") af["udp-relay"] = "false";
            if (tfo !== undefined) af["fast-open"] = tfo ? "true" : "false";
            return nodeLine("anytls", host, port, af, name);
        }
        f["over-tls"] = "true";
        f["tls-verification"] = certValue(params, boolOpt(o["skip-cert-verify"], false) ? "false" : "true");
        if (o.sni) f["tls-host"] = o.sni;
        f["udp-relay"] = udpParamValue(params, true);
        return nodeLine("anytls", " " + host, port, f, name);
    }
    if (type === "http" || type === "https" || type === "socks5" || type === "socks5-tls") {
        if (o.username) f.username = o.username;
        if (o.password) f.password = o.password;
        var isTls = type === "https" || type === "socks5-tls" || boolOpt(o.tls, false);
        qxType = type.indexOf("socks") === 0 ? "socks5" : "http";
        if (o.__loon) {
            if (isTls) {
                f["tls-verification"] = certValue(params, boolOpt(o["skip-cert-verify"], false) ? "false" : "true");
                f["over-tls"] = "true";
                if (o.sni) f["tls-host"] = o.sni;
            }
            return finish(qxType);
        }
        if (isTls) { f["over-tls"] = "true"; if (o.sni) f["tls-host"] = o.sni; f["tls-verification"] = boolOpt(o["skip-cert-verify"], false) ? "false" : "true"; f.tls13 = "false"; }
        else f["over-tls"] = "false";
        return finish(qxType);
    }
    if (type === "hysteria2" || type === "hy2") {
        f.password = o.password || "";
        if (o.sni) f["tls-host"] = o.sni;
        f["tls-verification"] = boolOpt(o["skip-cert-verify"], false) ? "false" : "true";
        f["udp-relay"] = "true";
        if (o["download-bandwidth"]) f["download-bandwidth"] = o["download-bandwidth"];
        if (o["upload-bandwidth"]) f["upload-bandwidth"] = o["upload-bandwidth"];
        if (o["port-hopping"]) f["port-hopping"] = o["port-hopping"];
        if (o.obfs) { f.obfs = o.obfs; if (o["obfs-password"]) f["obfs-password"] = o["obfs-password"]; }
        return nodeLine("hysteria2", host, port, f, name);
    }
    if (type === "mieru") {
        f.username = o.username || ""; f.password = o.password || ""; f["udp-relay"] = "false";
        return nodeLine("mieru", host, port, f, name);
    }
    return null;
}
function parseNamedNodeLine(row, params, configMode, loonConfig) {
    var m = row.match(/^([^=]+?)\s*=\s*(.+)$/);
    if (!m) return null;
    var name = m[1].trim();
    var parts = splitCSVRespectQuotes(m[2]);
    var type = (parts[0] || "").trim().toLowerCase();
    var known = ["ss", "shadowsocks", "vmess", "vless", "trojan", "anytls", "http", "https", "socks5", "socks5-tls", "hysteria2", "hy2", "mieru", "tuic", "wireguard", "snell"];
    if (known.indexOf(type) < 0) return null;
    if (type === "tuic" || type === "wireguard" || type === "snell") {
        if (parts.length < 2) return null;
        return { unsupported: type, raw: row };
    }
    if (parts.length < 3) return null;
    var host = parts[1].trim(), port = parts[2].trim();
    var rest = parts.slice(3);
    var o = kvOptions(rest);
    /* Loon positional: cipher,"password" */
    if ((type === "shadowsocks" || type === "ss") && rest.length && rest[0].indexOf("=") < 0) {
        o.__loon = 1;
        o.method = rest[0].trim();
        if (rest[1]) o.password = stripQuotes(rest[1].trim());
        o = merge(o, kvOptions(rest.slice(2)));
        if (o.udp !== undefined) o["udp-relay"] = o.udp;
        if (o["fast-open"] === undefined && o.tfo !== undefined) o["fast-open"] = o.tfo;
        if (o.obfs === undefined && o["obfs-name"]) o.obfs = o["obfs-name"];
        if (o["obfs-host"] === undefined && o["obfs-host"]) o["obfs-host"] = o["obfs-host"];
    }
    if ((type === "vmess" || type === "vless") && rest.length && rest[0].indexOf("=") < 0) {
        o.__loon = 1;
        if (type === "vless") {
            o.username = stripQuotes(rest[0].trim());
            o = merge(o, kvOptions(rest.slice(1)));
        } else {
            o["encrypt-method"] = rest[0].trim() === "auto" ? "aes-128-gcm" : rest[0].trim();
            if (rest[1]) o.username = stripQuotes(rest[1].trim());
            o = merge(o, kvOptions(rest.slice(2)));
        }
        if (o.transport === "ws") o.ws = "true";
        if (o.host && !o["ws-headers"]) o["ws-headers"] = "Host:" + o.host;
        if (o.path) o["ws-path"] = o.path;
        if (o["over-tls"] !== undefined) o.tls = o["over-tls"];
        if (o["tls-name"]) o.sni = o["tls-name"];
        if (o.udp !== undefined) o["udp-relay"] = o.udp;
    }
    if (type === "trojan" && rest.length && rest[0].indexOf("=") < 0) {
        o.__loon = 1;
        o.password = stripQuotes(rest[0].trim());
        o = merge(o, kvOptions(rest.slice(1)));
        if (o["tls-name"]) o.sni = o["tls-name"];
        if (o.transport === "ws") o.ws = "true";
        if (o.path) o["ws-path"] = o.path;
    }
    if ((type === "http" || type === "https" || type === "socks5") && rest.length && rest[0].indexOf("=") < 0) {
        o.__loon = 1;
        o.username = stripQuotes(rest[0].trim());
        if (rest[1]) o.password = stripQuotes(rest[1].trim());
        o = merge(o, kvOptions(rest.slice(2)));
        if (o["over-tls"] !== undefined) o.tls = o["over-tls"];
        if (o["tls-name"]) o.sni = o["tls-name"];
    }
    if ((type === "hysteria2" || type === "hy2" || type === "anytls") && rest.length && rest[0].indexOf("=") < 0) {
        o.__loon = 1;
        o.password = stripQuotes(rest[0].trim());
        o = merge(o, kvOptions(rest.slice(1)));
        if (o["tls-name"]) o.sni = o["tls-name"];
        if (o.udp !== undefined) o["udp-relay"] = o.udp;
    }
    if ((type === "http" || type === "https" || type === "socks5") && loonConfig && !(rest.length && rest[0].indexOf("=") < 0)) {
        o.__loon = 1;
        if (o["tls-name"]) o.sni = o["tls-name"];
        if (o["over-tls"] !== undefined) o.tls = o["over-tls"];
    }
    if ((type === "socks5" || type === "socks5-tls") && !(rest.length && rest[0].indexOf("=") < 0) && !configMode) return null;
    if (type === "mieru") {
        var mo = kvOptions(rest);
        var mUser = mo.username || "", mPass = mo.password || "";
        if (rest.length && rest[0].indexOf("=") < 0) {
            mUser = stripQuotes(rest[0].trim());
            if (rest[1] && rest[1].indexOf("=") < 0) mPass = stripQuotes(rest[1].trim());
        }
        var mf = { username: mUser, password: mPass, "udp-relay": "false" };
        return nodeLine("mieru", host, port, mf, name);
    }
    return convertSurgeLine(name, type, host, port, o, params);
}
function extractConfigSections(content) {
    var sections = {}, cur = null;
    String(content).split(/\r?\n/).forEach(function (line) {
        var m = line.match(/^\s*\[([^\]]+)\]\s*$/);
        if (m) { cur = m[1].trim().toLowerCase(); sections[cur] = sections[cur] || []; return; }
        if (cur) sections[cur].push(line);
    });
    return sections;
}

/* ---- SIP008 / SSD / mieru URI / 不支持协议 ---- */
function parseSIP008(text, params) {
    var data;
    try { data = JSON.parse(text); } catch (e) { return null; }
    if (!data || typeof data !== "object" || !("servers" in data)) return null;
    if (data.version !== 1 || !Array.isArray(data.servers)) return { fatal: "无法读取 SIP008 的 servers 列表" };
    var lines = [];
    data.servers.forEach(function (s) {
        if (s.plugin && /v2ray/i.test(s.plugin)) {
            parseNodes.issues = parseNodes.issues || [];
            parseNodes.issues.push({ protocol: "Shadowsocks", reason: "无法等价转换 SIP008 的插件", row: JSON.stringify(s) });
            return;
        }
        lines.push((function () {
        var f = { password: s.password || "", method: s.method || "aes-256-gcm" };
        if (s.plugin) {
            var pq = parseQuery(String(s.plugin_opts || "").replace(/;/g, "&"));
            if (/obfs/.test(s.plugin)) { f.obfs = pq.obfs || "http"; if (pq["obfs-host"]) f["obfs-host"] = pq["obfs-host"]; }
            if (/v2ray/.test(s.plugin)) { f.obfs = pq.tls !== undefined ? "wss" : "ws"; if (pq.host) f["obfs-host"] = pq.host; if (pq.path) f["obfs-uri"] = pq.path; }
        }
        return nodeLine("shadowsocks", " " + s.server, s.server_port, f, s.remarks || s.id || "");
        })());
    });
    var info;
    if (data.bytes_used !== undefined || data.bytes_remaining !== undefined) {
        info = { bytes_used: Number(data.bytes_used || 0), bytes_remaining: Number(data.bytes_remaining || 0) };
        if (data.expire_date) info.expire_date = data.expire_date;
    }
    return { lines: lines, info: info };
}
function parseSSD(text, params) {
    var m = String(text).trim().match(/^ssd:\/\/([A-Za-z0-9+/=_-]+)/);
    if (!m) return null;
    var data;
    try { data = JSON.parse(b64decode(m[1])); } catch (e) { return null; }
    if (!data || !Array.isArray(data.servers)) return null;
    return data.servers.map(function (s) {
        var f = { password: s.password || data.password || "", method: s.encryption || data.encryption || "aes-256-gcm", "udp-relay": "false", "fast-open": "false" };
        if (params.udp === "1") f["udp-relay"] = "true";
        if (params.tfo === "1") f["fast-open"] = "true";
        return nodeLine("shadowsocks", s.server, s.port || data.port, f, s.remarks || "");
    });
}
function convertMieru(uri, params) {
    if (/^mieru:\/\//i.test(uri)) return failConvert("mierus 仅支持含 profile 的单端口 TCP 节点");
    var m = uri.match(/^mierus:\/\/([^/?#\s]+)\?([^#]+)(?:#(.*))?$/i);
    if (!m) return failConvert("mierus 仅支持含 profile 的单端口 TCP 节点");
    var at = m[1].lastIndexOf("@"), colon = m[1].indexOf(":");
    if (colon < 1 || at <= colon + 1 || at === m[1].length - 1) return failConvert("mierus 仅支持含 profile 的单端口 TCP 节点");
    var q = parseQuery(m[2]);
    var protocol = (q.protocol || q.transport || "").toUpperCase();
    if (q.protocol && q.transport && q.protocol.toUpperCase() !== q.transport.toUpperCase()) return failConvert("mierus 仅支持含 profile 的单端口 TCP 节点");
    if (!q.profile || !/^\d+$/.test(q.port || "") || protocol !== "TCP") return failConvert("mierus 仅支持含 profile 的单端口 TCP 节点");
    var allowed = { profile: 1, port: 1, protocol: 1, transport: 1, udp: 1, "user-hint-is-mandatory": 1, "handshake-mode": 1 };
    if (Object.keys(q).some(function (k) { return !allowed[k]; })) return failConvert("mierus 仅支持含 profile 的单端口 TCP 节点");
    if (q["handshake-mode"] && q["handshake-mode"] !== "HANDSHAKE_STANDARD") return failConvert("mierus 仅支持含 profile 的单端口 TCP 节点");
    var f = {
        username: safeDecode(m[1].slice(0, colon)),
        password: safeDecode(m[1].slice(colon + 1, at)),
        "udp-relay": q.udp === undefined ? "true" : (/^(true|1)$/i.test(q.udp) ? "true" : "false")
    };
    if (f["udp-relay"] === "true") f["udp-over-tcp"] = "true";
    return nodeLine("mieru", m[1].slice(at + 1), q.port, f, safeDecode(m[3] || "") || q.profile);
}

/* ---- 重写/分流转换：Surge 模块 / Loon 插件 / Map Local / jsonjq ---- */
function jqQuote(expr) { return "'" + String(expr).replace(/'/g, "'\\''") + "'"; }
function jqPathSegments(path) {
    var segs = [], re = /([^.[\]]+)|\[(\d+)\]|\["([^"]+)"\]|\['([^']+)'\]/g, m;
    while ((m = re.exec(path))) segs.push(m[2] !== undefined ? Number(m[2]) : (m[3] || m[4] || m[1]));
    return segs;
}
function jqDelExpr(paths) {
    var simple = paths.every(function (p) { return /^[A-Za-z_][\w]*(\.[A-Za-z_][\w]*)*$/.test(p); });
    if (simple) return "del(" + paths.map(function (p) { return "." + p; }).join(", ") + ")";
    return "delpaths([" + paths.map(function (p) { return JSON.stringify(jqPathSegments(p)); }).join(", ") + "])";
}
function jqReplaceExpr(pairs) {
    return pairs.map(function (pair) {
        var segs = jqPathSegments(pair[0]);
        var parent = segs.slice(0, -1), last = segs[segs.length - 1];
        var val = pair[1];
        var valStr = typeof val === "string" && val[0] === '"' ? val : typeof val === "string" && !/^(true|false|null|-?\d)/.test(val) ? JSON.stringify(val) : String(val);
        if (!parent.length) return "if has(" + JSON.stringify(last) + ") then setpath([" + JSON.stringify(last) + "]; " + valStr + ") else . end";
        return "if (getpath(" + JSON.stringify(parent) + ")? | type == \"object\" and has(" + JSON.stringify(last) + ")) then setpath(" + JSON.stringify(segs) + "; " + valStr + ") else . end";
    }).join(" | ");
}
function convertJsonJQRow(row) {
    var m = row.match(/^http-(response|request)-jq\s+("[^"]+"|\S+)\s+(.+)$/);
    if (m) return stripQuotes(m[2]) + " url jsonjq-" + m[1] + "-body " + jqQuote(stripQuotes(m[3].trim()));
    m = row.match(/^(\S+)\s+(response|request)-body-json-(jq|del|replace)\s+(.+)$/);
    if (!m) return null;
    var pattern = m[1], phase = m[2], kind = m[3], payload = m[4].trim();
    var expr;
    if (kind === "jq") expr = stripQuotes(payload);
    else if (kind === "del") expr = jqDelExpr(payload.split(",").map(function (s) { return s.trim(); }).filter(Boolean));
    else {
        var pairs = [];
        if (payload[0] === "{") {
            try { var obj = JSON.parse(payload); Object.keys(obj).forEach(function (k) { pairs.push([k, obj[k]]); }); } catch (e) { return null; }
        } else if (/=/.test(payload) && !/\s"/.test(payload)) {
            payload.split(",").forEach(function (item) {
                var i = item.indexOf("=");
                if (i > 0) pairs.push([item.slice(0, i).trim(), item.slice(i + 1).trim()]);
            });
        } else {
            var rm = payload.match(/^(\S+)\s+(.+)$/);
            if (rm) pairs.push([rm[1], rm[2].trim()]);
        }
        expr = jqReplaceExpr(pairs);
    }
    return pattern + " url jsonjq-" + phase + "-body " + jqQuote(expr);
}
function convertMapLocalRow(row, report) {
    var m = row.match(/^(\S+)\s+(.+)$/);
    if (!m || !/data-type=/.test(row)) return null;
    var pattern = m[1];
    var o = {};
    var re = /([\w-]+)=("[^"]*"|\S+)/g, mm;
    while ((mm = re.exec(m[2]))) o[mm[1]] = stripQuotes(mm[2]);
    if (o["status-code"] && o["status-code"] !== "200") { report.failures.push({ row: row, reason: "Map Local 仅支持 status-code=200" }); return ""; }
    if (o["data-type"] === "tiny-gif") {
        if (o.data !== undefined) { report.failures.push({ row: row, reason: "tiny-gif 含自定义正文或非 image/gif 响应头，无法用 reject-img 保留" }); return ""; }
        return pattern + " url reject-img";
    }
    if (o["data-type"] !== "text") return null;
    var data = o.data === undefined ? "" : o.data;
    if (data === "") return pattern + " url reject-200";
    if (data === "{}") return pattern + " url reject-dict";
    if (data === "[]") return pattern + " url reject-array";
    if (/[$\\\x00-\x1f]/.test(data)) { report.failures.push({ row: row, reason: "Map Local 正文含不支持字符" }); return ""; }
    report.warnings.push("Map Local 文本仍请求上游，状态码/头可能不同: " + pattern);
    return pattern + " url response-body ^[\\s\\S]+$ response-body " + data;
}
function convertLegacyMapLocal(row, report) {
    var m = row.match(/^(\S+)\s+(.+)$/);
    if (!m || !/\bdata=/.test(row)) return null;
    var pattern = m[1], o = {};
    var re = /([\w-]+)=("[^"]*"|\S+)/g, mm;
    while ((mm = re.exec(m[2]))) o[mm[1]] = stripQuotes(mm[2]);
    var data = o.data || "";
    var base = data.split("/").pop();
    if (/blank/.test(base) && !o.header) {
        if (/dict/.test(base)) return pattern + " url reject-dict";
        if (/array/.test(base)) return pattern + " url reject-array";
        if (/\.(png|gif|jpg)$/.test(base)) return pattern + " url reject-img";
        return pattern + " url reject-200";
    }
    if (/^https?:\/\//.test(data)) { report.failures.push({ row: row, reason: "echo-response 不能引用 URL" }); return ""; }
    if (data.indexOf("/") < 0) return pattern + " url reject-200";
    var ct = "text/html";
    if (o.header) { var cm = o.header.match(/Content-Type:\s*([^,]+)/i); if (cm) ct = cm[1].trim(); }
    return pattern + " url echo-response " + ct + " echo-response " + data;
}
function convertSurgeScriptRow(row, report) {
    var named = row.match(/^[^=]+=\s*type=(http-request|http-response|cron)\b(.*)$/);
    var legacy = row.match(/^(http-request|http-response)\s+(\S+)\s+(.+)$/);
    var phase, pattern, optsText;
    if (named) {
        if (named[1] === "cron") { report.failures.push({ row: row, reason: "未识别到此条目的可靠 Quantumult X 转换语法" }); return ""; }
        phase = named[1].replace("http-", "");
        optsText = named[2];
        var pm = optsText.match(/pattern=([^,]+)/);
        pattern = pm ? pm[1].trim() : "";
    } else if (legacy) {
        phase = legacy[1].replace("http-", "");
        pattern = legacy[2];
        optsText = legacy[3];
    } else return null;
    var o = kvOptions(splitCSVRespectQuotes(optsText.replace(/^\s*,\s*/, "")));
    if (o.enabled === "false") return "";
    var scriptPath = o["script-path"] || "";
    if (!pattern || !scriptPath) return null;
    var warnKeys = ["argument", "binary-body-mode", "max-size", "timeout"].filter(function (k) { return o[k] !== undefined; }).sort();
    if (warnKeys.length) report.warnings.push({ row: row, reason: "已导入脚本规则，需核对运行设置 " + warnKeys.join("、") + (warnKeys.indexOf("binary-body-mode") >= 0 ? "。二进制正文使用 bodyBytes" : "") });
    var body = boolOpt(o["requires-body"], false);
    if (report._loon && legacy && pattern.indexOf("(?i)") !== 0) pattern = "(?i)" + pattern;
    return pattern + " url script-" + phase + (body ? "-body " : "-header ") + scriptPath;
}
function convertBodyRewriteRow(row) {
    var m = row.match(/^http-(response|request)\s+(\S+)\s+(.+)$/);
    if (!m) return null;
    var phase = m[1], pattern = m[2], rest = m[3];
    if (/^header-replace\b/.test(rest)) return null;
    var fields = [], re = /"([^"]*)"|(\S+)/g, mm;
    while ((mm = re.exec(rest))) fields.push(mm[1] !== undefined ? mm[1] : mm[2]);
    var out = [];
    for (var i = 0; i + 1 < fields.length; i += 2) {
        var from = fields[i];
        if (/[\^$]/.test(from) && from.indexOf("(?m)") !== 0) from = "(?m)" + from;
        out.push(pattern + " url " + phase + "-body " + from + " " + phase + "-body " + fields[i + 1]);
    }
    return out;
}
function convertURLRewriteRow(row) {
    var m = row.match(/^(\S+)\s+(\S+)(?:\s+(\S+))?$/);
    if (!m) return null;
    var pattern = m[1], a = m[2], b = m[3];
    if (a === "-" && /^reject/.test(b || "")) return pattern + " url " + b;
    if (a === "_" && b === "reject") return pattern + " url reject-200";
    if (b && /^(301|302|307|308)$/.test(b)) return pattern + " url " + b + " " + a;
    if (a === "header-replace") return null;
    return null;
}
function convertHeaderReplaceRow(row) {
    if (/^http-(request|response)\s/.test(row)) return null;
    if (/^\S+\s+header-(del|add)\s+/.test(row)) return "";
    var m = row.match(/^(\S+)\s+header-replace\s+(.+)$/);
    if (!m) return null;
    var rest = m[2].trim(), ci = rest.indexOf(":");
    if (ci > 0) {
        var name = rest.slice(0, ci).trim(), value = rest.slice(ci + 1).trim();
        return m[1] + " url request-header (.+\\r\\n)" + name + ":.+(\\r\\n) request-header $1" + name + ": " + value + "$2";
    }
    return m[1] + " url request-header (.+\\r\\n)" + rest + ":.+(\\r\\n) request-header $1" + rest + "$2";
}
function convertLoonRewriteRow(row, report) {
    var modern = row.match(/^(request|response)\s+if\s+\$\{url\}\s*~=\s*\/(.+)\/([a-z]*)\s+then\s+(.+)$/);
    if (modern) {
        var phase = modern[1], pattern = (modern[3].indexOf("i") >= 0 ? "(?i)" : "") + modern[2].replace(/\\\//g, "/");
        var action = modern[4].trim();
        var dm;
        if ((dm = action.match(/^redirect\((\d+),\s*"([^"]+)"\)/))) return pattern + " url " + dm[1] + " " + dm[2];
        if ((dm = action.match(/^reject\((\d+)\)/))) return pattern + " url reject-" + dm[1];
        if ((dm = action.match(/^(?:response|request)\.json\.jq\("([^"]+)"\)/))) return pattern + " url jsonjq-" + phase + "-body " + jqQuote(dm[1]);
        if ((dm = action.match(/^(?:response|request)\.json\.delete\("([^"]+)"\)/))) return pattern + " url jsonjq-" + phase + "-body " + jqQuote(jqDelExpr([dm[1]]));
        if ((dm = action.match(/^(?:response|request)\.json\.replace\("([^"]+)",\s*(.+)\)$/))) return pattern + " url jsonjq-" + phase + "-body " + jqQuote(jqReplaceExpr([[dm[1], dm[2].trim()]]));
        if ((dm = action.match(/^script\("([^"]+)"\)(?:\s+with\s+(.+))?/))) {
            var body = dm[2] && /requires-body=true/.test(dm[2]);
            return pattern + " url script-" + phase + (body ? "-body " : "-header ") + dm[1];
        }
        report.failures.push({ row: row, reason: "无法等价转换 Loon 动作" });
        return "";
    }
    if (row.indexOf("${") >= 0) { report.failures.push({ row: row, reason: "含插件变量，无法转换" }); return ""; }
    var m = row.match(/^(\S+)\s+(.+)$/);
    if (!m) return null;
    var pat = "(?i)" + m[1], rest = m[2].trim();
    if (rest === "reject") { report.failures.push({ row: row, reason: "Loon reject 会关闭连接，无法等价转换" }); return ""; }
    if (/^reject(-\d+|-img|-dict|-array)?$/.test(rest)) return pat + " url " + rest;
    var rm = rest.match(/^(\d{3})\s+(\S+)$/);
    if (rm) return pat + " url " + rm[1] + " " + rm[2];
    return null;
}
function splitNote(row) {
    var m = String(row).match(/^(\{#[^\n]*?#\})[ \t]*(.*)$/);
    return m ? { note: m[1], body: m[2] } : { note: "", body: String(row) };
}
function noteBody(row) { return splitNote(row).body; }
function joinNote(note, body) { return note && buildNum() >= 950 ? note + body : body; }
function applyPset(rows, params) {
    if (!params.__pset) return rows;
    params.__pset.forEach(function (m) {
        rows = rows.map(function (row) {
            var parts0 = splitNote(row);
            var fields = parts0.body.split(",");
            var policyField = /^-?final\s*$/i.test(fields[0]) ? 1 : 2;
            if (fields.length > policyField && (m.pattern.test(fields[1].trim()) || policyField === 2 && fields[2] && m.pattern.test(fields[2].trim()))) {
                fields[policyField] = m.value;
            }
            return joinNote(parts0.note, fields.join(","));
        });
    });
    return rows;
}
function isRuleRow(row) {
    row = noteBody(String(row).trim());
    return /^[A-Z][A-Z0-9-]*\s*,/i.test(row) && /,/.test(row);
}
function convertRuleRow(row, params, defaultPolicy) {
    var noteParts = splitNote(String(row).trim());
    row = noteParts.body;
    var converted = convertRuleBody(row, params, defaultPolicy);
    if (converted === null) return null;
    return converted.split("\n").map(function (r) { return joinNote(noteParts.note, r); }).join("\n");
}
function convertRuleBody(row, params, defaultPolicy) {
    if (/^(AND|OR|NOT)[,\(]/i.test(row.trim())) { convertRuleRow.reason = "逻辑组合规则无法直接转换，拆开会改变匹配条件"; return null; }
    var parts = splitCSVRespectQuotes(row).map(function (s) { return s.trim(); });
    if (parts.length < 2) {
        if (row.indexOf(",") >= 0) {
            convertRuleRow.reason = /^(DOMAIN|DOMAIN-SUFFIX|DOMAIN-KEYWORD|DOMAIN-WILDCARD|HOST|HOST-SUFFIX|HOST-KEYWORD|HOST-WILDCARD|IP-CIDR|IP-CIDR6|IP6-CIDR|GEOIP|USER-AGENT|IP-ASN|URL-REGEX|DOMAIN-REGEX)$/i.test(parts[0])
                ? "分流缺少匹配内容或有效策略" : "当前解析器没有此分流类型的可靠转换";
            return null;
        }
        return row;
    }
    if (/^FINAL$/i.test(parts[0])) {
        if (parts.length !== 2 || !parts[1]) { convertRuleRow.reason = "FINAL 规则需要一个有效策略"; return null; }
        return parts[0] + ", " + (params.policy || parts[1]);
    }
    if (!/^(DOMAIN|DOMAIN-SUFFIX|DOMAIN-KEYWORD|DOMAIN-WILDCARD|HOST|HOST-SUFFIX|HOST-KEYWORD|HOST-WILDCARD|IP-CIDR|IP-CIDR6|IP6-CIDR|GEOIP|USER-AGENT|IP-ASN|URL-REGEX|DOMAIN-REGEX)$/i.test(parts[0])) {
        convertRuleRow.reason = /^PROCESS-NAME$/i.test(parts[0]) && parts[1] ? "PROCESS-NAME 暂无可靠的 Quantumult X 转换"
            : "当前解析器没有此分流类型的可靠转换";
        return null;
    }
    var type = parts[0];
    if (/^URL-REGEX$/i.test(type)) {
        if (!parts[1]) { convertRuleRow.reason = "分流缺少匹配内容或有效策略"; return null; }
        var pol = (parts[2] || "").toUpperCase();
        if (pol === "REJECT") return params.__inFilter ? "" : parts[1] + " url reject-200";
        return params.__inFilter ? "" : row;
    }
    if (!parts[1]) { convertRuleRow.reason = "分流缺少匹配内容或有效策略"; return null; }
    if (/^DOMAIN-REGEX$/i.test(type)) {
        if (parts.length > 3) { convertRuleRow.reason = "分流参数数量或附加参数无法识别，未擅自删除未知条件"; return null; }
        if (parts.length === 3 && !parts[2]) { convertRuleRow.reason = "分流缺少匹配内容或有效策略"; return null; }
        var pat = parts[1].replace(/^\^/, "").replace(/\$$/, "");
        if (/^\.\*/.test(pat)) pat = pat.replace(/^\.\*/, "*").replace(/\\\./g, ".");
        else pat = pat.replace(/\\\./g, "?").replace(/\.\*/g, "*").replace(/\./g, "?");
        if (pat[0] !== "*") pat = "*" + pat;
        if (!/\$$/.test(parts[1]) && pat[pat.length - 1] !== "*") pat += "*";
        return "host-wildcard, " + pat + ", " + (parts[2] || defaultPolicy || "Shawn");
    }
    type = type.replace(/^DOMAIN(?=-|$)/i, "host").replace(/^ip-cidr6$/i, "ip6-cidr");
    parts[0] = type;
    var dropModifiers = ["no-resolve", "pre-matching", "extended-matching"];
    var kept = [parts[0], parts[1]];
    var policy = null, extra = [], invalid = "";
    parts.slice(2).forEach(function (p) {
        if (invalid) return;
        if (!p) { invalid = "分流缺少匹配内容或有效策略"; return; }
        if (dropModifiers.indexOf(p.toLowerCase()) >= 0) return;
        if (policy === null) { policy = p; return; }
        if (/^(force-cellular|multi-interface|multi-interface-balance)$/i.test(p) || /^via-interface=/.test(p)) { extra.push(p); return; }
        invalid = "分流参数数量或附加参数无法识别，未擅自删除未知条件";
    });
    if (invalid) { convertRuleRow.reason = invalid; return null; }
    if (params.policy) policy = params.policy;
    kept.push(policy || defaultPolicy || "Shawn");
    if (params.fcr === "1") extra.push("force-cellular");
    if (params.fcr === "2") extra.push("multi-interface");
    if (params.fcr === "3") extra.push("multi-interface-balance");
    if (params.via) extra.push("via-interface=" + (params.via === "0" ? "%TUN%" : params.via));
    return kept.concat(extra).join(", ");
}
function ruleListEntry(row, exactDomain, policy) {
    var v = row.trim();
    if (/^\d+\.\d+\.\d+\.\d+(\/\d+)?$/.test(v)) return "ip-cidr, " + (v.indexOf("/") >= 0 ? v : v + "/32") + ", " + policy;
    if (/^[0-9a-f]*:[0-9a-f:]+(\/\d+)?$/i.test(v) && v.indexOf(":") >= 0) return "ip6-cidr, " + (v.indexOf("/") >= 0 ? v : v + "/128") + ", " + policy;
    if (/[*?]/.test(v)) return "host-wildcard, " + v + ", " + policy;
    if (v[0] === ".") return "host-suffix, " + v.slice(1) + ", " + policy;
    if (v.indexOf("+.") === 0) v = v.slice(2);
    if (!/^[a-z0-9_-]+(\.[a-z0-9_-]+)*$/i.test(v)) return null;
    if (exactDomain) return "host, " + v + ", " + policy;
    if (v.indexOf(".") < 0) return null;
    return "host-suffix, " + v + ", " + policy;
}
function convertV2rayNRules(text, params, report) {
    var body = String(text).replace(/^(\s*(#|\/\/).*\n)+/, "").trim();
    if (body[0] !== "[") return null;
    if (!/"outboundTag"/.test(body) && !(/"(domain|ip)"/.test(body) && /"(enabled|remarks|ruleType)"/.test(body))) return null;
    var data;
    try { data = JSON.parse(body); } catch (e) { return { error: "v2rayN 分流 JSON 无效。请检查规则数组中的括号、引号和逗号。" }; }
    if (!Array.isArray(data)) return null;
    var rows = [], allowed = ["id", "type", "remarks", "enabled", "ruleType", "outboundTag", "domain", "ip", "process"];
    data.forEach(function (group) {
        if (!group || group.enabled === false || group.ruleType === 2) return;
        var extra = Object.keys(group).filter(function (k) { return allowed.indexOf(k) < 0; });
        if (extra.length) { report.failures.push({ row: JSON.stringify(group), reason: "v2rayN 规则含端口、网络或其他无法等价保留的附加条件" }); return; }
        var policy = group.outboundTag || "proxy";
        if (policy === "block") policy = "reject";
        (group.domain || []).forEach(function (d) {
            d = String(d);
            if (d[0] === "#") return;
            if (/^(geosite|regexp):/.test(d)) { report.failures.push({ row: d, reason: "不支持 " + d.split(":")[0] }); return; }
            if (d.indexOf("domain:") === 0) rows.push("host-suffix, " + d.slice(7) + ", " + policy);
            else if (d.indexOf("full:") === 0) rows.push("host, " + d.slice(5) + ", " + policy);
            else if (d.indexOf("keyword:") === 0) rows.push("host-keyword, " + d.slice(8) + ", " + policy);
            else rows.push("host-keyword, " + d + ", " + policy);
        });
        (group.ip || []).forEach(function (ip) {
            ip = String(ip);
            if (/^geoip:/.test(ip) || ip[0] === "!") { report.failures.push({ row: ip, reason: "不支持的 IP 规则" }); return; }
            if (ip.indexOf(":") >= 0) rows.push("ip6-cidr, " + (ip.indexOf("/") >= 0 ? ip : ip + "/128") + ", " + policy);
            else rows.push("ip-cidr, " + (ip.indexOf("/") >= 0 ? ip : ip + "/32") + ", " + policy);
        });
    });
    return { rows: rows };
}

function flowInfo(info, params) {
    if (params.flow) {
        if (params.flow === "1") return { bytes_used: 3073741824, bytes_remaining: 2147483648, expire_date: 1854193966 };
        var p = params.flow.split(":");
        var total = Number(p[1] || 0) * 1073741824, used = Number(p[2] || 0) * 1073741824;
        var exp = p[0] ? Math.floor(new Date(p[0] + "T00:00:00Z").getTime() / 1000) : 0;
        if (isNaN(exp)) return undefined;
        return { bytes_used: used, bytes_remaining: total > 0 ? Math.max(total - used, 0) : 1, expire_date: exp, total_bytes: total };
    }
    if (typeof info === "string" && info) {
        var kv = {};
        info.split(";").forEach(function (part) { var i = part.indexOf("="); if (i > 0) kv[part.slice(0, i).trim()] = Number(part.slice(i + 1)); });
        if (kv.total > 0) return { bytes_used: (kv.upload || 0) + (kv.download || 0), bytes_remaining: Math.max(kv.total - (kv.upload || 0) - (kv.download || 0), 0), expire_date: kv.expire || 0 };
    }
    return undefined;
}


function notifyOnce(title, body, openUrl, critical) { notifyQueue.push({ title: title, body: body, openUrl: openUrl, critical: !!critical }); }
function addResourceUrl(resources) {
    return "quantumult-x:///add-resource?remote-resource=" + encodeURIComponent(JSON.stringify(resources));
}
function flushNotify(params, resource, summary) {
    if (typeof $notify !== "function") return;
    var notify = function () { try { $notify.apply(null, arguments); } catch (e) { /* 通知失败不影响解析结果 */ } };
    var tag = String(resource.tag || "资源");
    if (/(?:[a-z][\w+.-]*(?::\/\/|%3a%2f%2f)|(?:password|token|secret|uuid|auth|key)\s*(?:=|%3d))/i.test(tag) || tag === resource.link) tag = "资源";
    tag = Array.from(tag.replace(/[\x00-\x1f\x7f]/g, " ").trim()).slice(0, 40).join("") || "资源";
    var dbg = (params.dbg === "1" || params.type === "X") && params.ntf !== "0";
    var contentText = typeof resource.content === "string" ? resource.content : "";
    var format = resource.type === "filter" ? "分流" : resource.type === "rewrite"
        ? (/^\s*\[(Script|Rule|URL Rewrite|Body Rewrite|Map Local|MITM|Rewrite|Mitm)\]/im.test(contentText) || params.type === "module" || params.dst === "rewrite" ? "Surge 模块" : "重写")
        : (/^(proxies|proxy-providers)\s*:/m.test(contentText) || params.type === "clash" ? "Clash" : "节点列表");
    function withDbg(body, summaryArg, hasOpenUrl) {
        body = body || "";
        var flowLine = summaryArg && summaryArg.flowLine;
        if (!dbg || hasOpenUrl || (summaryArg && /无法识别资源内容/.test(summaryArg.title || ""))) {
            if (!flowLine) return body;
            var fb = body, ft = "";
            var fblank = body.indexOf("\n\n");
            if (fblank >= 0) { fb = body.slice(0, fblank); ft = body.slice(fblank + 2); }
            var fg = (fb.match(/^[1-9]️⃣|^🔟/gm) || []).length;
            if (fb && fg === 0) fg = 1;
            var fout = (fb ? fb + "\n" : "") + (fg + 1) + "️⃣ " + flowLine;
            return ft ? fout + "\n\n" + ft : fout;
        }
        var head = body, tail = "";
        var blank = body.indexOf("\n\n");
        if (blank >= 0) { head = body.slice(0, blank); tail = body.slice(blank + 2); }
        else if (params.cnt === "1" && body && !/^[1-9]️⃣|^🔟/.test(body)) { head = ""; tail = body; }
        var groups = (head.match(/^[1-9]️⃣|^🔟/gm) || []).length;
        if (head && groups === 0) groups = 1;
        if (groups >= 3 && !flowLine) return body;
        if (groups >= 3) {
            var gout = head + "\n" + (groups + 1) + "️⃣ " + flowLine;
            return tail ? gout + "\n\n" + tail : gout;
        }
        var detail = ["1️⃣", "2️⃣", "3️⃣", "4️⃣"][groups] + " 识别格式 | " + ((summaryArg && summaryArg.formatLabel) || format);
        var out = head ? head + "\n" + detail : detail;
        if (flowLine) out += "\n" + (groups + 2) + "️⃣ " + flowLine;
        return tail ? out + "\n\n" + tail : out;
    }
    if (params.cnt === "1" && summary && !notifyQueue.some(function (n) { return n.openUrl; })) {
        notify(summary.title, tag + (summary.count ? " | " + summary.count : ""), withDbg(summary.body || "", summary));
        return;
    }
    var critical = notifyQueue.some(function (n) { return n.critical || /^❌/.test(n.title); });
    if (notifyQueue.length && (params.ntf !== "0" || critical || notifyQueue.some(function (n) { return /^⚠️|^❌/.test(n.title) || /脚本(筛选|重命名)失败/.test(n.body); }))) {
        var first = notifyQueue[0];
        var bodies = notifyQueue.map(function (n) { return n.body; });
        if (summary && summary.body && params.info === "1") bodies.push(summary.body);
        var body = bodies.map(function (b, i) { return /^1️⃣/.test(b) ? b : ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣"][i] + " " + b; }).join("\n");
        if (params.cnt === "1" && summary && summary.body) body += "\n\n" + summary.body;
        var title = summary && summary.title && notifyQueue.every(function (n) { return !n.openUrl; }) ? summary.title : first.title;
        var subtitle = tag + (summary && summary.count ? " | " + summary.count : "");
        var opts = first.openUrl && !(buildNum() < 670) ? { "open-url": first.openUrl } : undefined;
        if (opts) notify(title, subtitle, withDbg(body, summary, true), opts);
        else notify(title, subtitle, withDbg(body, summary));
        return;
    }
    if (summary && (params.ntf === "1" || summary.force)) {
        if (summary.openUrl && !(buildNum() < 670)) notify(summary.title, tag + (summary.count ? " | " + summary.count : ""), withDbg(summary.body || "", summary, true), { "open-url": summary.openUrl });
        else notify(summary.title, tag + (summary.count ? " | " + summary.count : ""), withDbg(summary.body || "", summary, !!summary.openUrl));
    }
}
function isModuleContent(content, params) {
    if (params.type === "module") return true;
    return /^\s*\[(Script|Rule|URL Rewrite|Body Rewrite|Map Local|MITM|Rewrite|Mitm)\]/im.test(content) ||
        /^http-(request|response)\s/m.test(content) || /script-path=/.test(content) ||
        /data-type=(text|tiny-gif)/.test(content) ||
        /^(request|response)\s+if\s+\$\{url\}/m.test(content) ||
        /json-(jq|del|replace)|http-(response|request)-jq/.test(content);
}
function processModule(content, params, resource, report, dstFilter) {
    var sections = extractConfigSections(content);
    var hasSections = Object.keys(sections).length > 0;
    var hostnames = [], out = [], disabled = [];
    var loon = /\.plugin(\?|$)|\.lpx(\?|$)/i.test(resource.link || "") ||
        /^\s*\[(Remote Proxy|Remote Rule|Remote Rewrite|Proxy Chain)\]/im.test(content) ||
        /^\s*\[(Rewrite|Mitm)\]/m.test(content) ||
        /\sreject-\d{3}\b/.test(content);
    report._loon = loon;
    var hasAnchor = content.split(/\r?\n/).some(function (r) {
        var b = noteBody(r.trim()).replace(/^-/, "");
        return /^\S+\s+url\s+\S+/.test(b) || /^hostname\s*=/i.test(b) || /^\S+\s+(302|307)\s+\S+/.test(b);
    });
    if (hasSections) report.formatLabel = "Surge 模块";
    function handleRow(row, section) {
        row = row.trim();
        if (!row || row[0] === "#" || row[0] === ";") return;
        if (resource.type === "filter" && loon && hasSections && ["rule", "filter", "filter_local"].indexOf(section) < 0) return;
        var hn = row.match(/^(hostname\s*=\s*)(.*)$/i);
        if (hn && resource.type === "filter") {
            report.failures.push({ row: row, reason: /%(APPEND|INSERT)%/i.test(hn[2]) ? "当前解析器没有此分流类型的可靠转换" : "无法识别为分流规则、域名或 IP 地址" });
            return;
        }
        if (hn) {
            handleRow._hnRows = (handleRow._hnRows || 0) + 1;
            if (!handleRow._hnPrefix) handleRow._hnPrefix = hn[1];
            if (/%(APPEND|INSERT)%/i.test(hn[2])) handleRow._hnAppend = true;
            hn = [hn[0], hn[2]];
            hn[1].replace(/%(APPEND|INSERT)%/gi, function (_, op) { handleRow._insert = op.toUpperCase() === "INSERT"; return ""; })
                .split(",").forEach(function (h) {
                    h = h.trim().replace(/:\d+$/, "");
                    if (!h) return;
                    if (handleRow._insert) hostnames.unshift(h); else hostnames.push(h);
                });
            handleRow._insert = false;
            return;
        }
        if (section === "rule" || section === "filter" || section === "filter_local") {
            var ruleRow = row.replace(/^-\s+/, "");
            if (/^URL-REGEX\s*,/i.test(noteBody(ruleRow)) && /REJECT/i.test(ruleRow) && resource.type === "filter") { report.urlRegexReject = true; return; }
            convertRuleRow.reason = null;
            var cv = convertRuleRow(ruleRow, params, loon ? "DIRECT" : undefined);
            if (cv) cv.split("\n").forEach(function (x) { out.push(x); });
            else if (cv === null) report.failures.push({ row: row, reason: convertRuleRow.reason || "无法识别为分流规则、域名或 IP 地址" });
            return;
        }
        if (dstFilter || resource.type === "filter") {
            var freason = !loon && (section === "script" || section === "mitm") ? "当前解析器没有此分流类型的可靠转换" : "无法识别为分流规则、域名或 IP 地址";
            report.failures.push({ row: row, reason: freason });
            return;
        }
        if (loon && /^cron\s/.test(row)) { report.failures.push({ row: row, reason: "无法等价转换此 Loon 重写或脚本动作" }); return; }
        if (/^\S+\s+url\s+\S+/.test(row)) { out.push(row); return; }
        var bareR = row.match(/^(\S+)\s+reject$/);
        if (bareR) { if (hasAnchor) out.push(bareR[1] + " url reject"); return; }
        var converted = null;
        if (section === "body rewrite" || /^http-(response|request)\s+\S+\s+\S+\s+\S+/.test(row) && !/script-path=/.test(row)) {
            var br = convertBodyRewriteRow(row);
            if (br) { br.forEach(function (r) { out.push(r); }); return; }
        }
        if (/json-(jq|del|replace)|http-(response|request)-jq/.test(row)) {
            if (buildNum() < 845) { report.failures.push({ row: row, reason: "jsonjq 需要 Quantumult X build 845 或更新版本" }); return; }
            converted = convertJsonJQRow(row);
        }
        if (converted === null && /data-type=/.test(row)) converted = convertMapLocalRow(row, report);
        if (converted === null && section === "map local") converted = convertLegacyMapLocal(row, report);
        if (converted === null && (/script-path=/.test(row) || /type=(http-request|http-response|cron)/.test(row))) converted = convertSurgeScriptRow(row, report);
        if (converted === null) converted = convertHeaderReplaceRow(row);
        if (converted === null && loon) converted = convertLoonRewriteRow(row, report);
        if (converted === null) converted = convertURLRewriteRow(row);
        if (converted === null && isRuleRow(row)) {
            if (buildNum() < 844 && resource.type === "rewrite") {
                report.failures.push({ row: row, reason: "重写资源混合分流需要 Quantumult X build 844 或更新版本" }); return;
            }
            converted = convertRuleRow(row, params, loon ? "DIRECT" : undefined);
        }
        if (converted) out.push(loon && section === "script" && converted.indexOf("(?i)") !== 0 ? "(?i)" + converted : converted);
        else if (converted === null) {
            if (["__pre", "mitm", "rewrite", "rewrite_local"].indexOf(section) < 0)
                report.failures.push({ row: row, reason: loon && section === "script" ? "无法等价转换此 Loon 重写或脚本动作" : "未识别到此条目的可靠 Quantumult X 转换语法" });
        }
    }
    if (hasSections) {
        var preRows = [], seenSection = false;
        content.split(/\r?\n/).forEach(function (line) {
            if (/^\s*\[[^\]]+\]\s*$/.test(line)) { seenSection = true; return; }
            if (!seenSection) preRows.push(line);
        });
        preRows.forEach(function (row) { handleRow(row, "__pre"); });
        Object.keys(sections).forEach(function (sec) {
            if (["proxy", "proxies", "general", "policy", "proxy group", "remote proxy", "remote rule", "remote rewrite", "proxy chain"].indexOf(sec) >= 0) return;
            sections[sec].forEach(function (row) { handleRow(row, sec); });
        });
    } else {
        content.split(/\r?\n/).forEach(function (row) { handleRow(row, "rewrite"); });
    }
    if (params.inhn) hostnames = hostnames.filter(function (h) { return keywordMatch(h, params.inhn, paramTerms(params, "inhn"), true); });
    if (params.outhn) hostnames = hostnames.filter(function (h) { return !keywordMatch(h, params.outhn, paramTerms(params, "outhn"), true); });
    if (!out.length && !hostnames.length && !report.failures.length &&
        content.split(/\r?\n/).some(function (r) { var t = r.trim(); return t && t[0] !== "#" && t[0] !== ";" && !/^\[[^\]]+\]$/.test(t) && !/^hostname\s*=/i.test(t); }))
        report.unrecognized = true;
    var seen = {}, uniq = [];
    hostnames.forEach(function (h) { if (!seen[h]) { seen[h] = 1; uniq.push(h); } });
    return { rows: out, hostnames: uniq, disabled: disabled,
        hostnamePrefix: handleRow._hnRows === 1 && !handleRow._hnAppend && !params.inhn && !params.outhn && !params.regex && !params.regout ? handleRow._hnPrefix : "hostname=",
        hadHostnames: !!handleRow._hnRows };
}
function applyRuleFilters(rows, params, isRewrite, report) {
    var disabled = [];
    var hide = params.hide !== undefined && params.hide !== "1";
    function disableForm(row) {
        if (/ url /.test(row)) return row.replace(" url ", " - ");
        return "-" + row;
    }
    if (params.in || params.out) {
        rows = rows.filter(function (row) {
            var inHit = !params.in || keywordMatch(noteBody(row), params.in, paramTerms(params, "in"), !isRewrite);
            var outHit = params.out && keywordMatch(noteBody(row), params.out, paramTerms(params, "out"), !isRewrite);
            var keep = inHit && !outHit;
            if (!keep && hide) disabled.push(disableForm(row));
            return keep;
        });
    }
    if (params.regex) { var r1 = new RegExp(params.regex, "i"); rows = rows.filter(function (r) { return r1.test(r); }); }
    if (params.regout) { var r2 = new RegExp(params.regout, "i"); rows = rows.filter(function (r) { return !r2.test(r); }); }
    return disabled.concat(rows);
}
function isDisabledRow(r) {
    var b = noteBody(String(r));
    return b[0] === "-" || /\s-\s(reject|302|307|script-|request-|response-|echo-response|jsonjq)/.test(b);
}
function processRules2(content, params, resource, report) {
    var isFilter = resource.type === "filter";
    params.__inFilter = isFilter;
    var dstFilter = !isFilter && params.dst === "filter";
    var v2 = isFilter || params.dst !== "rewrite" ? convertV2rayNRules(content, params, report) : null;
    if (v2 && v2.error) return v2;
    var rows, hostnames = [], mod = null;
    var contentLines = content.split(/\r?\n/);
    var hasRuleRows = contentLines.some(function (r) {
        var t = r.trim().replace(/^-\s+/, "");
        return isRuleRow(t) || /^(AND|OR|NOT)[,\(]/i.test(noteBody(t));
    });
    if (v2) {
        report.formatLabel = "v2rayN JSON";
        rows = v2.rows.map(function (r) { return params.policy ? convertRuleRow(r, params) : r; });
    } else if (isModuleContent(content, isFilter ? {} : params) || (!isFilter && params.dst === "rewrite")) {
        mod = processModule(content, params, resource, report, dstFilter);
        rows = mod.rows; hostnames = mod.hostnames;
    } else if ((params.type === "domain-set" && !hasRuleRows) ||
        (isFilter && contentLines.every(function (r) { return !r.trim() || r.trim()[0] === "#" || ruleListEntry(r.trim().replace(/^-\s+/, ""), true, "X") !== null; }))) {
        var exact = params.type === "domain-set";
        rows = [];
        contentLines.forEach(function (raw) {
            var r = raw.trim();
            if (!r || r[0] === "#" || r[0] === ";" || r.indexOf("//") === 0) return;
            var core = r.replace(/^-\s+/, "");
            if (isRuleRow(core)) {
                convertRuleRow.reason = null;
                var cv = convertRuleRow(core, params);
                if (cv) rows.push(cv);
                else if (cv === null) report.failures.push({ row: raw, reason: convertRuleRow.reason || "无法识别为分流规则、域名或 IP 地址" });
                return;
            }
            var entry = ruleListEntry(core, exact, params.policy || "Shawn");
            if (entry) rows.push(entry);
            else report.failures.push({ row: raw, reason: "无法识别为分流规则、域名或 IP 地址" });
        });
    } else if (isFilter && contentLines.map(function (r) { return r.trim(); }).filter(function (r) { return r && r[0] !== "#" && !/^\[[^\]]+\]$/.test(r); }).length &&
        contentLines.map(function (r) { return r.trim(); }).filter(function (r) { return r && r[0] !== "#" && !/^\[[^\]]+\]$/.test(r); }).every(function (r) { return /^RULE-SET\s*,/i.test(r); })) {
        report.formatLabel = "Shadowrocket";
        var perRow = ["in", "out", "regex", "regout", "replace", "pset", "fcr", "via"].some(function (k) { return params[k] !== undefined && params[k] !== ""; });
        contentLines.forEach(function (raw) {
            var r = raw.trim();
            if (!/^RULE-SET\s*,/i.test(r)) return;
            report.failures.push({ row: raw, reason: perRow ? "RULE-SET 含需逐条应用的资源参数，请手动添加" : "RULE-SET 地址或策略无法安全保留，或引用重复，请按原顺序手动添加" });
        });
        return { rows: [] };
    } else if (isFilter) {
        rows = [];
        contentLines.forEach(function (raw) {
            var r = raw.trim();
            if (!r || r[0] === "#" || r[0] === ";" || r.indexOf("//") === 0) return;
            var core = r.replace(/^-\s+/, "");
            if (/^URL-REGEX\s*,/i.test(noteBody(core)) && /REJECT/i.test(core)) { report.urlRegexReject = true; return; }
            if (isRuleRow(core) || /^(AND|OR|NOT)[,\(]/i.test(noteBody(core))) {
                convertRuleRow.reason = null;
                var cv = convertRuleRow(core, params);
                if (cv) cv.split("\n").forEach(function (x) { rows.push(x); });
                else if (cv === null) report.failures.push({ row: raw, reason: convertRuleRow.reason || "无法识别为分流规则、域名或 IP 地址" });
                return;
            }
            var entry = ruleListEntry(noteBody(core), false, params.policy || "Shawn");
            if (entry) { rows.push(entry); return; }
            report.failures.push({ row: raw, reason: /^-[A-Z]/i.test(noteBody(core)) ? "当前解析器没有此分流类型的可靠转换" : "无法识别为分流规则、域名或 IP 地址" });
        });
        var beforeF = rows.filter(function (r) { return !isDisabledRow(r); }).length;
        rows = applyRuleFilters(rows, params, false);
        if (params.in || params.out || params.regex || params.regout)
            report.filtered = (report.filtered || 0) + Math.max(beforeF - rows.filter(function (r) { return !isDisabledRow(r); }).length, 0);
        if (params.replace) rows = rows.map(function (r) { var np = splitNote(r); return joinNote(np.note, applyAssignments(np.body, params.replace, true, params.__replace)); });
        rows = applyPset(rows, params);
        var seen2 = {}, dedup2 = [];
        rows.forEach(function (r) { if (!seen2[r]) { seen2[r] = 1; dedup2.push(r); } });
        report.deduped = (report.deduped || 0) + (rows.length - dedup2.length);
        return { rows: dedup2 };
    } else {
        return { rows: processRules(content, params, isFilter, report) };
    }
    if (params.replace) {
        rows = rows.map(function (r) { var np = splitNote(r); return joinNote(np.note, applyAssignments(np.body, params.replace, true, params.__replace)); });
        hostnames = hostnames.map(function (h) { return applyAssignments(h, params.replace, true, params.__replace); });
    }
    if (params.cdn) rows = rows.map(function (r) {
        return r.replace(/https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/([^/]+)\//g, "https://fastly.jsdelivr.net/gh/$1/$2@$3/");
    });
    if (isFilter) rows = applyPset(rows, params);
    var beforeF2 = rows.filter(function (r) { return !isDisabledRow(r); }).length;
    rows = applyRuleFilters(rows, params, !isFilter);
    if (params.in || params.out || params.regex || params.regout)
        report.filtered = (report.filtered || 0) + Math.max(beforeF2 - rows.filter(function (r) { return !isDisabledRow(r); }).length, 0);
    if (params.regex) { var hr1 = new RegExp(params.regex, "i"); hostnames = hostnames.filter(function (h) { return hr1.test(h); }); }
    if (params.regout) { var hr2 = new RegExp(params.regout, "i"); hostnames = hostnames.filter(function (h) { return !hr2.test(h); }); }
    var seen = {}, deduped = [];
    rows.forEach(function (r) { if (!seen[r]) { seen[r] = 1; deduped.push(r); } });
    report.deduped = (report.deduped || 0) + (rows.length - deduped.length);
    if (mod && mod.hadHostnames) {
        var hnLine = (hostnames.length ? mod.hostnamePrefix : "hostname=") + hostnames.join(", ");
        if (params.replace) hnLine = applyAssignments(hnLine, params.replace, true, params.__replace);
        deduped.push(hnLine);
    }
    return { rows: deduped };
}

function profileResources(content, params, resource) {
    var sections = extractConfigSections(content);
    var hasRemote = ["server_remote", "filter_remote", "rewrite_remote", "remote proxy", "remote rule", "remote rewrite"]
        .some(function (k) { return sections[k] && sections[k].some(function (r) { return /https?:\/\//.test(r); }); });
    if (!hasRemote && params.profile === undefined) return null;
    var sel = "111";
    if (params.profile !== undefined && String(params.profile) !== "0" && String(params.profile) !== "000") {
        var v = String(params.profile);
        sel = (v.length > 1 && v[0] === "1" ? "1" : "0") +
              (v[1] === "1" || v === "8" || v === "9" ? "1" : "0") +
              (v[2] === "1" || v === "1" || v === "9" ? "1" : "0");
    }
    var resources = {}, counts = [];
    function collect(sectionKeys, outKey, label, idx) {
        if (sel[idx] !== "1") return;
        var rows = [];
        sectionKeys.forEach(function (k) {
            (sections[k] || []).forEach(function (r) {
                r = r.trim();
                if (!/https?:\/\//.test(r)) return;
                if (k.indexOf("remote ") === 0) r = convertLoonRemote(r, outKey);
                rows.push(r);
            });
        });
        if (rows.length) { resources[outKey] = rows; counts.push(label + " " + rows.length + " 条"); }
    }
    collect(["server_remote", "remote proxy"], "server_remote", "节点", 0);
    collect(["filter_remote", "remote rule"], "filter_remote", "分流", 1);
    collect(["rewrite_remote", "remote rewrite"], "rewrite_remote", "重写", 2);
    var openUrl = Object.keys(resources).length && !(buildNum() < 670) ? addResourceUrl(resources) : undefined;
    var isLoonProfile = Object.keys(sections).some(function (k) { return k.indexOf("remote ") === 0; });
    var totalRemote = Object.keys(resources).reduce(function (n, k) { return n + resources[k].length; }, 0);
    if (isLoonProfile) {
        notifyOnce("ℹ️ 暂无节点导入", "发现 " + totalRemote + " 条 Loon 远程资源。点按通知，在资源添加页确认。", openUrl);
        return { content: "", info: {}, count: "已导入 0 条" };
    }
    notifyOnce("ℹ️ 检测到完整配置", openUrl ? "点按通知，选择要添加的远程资源。" : "请从配置中复制所需资源并手动添加。", openUrl);
    return { content: "", info: {}, count: counts.join(" | ") };
}
function convertLoonRemote(row, outKey) {
    var named = row.match(/^([^=]+?)\s*=\s*(https?:\/\/\S+.*)$/);
    var nameTag = "";
    if (named) { nameTag = named[1].trim(); row = named[2]; }
    var parts = splitCSVRespectQuotes(row);
    var url = parts[0].trim();
    var o = kvOptions(parts.slice(1));
    var hash = [];
    if (o.udp !== undefined) hash.push("udp=" + (boolOpt(o.udp, false) ? "1" : "-1"));
    if (o["fast-open"] !== undefined) hash.push("tfo=" + (boolOpt(o["fast-open"], false) ? "1" : "-1"));
    if (o["skip-cert-verify"] !== undefined) hash.push("cert=" + (boolOpt(o["skip-cert-verify"], false) ? "-1" : "1"));
    if (hash.length) url += "#" + hash.join("&");
    var out = [url, "opt-parser=true"];
    if (o.tag || nameTag) out.push("tag=" + (o.tag || nameTag));
    if (o["update-interval"]) out.push("update-interval=" + o["update-interval"]);
    if (o.policy) out.push("force-policy=" + o.policy);
    if (o.enabled !== undefined) out.push("enabled=" + o.enabled);
    return out.join(", ");
}

function detectContentKind(content) {
    var text = String(content).trim();
    if (!text) return "";
    if (/^\s*\[(Proxy|server_local|server_remote)\]/im.test(text) && !/^\s*\[(Rule|URL Rewrite|Script)\]/im.test(text)) return "server";
    if (/^\s*\[Proxy\]/im.test(text)) return "server";
    if (/^\s*\[Rule\]/im.test(text)) return "module-rule";
    if (/^\s*\[(Script|URL Rewrite|Body Rewrite|Map Local|MITM|Mitm|Rewrite)\]/im.test(text)) return "rewrite";
    if (/^(proxies|proxy-providers)\s*:/m.test(text)) return "server";
    if (/^\s*[\[{]/.test(text) && /"(add|servers|server_port)"/.test(text)) return "server";
    var rows = text.split(/\r?\n/).map(function (r) { return noteBody(r.trim()); }).filter(function (r) { return r && r[0] !== "#" && r[0] !== ";" && r.indexOf("//") !== 0; });
    if (!rows.length) return "";
    var nodeRows = rows.filter(function (r) {
        return /^(ss|ssr|vmess|vless|trojan|anytls|hysteria2|hy2|mierus?|tuic|wireguard|socks|ssocks):\/\//i.test(r) ||
            /^(shadowsocks|vmess|vless|trojan|anytls|http|socks5|hysteria2|mieru)\s*=/.test(r) ||
            /^[^=]+=\s*(ss|shadowsocks|vmess|vless|trojan|anytls|https?|socks5|hysteria2|hy2|mieru|tuic|wireguard|snell)\s*,/i.test(r);
    }).length;
    var ruleRows = rows.filter(function (r) { return isRuleRow(r) && !/^URL-REGEX/i.test(r); }).length;
    var rewriteRows = rows.filter(function (r) {
        return / url(-and-header)?\s+(reject|302|307|script|request|response|echo|jsonjq)/.test(r) || /^hostname\s*=/i.test(r) ||
            /data-type=(text|tiny-gif)/.test(r) || /json-(jq|del|replace)/.test(r);
    }).length;
    if (nodeRows && nodeRows >= ruleRows && nodeRows >= rewriteRows) return "server";
    if (rewriteRows && rewriteRows >= ruleRows) return "rewrite";
    if (ruleRows) return "filter";
    return "";
}
function main() {
    var resource = typeof $resource !== "undefined" ? $resource : {};
    var type = (resource.type || "").toLowerCase();
    var content = typeof resource.content === "string" ? resource.content : "";
    var params = parseParams(resource.link || "", content);
    var report = { failures: [], warnings: [] };
    var remote = /^https?:\/\//i.test(resource.link || "");
    var inRetry = !!(resource.user_agent && resource.user_agent.length);
    function uaRetry() {
        var agent = params["user-agent"] || "Shadowrocket/3218 CFNetwork/3860.600.12 Darwin/25.5.0 iPhone18,1";
        finish({ retry: { user_agent: agent } });
    }
    var paramError = params.__error || "";
    if (!paramError && ((params.ptn !== undefined && params.ptn !== "" && !/^[0-8]$/.test(params.ptn)) ||
        (params.npt !== undefined && params.npt !== "" && !/^[0-8]$/.test(params.npt))))
        paramError = "节点解析中断，请检查资源格式与解析参数。";
    if (!paramError && params.delreg) {
        try { new RegExp(params.delreg, "gmi"); } catch (e) { paramError = "节点解析中断，请检查资源格式与解析参数。"; }
    }
    if (!paramError && params["user-agent"] && /[\x00-\x1f\x7f]/.test(params["user-agent"])) paramError = "自定义 User-Agent 不能包含换行或控制字符。";
    if (!paramError && params.alpn && gate(712) && (type === "server" || type === "uri" || !type) && alpnValue(params.alpn) === null)
        paramError = "ALPN 格式无效，请填写 h2、http/1.1 或有效的十六进制。";
    if (!paramError && remote && buildNum() >= 921 && !inRetry && (params.UA === "1" || params["user-agent"])) { uaRetry(); return; }
    try {
        if (paramError) {
            notifyOnce(type === "filter" || type === "rewrite" ? "❌ 资源参数无效" : "❌ 节点导入失败", paramError, undefined, true);
            flushNotify(params, resource, type === "filter" || type === "rewrite"
                ? { title: "❌ 资源参数无效", count: "", body: "" }
                : { title: "❌ 节点导入失败", count: "已导入 0 条", body: "" });
            finish({ error: paramError });
            return;
        }
        if (!params.relay && !params.dst) {
            var prof = profileResources(content, params, resource);
            if (prof) { flushNotify(params, resource, { count: prof.count }); finish({ content: prof.content, info: prof.info }); return; }
        }
        var trimmed = content.trim();
        if (/^shadowrocket:\/\/add\/sub:\/\//i.test(trimmed) && (type === "server" || !type)) {
            var rocketM = trimmed.match(/^shadowrocket:\/\/add\/sub:\/\/([^?#\s]+)(?:\?([^#\r\n]*))?/i);
            var subUrl = rocketM ? rocketM[1] : "";
            try { var dec = b64decode(subUrl); if (/^https?:\/\//i.test(dec)) subUrl = dec; } catch (e) { /* keep */ }
            var remark = rocketM && rocketM[2] ? parseQuery(rocketM[2]).remark : "";
            notifyOnce("ℹ️ 疑似节点订阅链接", buildNum() < 670 ? "请复制订阅地址并手动添加到节点资源。" : "点按通知，在节点资源添加页确认订阅地址。",
                addResourceUrl({ server_remote: [subUrl + ", opt-parser=true, tag=" + (remark || ("扫码订阅-" + Date.now()))] }));
            flushNotify(params, resource);
            finish({ content: "", info: {} });
            return;
        }
        if (/^https?:\/\/[^\r\n]+$/.test(trimmed) && (type === "server" || !type) && !params.dst && !params.type) {
            var singleValid = (function () {
                var m = trimmed.match(/^https?:\/\/(?:[^/?#\s@]*@)?(\[[0-9a-f:.]+\]|[^/?#\s:@]+):(\d+)(?:[/?#\s]|$)/i);
                if (!m) return false;
                var h = m[1], port = Number(m[2]);
                if (!(port >= 1 && port <= 65535)) return false;
                return h[0] === "[" || h === "localhost" || /^\d+\.\d+\.\d+\.\d+$/.test(h) || (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(h)) || (/@/.test(trimmed.split(/[/?#]/)[2] || "") && /^[a-z0-9-]+$/i.test(h));
            })();
            var authority0 = trimmed.slice(trimmed.indexOf("://") + 3).split(/[/?#\s]/)[0];
            var hasEndpoint = authority0.indexOf("@") >= 0 || authority0.replace(/^\[[^\]]*\]/, "").indexOf(":") >= 0;
            if (!singleValid && hasEndpoint && remote && buildNum() >= 921 && !inRetry && params.UA !== "0") { uaRetry(); return; }
            var httpM = trimmed.match(/^https?:\/\/([^/?#\s]+)\/?(?:\?[^#\s]*)?(?:#[^\r\n]*)?$/i);
            var authority = httpM ? httpM[1] : "";
            var atIdx = authority.lastIndexOf("@");
            var endpoint = authority.slice(atIdx + 1);
            var hasPort = /:\d+$/.test(endpoint) || /^\[[0-9a-f:.]+\]:\d+$/i.test(endpoint);
            if ((atIdx >= 0 && authority.slice(0, atIdx).indexOf(":") >= 0) || (atIdx < 0 && hasPort)) {
                flushNotify(params, resource, { title: "✅ 节点导入成功", count: "已导入 1 条", body: params.cnt === "1" ? trimmed : "" });
                finish({ content: trimmed, info: {} });
                return;
            }
            if (atIdx >= 0 && authority.slice(0, atIdx).indexOf(":") < 0 && remote && buildNum() >= 921 && !inRetry && params.UA !== "0") { uaRetry(); return; }
            if (/nsloon\.com\/openloon\/import|^loon:\/\/import/i.test(trimmed) && remote && buildNum() >= 921 && !inRetry && params.UA !== "0") { uaRetry(); return; }
            var url = addResourceUrl({ server_remote: [trimmed + ", opt-parser=true, tag=扫码订阅-" + Date.now()] });
            notifyOnce("ℹ️ 疑似节点订阅链接", buildNum() < 670 ? "请复制订阅地址并手动添加到节点资源。" : "点按通知，在节点资源添加页确认订阅地址。", url);
            flushNotify(params, resource);
            finish({ content: "", info: {} });
            return;
        }
        /* type/dst 声明的资源方向与添加分类不一致时引导重新添加；
           dst=filter/type=rule 在节点分类下若内容含扩展协议或 QX/Surge 节点行则按节点导入 */
        if (!params.relay) {
            var isServerCat = type === "server" || type === "uri" || !type;
            var clashContent = /^(proxies|proxy-providers)\s*:/m.test(content) || params.type === "clash";
            var declaredKind = "";
            var contentKind = detectContentKind(content);
            if (isServerCat && !clashContent) {
                if (params.type === "module" || params.dst === "rewrite") declaredKind = "rewrite";
                else if (params.type === "domain-set") declaredKind = (contentKind === "rewrite" || contentKind === "module-rule") ? "rewrite" : "filter";
                else if (params.type === "rule" || params.dst === "filter") {
                    var extendedNode = /(?:^|\n)\s*(?:hysteria2|hy2|mieru|mierus):\/\//i.test(content) ||
                        /(?:^|\n)\s*(?:hysteria2|mieru)\s*=/i.test(content) ||
                        /(?:^|\n)\s*(?:shadowsocks|vmess|vless|trojan|anytls|http|socks5)\s*=/i.test(content) ||
                        /(?:^|\n)[^=\n]+=\s*(?:ss|shadowsocks|shadowsocksr|vmess|vless|trojan|anytls|https?|socks5|socks5-tls|hysteria2|hy2|mieru|Shadowsocks|VMess|VLESS|Trojan|AnyTLS|Hysteria2|Mieru|Socks5|Http)\s*,/i.test(content);
                    if (!extendedNode) declaredKind = "filter";
                }
            } else if (type === "rewrite") {
                if (params.dst === "filter" || params.type === "rule" ||
                    (params.type === "domain-set" && contentKind !== "rewrite")) declaredKind = "filter";
            }
            var wrongKind = declaredKind;
            var declaredFormat = (isServerCat && params.type === "nodes") ||
                (type === "filter" && (params.type === "rule" || params.type === "domain-set" || params.dst === "filter")) ||
                (type === "rewrite" && (params.type === "module" || params.dst === "rewrite"));
            if (!wrongKind && !declaredFormat && !/data-type=(text|tiny-gif)/.test(content)) {
                var kind = contentKind;
                var expected = type === "filter" ? "filter" : type === "rewrite" ? "rewrite" : "server";
                if (kind === "module-rule") wrongKind = expected === "server" ? "rewrite" : "";
                else if (kind && kind !== expected) wrongKind = kind;
                if (wrongKind && expected === "rewrite" && /^\s*(URL|DOMAIN)-REGEX\s*,/im.test(content)) wrongKind = "";
                if (wrongKind && expected === "filter" && kind === "rewrite" &&
                    /^\s*\[(Rule|Rewrite|Mitm|MITM)\]/im.test(content)) wrongKind = "";
                if (!wrongKind && params.type === "list" && !kind && expected !== "server") wrongKind = "server";
            }
            if (wrongKind) {
                var field = wrongKind === "filter" ? "filter_remote" : wrongKind === "rewrite" ? "rewrite_remote" : "server_remote";
                var category = wrongKind === "filter" ? "分流" : wrongKind === "rewrite" ? "重写" : "节点";
                var resW = {}; resW[field] = [(resource.link || "") + ", opt-parser=true, tag=重新添加的资源"];
                notifyOnce(isServerCat ? "⚠️ 节点未导入" : "⚠️ 资源添加类型有误",
                    "检测为" + category + "资源。", addResourceUrl(resW));
                notifyOnce(isServerCat ? "⚠️ 节点未导入" : "⚠️ 资源添加类型有误",
                    "点按通知，在正确的资源分类中添加。", addResourceUrl(resW));
                flushNotify(params, resource);
                finish({ content: "", info: {} });
                return;
            }
        }
        var loonImport = (resource.link || "").match(/(?:nsloon\.com\/openloon\/import|loon:\/\/import)\?(plugin|nodelist|rules|sub)=([^&]+)/);
        if (loonImport) {
            var target = safeDecode(loonImport[2]);
            var key = loonImport[1] === "plugin" ? "rewrite_remote" : loonImport[1] === "rules" ? "filter_remote" : "server_remote";
            var res = {}; res[key] = [target + ", opt-parser=true, tag=重新添加的资源"];
            notifyOnce("ℹ️ Loon 导入链接", "点按通知，按对应分类添加资源。", addResourceUrl(res));
            flushNotify(params, resource);
            finish({ content: "", info: {} });
            return;
        }
        if ((type === "filter" || type === "rewrite") && !trimmed) {
            notifyOnce("❌ 订阅返回空内容", "请检查订阅地址和提供方的返回内容。", undefined, true);
            flushNotify(params, resource, { title: "❌ 订阅返回空内容", count: "", body: "" });
            finish({ error: "订阅返回空内容。请检查订阅地址和提供方的返回内容。" });
            return;
        }
        if ((type === "filter" || type === "rewrite" || inRetry) && /^\s*<(?:!doctype|html|head|body)[\s>]/i.test(content)) {
            notifyOnce("❌ 订阅返回网页", "请检查订阅是否有效，或确认提供方要求的 User-Agent。", undefined, true);
            flushNotify(params, resource, { title: "❌ 订阅返回网页", count: "", body: "" });
            finish({ error: "订阅返回网页。请检查订阅是否有效，或确认提供方要求的 User-Agent。" });
            return;
        }
        if (type === "filter" && !["in", "out", "regex", "regout", "replace", "pset", "fcr", "via"].some(function (k) { return params[k] !== undefined && params[k] !== ""; }) && /^RULE-SET\s*,\s*https?:\/\//im.test(content) && content.split(/\r?\n/).map(function (r) { return r.trim(); }).filter(Boolean).every(function (r) { return /^RULE-SET\s*,/i.test(r) || r[0] === "#"; })) {
            var rsRows = content.split(/\r?\n/).map(function (r) { return r.trim(); }).filter(function (r) { return /^RULE-SET\s*,/i.test(r); });
            var rsEntries = rsRows.map(function (r, i) {
                var parts = splitCSVRespectQuotes(r);
                return parts[1].trim() + ", opt-parser=true, tag=规则集-" + (i + 1) + (parts[2] ? ", force-policy=" + parts[2].trim() : "");
            });
            var restContent = content.split(/\r?\n/).filter(function (r) { return !/^RULE-SET\s*,/i.test(r.trim()); }).join("\n");
            var restResult = restContent.trim() ? processRules2(restContent, params, resource, report) : { rows: [] };
            notifyOnce("ℹ️ 检测到远程规则集", "发现 " + rsRows.length + " 条 RULE-SET 引用。点按通知，按列出的顺序确认添加。",
                addResourceUrl({ filter_remote: rsEntries }));
            flushNotify(params, resource, { count: "保留 " + restResult.rows.length + " 条" });
            finish({ content: restResult.rows.join("\n"), info: {} });
            return;
        }
        if (type === "filter" || type === "rewrite") {
            if (!params.relay) {
                var result = processRules2(content, params, resource, report);
                if (result.error) {
                    notifyOnce("❌ 未导入" + (type === "filter" ? "分流" : "重写") + "规则", result.error, undefined, true);
                    flushNotify(params, resource, { title: "❌ 未导入规则", count: "保留 0 条", body: "" });
                    finish({ error: result.error });
                    return;
                }
                if (report.urlRegexReject && !result.rows.length && !report.failures.length && !report.filtered) {
                    var urlRx = content.split(/\r?\n/).map(function (r) { return r.trim(); }).filter(Boolean);
                    var rxVal = urlRx.length === 1 ? (urlRx[0].split(",")[1] || "").trim() : "";
                    if (rxVal && /^[\x20-\x7e]+$/.test(rxVal) && !/^[*+?]/.test(rxVal)) {
                        finish({ error: "拒绝正则请通过重写资源导入。" });
                        return;
                    }
                }
                var kindLabel = type === "filter" ? "分流" : "重写";
                if (report.unrecognized) {
                    notifyOnce("❌ 无法识别资源内容", "请核对资源地址、返回格式和解析参数。", undefined, true);
                    flushNotify(params, resource, { title: "❌ 无法识别资源内容", count: "", body: "", formatLabel: report.formatLabel, noDbg: true });
                    finish({ error: "无法识别资源内容。请核对资源地址、返回格式和解析参数。" });
                    return;
                }
                var hostRow = result.rows.filter(function (r) { return /^hostname\s*=/i.test(r); })[0];
                var hostCount = hostRow ? hostRow.replace(/^hostname\s*=\s*/i, "").split(",").filter(function (x) { return x.trim(); }).length : 0;
                var ruleCount = result.rows.filter(function (r) { return !/^hostname\s*=/i.test(r) && !isDisabledRow(r); }).length;
                var compatReasons = { "PROCESS-NAME 暂无可靠的 Quantumult X 转换": 1 };
                var showCompat = params.ntf === "1" || params.cnt === "1" || ruleCount === 0;
                var normalFailures = report.failures.filter(function (f) { return !compatReasons[f.reason]; });
                var compatFailures = report.failures.filter(function (f) { return compatReasons[f.reason]; });
                var visibleFailures = showCompat ? (ruleCount > 0 ? normalFailures.concat(compatFailures) : report.failures) : normalFailures;
                var countParts = ["保留 " + ruleCount + " 条"];
                if (compatFailures.length && ruleCount > 0 && (params.ntf === "1" || params.cnt === "1")) countParts.push("兼容跳过 " + compatFailures.length + " 条");
                if (report.filtered) countParts.push("筛除 " + report.filtered + " 条");
                if (report.deduped) countParts.push("去重 " + report.deduped + " 条");
                if (report.warnings.length) countParts.push("行为变化 " + report.warnings.length + " 条");
                if (hostCount) countParts.push("主机名 " + hostCount + " 个");
                if (!result.rows.length && report.failures.length) countParts.push("跳过 " + report.failures.length + " 条");
                var secondary = function (reason) {
                    return /^(PROCESS-NAME|FINAL 规则|无法识别为分流规则|分流缺少匹配)/.test(reason) ? 1 : 0;
                };
                var groups = [];
                report.warnings.forEach(function (w) {
                    if (typeof w === "string") groups.push({ reason: w, rows: null });
                    else groups.push({ reason: w.reason, rows: [w.row] });
                });
                var fby = {}, forder = [];
                visibleFailures.forEach(function (f) {
                    if (!fby[f.reason]) { fby[f.reason] = []; forder.push(f.reason); }
                    fby[f.reason].push(f.row);
                });
                forder.sort(function (a, b) { return secondary(a) - secondary(b); });
                forder.forEach(function (reason) { groups.push({ reason: reason, rows: fby[reason] }); });
                var failBody = "";
                if (groups.length) {
                    var fnums = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨", "⑩"], fex = 0;
                    var shown = groups.slice(0, 3);
                    failBody = shown.map(function (g, gi) {
                        var head = (gi + 1) + "️⃣ " + g.reason + (g.rows ? " | " + g.rows.length + " 条" : "");
                        if (!g.rows) return head;
                        var uniqRows = g.rows.filter(function (r, i) { return g.rows.indexOf(r) === i; });
                        var outF = [head].concat(uniqRows.slice(0, 3).map(function (r) { return fnums[fex++] + " " + r; }));
                        if (g.rows.length > 3) outF.push(" ------------------" + (g.rows.length - 3) + "条未展开------------------");
                        return outF.join("\n");
                    }).join("\n");
                    var restCount = groups.slice(3).reduce(function (n, g) { return n + (g.rows ? g.rows.length : 1); }, 0);
                    if (restCount) failBody += "\n" + (restCount >= 10 ? "\u00a0" : "\u00a0\u00a0") + "--------------其他原因" + restCount + "条未展开--------------";
                }
                var preview = "";
                if (params.cnt === "1") {
                    preview = "规则预览\n" + result.rows.slice(0, 10).map(function (r, i) {
                        var label;
                        if (/^hostname\s*=/i.test(r)) label = "hostname";
                        else if (type === "filter") label = (noteBody(r).split(",")[0] || "").trim().toUpperCase();
                        else { var am = r.match(/\surl\s+(\S+)/); label = am ? am[1] : (r.split(/\s+/)[1] || ""); }
                        return "输出第 " + (i + 1) + " 行 | " + label;
                    }).join("\n") + (result.rows.length > 10 ? "\n另 " + (result.rows.length - 10) + " 条未展开" : "");
                }
                var disabledOnly = ruleCount === 0 && result.rows.length > 0 && !hostCount && !report.failures.length && !report.warnings.length && !report.filtered;
                var filteredOnly = ruleCount === 0 && report.filtered > 0 && !report.warnings.length;
                var emptyList = !result.rows.length && !report.failures.length && !report.warnings.length && !report.filtered;
                var body = failBody;
                if (disabledOnly) body = "1️⃣ 未识别到可导入的规则。";
                else if (filteredOnly) body = body ? body + "\n" + ((body.match(/^[1-9]️⃣/gm) || []).length + 1) + "️⃣ 请检查筛选参数。" : "1️⃣ 请检查筛选参数。";
                if (preview) body = body ? body + "\n\n" + preview : preview;
                var summary = {
                    title: emptyList ? "ℹ️ " + kindLabel + "列表为空"
                        : filteredOnly && type === "filter" ? "⚠️ 筛选后无" + kindLabel + "规则"
                        : normalFailures.length ? (result.rows.length ? "⚠️ " + normalFailures.length + " 条" + kindLabel + "规则未导入" : "❌ 未导入" + kindLabel + "规则")
                        : disabledOnly ? "❌ 未导入" + kindLabel + "规则"
                        : filteredOnly ? "⚠️ 筛选后无" + kindLabel + "规则"
                        : report.warnings.length ? "⚠️ " + kindLabel + "处理需检查"
                        : compatFailures.length && ruleCount === 0 ? "❌ 未导入" + kindLabel + "规则"
                        : compatFailures.length ? "ℹ️ " + kindLabel + "解析" + (params.cnt === "1" ? "明细" : "汇总")
                        : params.cnt === "1" ? "ℹ️ " + kindLabel + "解析明细" : "✅ " + kindLabel + "解析完成",
                    count: countParts.join(" | "),
                    body: body,
                    formatLabel: report.formatLabel,
                    force: !!normalFailures.length || !!report.warnings.length || disabledOnly ||
                        (filteredOnly && (params.ntf === "1" || params.cnt === "1")) ||
                        (!!compatFailures.length && (params.ntf === "1" || params.cnt === "1" || ruleCount === 0))
                };
                if (type === "rewrite" && !result.rows.length && (params.type === "module" || params.dst === "rewrite")) {
                    notifyOnce("❌ 未导入重写规则", "未识别到可导入的规则。", undefined, true);
                    flushNotify(params, resource, { title: "❌ 未导入重写规则", count: "保留 0 条", body: "" });
                    finish({ error: "资源中没有可导入的规则。" });
                    return;
                }
                flushNotify(params, resource, summary);
                if (!result.rows.length && report.failures.length && !(type === "filter" && report.filtered > 0)) {
                    finish({ error: "未能导入规则，共跳过 " + report.failures.length + " 条。请查看解析通知。" });
                    return;
                }
                finish({ content: result.rows.join("\n"), info: {} });
                return;
            }
        }
        /* 节点路径（含 relay） */
        parseNodes.unsupported = [];
        parseNodes.issues = [];
        parseNodes.adjustments = [];
        parseNodes.lastInfo = undefined;
        parseNodes.clashError = false;
        parseNodes.fatalError = null;
        parseNodes.fatalBody = null;
        parseNodes.emptyOK = false;
        parseNodes.resourceLink = resource.link || "";
        var nodes = parseNodes(content, params, resource.tag || "");
        if (parseNodes.fatalError) {
            flushNotify(params, resource, { title: "❌ 节点导入失败", count: "已导入 0 条", body: parseNodes.fatalBody || ("1️⃣ " + parseNodes.fatalError), force: true });
            finish({ error: parseNodes.fatalError });
            return;
        }
        if (!nodes.length && parseNodes.emptyOK) {
            flushNotify(params, resource, { count: "已导入 0 条" });
            finish({ content: "", info: parseNodes.lastInfo || {} });
            return;
        }
        if (parseNodes.clashError) {
            notifyOnce("❌ 节点导入失败", "节点解析中断，请检查资源格式与解析参数。", undefined, true);
            notifyOnce("❌ 节点导入失败", "无法读取 Clash 的 proxies 列表，请检查源配置。", undefined, true);
            flushNotify(params, resource, { title: "❌ 节点导入失败", count: "已导入 0 条", body: "" });
            finish({ error: "节点解析中断，请检查资源格式与解析参数。" });
            return;
        }
        if (params.__error) {
            notifyOnce("❌ 节点导入失败", params.__error, undefined, true);
            flushNotify(params, resource, { title: "❌ 节点导入失败", count: "已导入 0 条", body: "" });
            finish({ error: params.__error });
            return;
        }
        var issues = parseNodes.issues || [];
        var adjustments = parseNodes.adjustments || [];
        var counts = parseNodes.counts || {};
        if (!nodes.length && parseNodes.providerGuide) {
            flushNotify(params, resource, { count: "已导入 0 条" });
            finish({ content: "", info: {} });
            return;
        }
        if (!nodes.length && /^proxies:\s*\[\]\s*$/m.test(content)) {
            finish({ content: "", info: {} });
            return;
        }
        if (!nodes.length) {
            var skipped = issues.length;
            if (skipped && counts.filtered > 0 && parseNodes.rawCount > 0) {
                var fbody = "1️⃣ 请检查节点筛选参数。";
                var gbody = formatIssueGroups(issues, 2);
                if (gbody) fbody += "\n" + gbody.replace(/^[1-9]️⃣/gm, function (m) { return (Number(m[0]) + 1) + "️⃣"; });
                flushNotify(params, resource, { title: "⚠️ 筛选后无节点", count: "已导入 0 条 | 未导入 " + skipped + " 条 | 筛除 " + counts.filtered + " 条", body: fbody, force: true });
                finish({ content: "", info: {} });
                return;
            }
            var rawTrim = content.trim();
            var rawB64 = /^[A-Za-z0-9+/=_-]+$/.test(rawTrim) && rawTrim.length % 4 === 0 && (function () { try { return b64decode(rawTrim).indexOf("://") >= 0; } catch (e) { return false; } })();
            if (skipped && !rawB64 && issues.every(function (it) { return it.soft; }) &&
                remote && buildNum() >= 921 && !inRetry && params.UA !== "0" && (type === "server" || !type)) { uaRetry(); return; }
            if (!skipped && parseNodes.rawCount > 0) {
                var fcount = counts.filtered || parseNodes.rawCount;
                flushNotify(params, resource, { title: "ℹ️ 筛选后无节点", count: "已导入 0 条 | 筛除 " + fcount + " 条", body: "1️⃣ 请检查节点筛选参数。", force: params.ntf === "1" || params.cnt === "1" });
                finish({ content: "", info: {} });
                return;
            }
            if (!skipped && remote && buildNum() >= 921 && !inRetry && params.UA !== "0" && (type === "server" || !type)) { uaRetry(); return; }
            var failFlow = "";
            if (params.info === "1") {
                var fInfo = flowInfo(resource.info, {}) || parseNodes.lastInfo;
                if (fInfo) {
                    var fExp = fInfo.expire_date ? (/^\d+$/.test(String(fInfo.expire_date)) ? new Date(Number(fInfo.expire_date) * 1000).toISOString().slice(0, 10) : fInfo.expire_date) : "";
                    var fTotal = fInfo.total_bytes !== undefined ? fInfo.total_bytes : fInfo.bytes_used + fInfo.bytes_remaining;
                    failFlow = "流量 | 已用 " + (fInfo.bytes_used / 1073741824).toFixed(2) + " / " + (fTotal / 1073741824).toFixed(2) + " GB | 剩余 " + ((fInfo.bytes_remaining || 0) / 1073741824).toFixed(2) + " GB" + (fExp ? " | " + fExp + " 到期" : "");
                }
            }
            flushNotify(params, resource, { title: "❌ 节点导入失败", count: "已导入 0 条" + (skipped ? " | 未导入 " + skipped + " 条" : ""), body: formatIssueGroups(issues), flowLine: failFlow, force: true });
            finish({ error: skipped ? "未能导入节点，共跳过 " + skipped + " 条。请查看解析通知。" : "资源中没有可导入的节点。" });
            return;
        }
        if (params.relay) {
            var relayRows = nodes.map(function (line) {
                var m = line.match(/^[a-z0-9]+\s*=\s*([^:,]+)(?::\d+)?/i);
                var host = m ? m[1].trim() : "";
                if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return "ip-cidr," + host + "/32," + params.relay;
                if (host.indexOf(":") >= 0) return "ip6-cidr," + host + "/128," + params.relay;
                return "host-suffix," + host + "," + params.relay;
            });
            flushNotify(params, resource, { title: "✅ 代理链规则生成成功", count: "已生成 " + relayRows.length + " 条", body: nodes.join("\n") });
            finish({ content: relayRows.join("\n"), info: {} });
            return;
        }
        var flowParamInfo = params.flow ? flowInfo(null, params) : undefined;
        var info = flowParamInfo || parseNodes.lastInfo;
        var summaryInfo = info || (typeof resource.info === "string" ? flowInfo(resource.info, {}) : undefined);
        var groups = [];
        if (issues.length) groups.push.apply(groups, issues);
        else if (adjustments.length) groups.push.apply(groups, adjustments);
        var bodyParts = [];
        if (groups.length && (issues.length || params.ntf === "1" || params.cnt === "1")) bodyParts.push(formatIssueGroups(groups));
        if (!issues.length && counts.numbered && (params.ntf === "1" || params.cnt === "1"))
            bodyParts.push((bodyParts.length + 1) + "️⃣ 为 " + counts.numbered + " 个重名节点添加编号。");
        var fSrc = params.info === "1" ? (flowInfo(resource.info, {}) || parseNodes.lastInfo) : undefined;
        if (fSrc) {
            var gb = function (b) { return (b / 1073741824).toFixed(2) + " GB"; };
            var exp = fSrc.expire_date ? (/^\d+$/.test(String(fSrc.expire_date)) ? new Date(Number(fSrc.expire_date) * 1000).toISOString().slice(0, 10) : fSrc.expire_date) : "";
            var flowTotal = fSrc.total_bytes !== undefined ? fSrc.total_bytes : fSrc.bytes_used + fSrc.bytes_remaining;
            var flowLineText = "流量 | 已用 " + (fSrc.bytes_used / 1073741824).toFixed(2) + " / " + (flowTotal / 1073741824).toFixed(2) + " GB | 剩余 " + gb(fSrc.bytes_remaining || 0) + (exp ? " | " + exp + " 到期" : "");
        }
        var body = bodyParts.join("\n");
        var flowLineFinal = typeof flowLineText !== "undefined" ? flowLineText : "";
        if (params.cnt === "1") body = (body ? body + "\n\n" + (issues.length ? "保留节点\n" : "") : "") + nodes.join("\n");
        var skippedCount = issues.length;
        var countParts2 = [];
        if (skippedCount) {
            countParts2.push("未导入 " + skippedCount + " 条");
            if (counts.filtered) countParts2.push("筛除 " + counts.filtered + " 条");
        } else {
            countParts2.push("已导入 " + nodes.length + " 条");
            if (adjustments.length && (params.ntf === "1" || params.cnt === "1")) countParts2.push("连接调整 " + adjustments.length + " 条");
            if (counts.duplicates) countParts2.push("去重 " + counts.duplicates + " 条");
            if (counts.filtered) countParts2.push("筛除 " + counts.filtered + " 条");
        }
        flushNotify(params, resource, {
            title: skippedCount ? "⚠️ 已导入 " + nodes.length + " 条节点" : "✅ 节点导入成功",
            count: countParts2.join(" | "),
            body: body,
            flowLine: flowLineFinal,
            force: skippedCount > 0 || (params.info === "1" && params.flow === undefined && !!fSrc)
        });
        var resultInfo = {};
        if (info) Object.keys(info).forEach(function (k) { if (k !== "total_bytes") resultInfo[k] = info[k]; });
        var outResult = { content: b64encode(nodes.join("\n")), info: resultInfo };
        finish(outResult);
    } catch (e) {
        finish({ error: "解析失败: " + (e && e.message ? e.message : e) });
    }
}

