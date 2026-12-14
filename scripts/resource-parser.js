/**
 * Quantumult X 资源解析器（MinimaxFlora 版）
 * 功能对标 KOP-XIAO/QuantumultX 的 resource-parser.js，独立实现。
 * 参考与致谢：Shawn (KOP-XIAO) 及原项目致谢名单。
 * 用法：在 Quantumult X 配置 [general] 加入
 * resource_parser_url = http://qx.tatalvpai.vip/resource-parser.js
 * 参数写在订阅链接 # 后，& 连接，如 #emoji=1&tfo=1&in=香港+台湾
 */
"use strict";

var $parser = $parser || {};
function parserResourceType() {
    var t = (typeof $resource !== "undefined" && $resource && $resource.type) || "";
    if (t === "server" || t === "uri" || !t) return "server";
    if (t === "filter") return "filter";
    return "rewrite";
}
function parserSections() {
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
    var kind = parserResourceType();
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
$parser.hashSchema = function () { return { version: 1, sections: parserSections() }; };
$parser.hashToUI = function (hash) {
    var sections = parserSections(), known = {}, values = {}, unknown = [], seen = {};
    sections.forEach(function (g) { g.items.forEach(function (it) { known[it.key] = it; }); });
    String(hash || "").replace(/^#/, "").split("&").forEach(function (pair) {
        if (!pair) return;
        var i = pair.indexOf("=");
        if (i < 0) { unknown.push(pair); return; }
        var k = pair.slice(0, i), v = pair.slice(i + 1);
        if (seen[k]) return; seen[k] = 1;
        if (k === "tls-verification") k = "cert";
        if (k === "user-agent") { values.UA = "user-agent=" + v; return; }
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
                clone.options = it.options.concat([{ label: "保留现有值（" + values[it.key] + "）", value: values[it.key] }]);
            items.push(clone);
        });
        if (items.length) outSections.push({ type: "group", title: g.title, items: items });
    });
    return { version: 1, sections: outSections, unknown: unknown.join("&") };
};
$parser.uiToHash = function (values) {
    values = values || {};
    var sections = parserSections(), known = {}, parts = [];
    sections.forEach(function (g) { g.items.forEach(function (it) { known[it.key] = it; }); });
    var omitEmpty = { udp: 1, tfo: 1, aead: 1, "user-agent": 1 };
    Object.keys(known).forEach(function (k) {
        if (!(k in values)) return;
        var v = values[k], it = known[k];
        if (k === "UA") {
            if (v && /^UA=1$|^user-agent=.+/.test(v)) parts.push(v);
            else if (v === "UA=0") parts.push(v);
            return;
        }
        if (it.type === "tags") {
            var arr = Array.isArray(v) ? v : String(v || "").split("+");
            arr = arr.filter(Boolean);
            if (arr.length) parts.push(k + "=" + arr.map(function (x) { return encodeURIComponent(x).replace(/%2B/g, "+"); }).join("+"));
            return;
        }
        if (it.type === "switch") { parts.push(k + "=" + (v === true || v === "1" ? "1" : "")); return; }
        if (v == null) v = "";
        v = String(v);
        if (!v && omitEmpty[k]) return;
        if (!v && k === "policy") return;
        if (["checkurl", "regex", "regout", "policy", "relay"].indexOf(k) >= 0 && v) v = encodeURIComponent(v);
        else v = v.replace(/&/g, "%26");
        parts.push(k + "=" + v);
    });
    Object.keys(values).forEach(function (k) {
        if (known[k] || k === "__unknown" || k === "unknown") return;
        if (values[k] !== "" && values[k] != null) parts.push(k + "=" + String(values[k]).replace(/&/g, "%26"));
    });
    var unk = values.__unknown || values.unknown;
    if (unk) parts.push(unk);
    return parts.join("&");
};

function buildNum() {
    if (typeof $environment === "undefined" || !$environment) return 0;
    return Number(String($environment.version || "").split("build")[1]) || 0;
}
function gate(min) { var b = buildNum(); return !b || b >= min; }
function b64decode(s) {
    s = String(s).replace(/-/g, "+").replace(/_/g, "/").replace(/\s/g, "");
    while (s.length % 4) s += "=";
    if (typeof atob === "function") {
        var bin = atob(s), bytes = [];
        for (var i = 0; i < bin.length; i++) bytes.push(bin.charCodeAt(i));
        return decodeURIComponent(bytes.map(function (b) { return "%" + ("0" + b.toString(16)).slice(-2); }).join(""));
    }
    return Buffer.from(s, "base64").toString("utf8");
}
function b64encode(s) {
    if (typeof btoa === "function") return btoa(unescape(encodeURIComponent(s)));
    return Buffer.from(s, "utf8").toString("base64");
}
function safeDecode(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }

function parseParams(link, content) {
    var raw = "";
    var hashIdx = String(link || "").indexOf("#");
    if (hashIdx >= 0) raw = String(link).slice(hashIdx + 1);
    if (!raw && content) {
        var first = String(content).split(/\r?\n/)[0];
        if (/^#[A-Za-z][\w-]*=/.test(first)) raw = first.slice(1);
    }
    var params = {};
    raw.split("&").forEach(function (pair) {
        if (!pair) return;
        var i = pair.indexOf("=");
        var k = i < 0 ? pair : pair.slice(0, i);
        if (!(k in params)) params[k] = i < 0 ? "" : safeDecode(pair.slice(i + 1));
    });
    return params;
}

var REGIONS = [
    [/香港|Hong ?Kong|\bHK\b/i, "🇭🇰"], [/台湾|台灣|Taiwan|\bTW\b/i, "🇹🇼"],
    [/日本|Japan|Tokyo|Osaka|\bJP\b/i, "🇯🇵"], [/新加坡|Singapore|\bSG\b/i, "🇸🇬"],
    [/美国|美國|United States|America|\bUS\b/i, "🇺🇸"], [/韩国|韓國|Korea|Seoul|\bKR\b/i, "🇰🇷"],
    [/英国|英國|United Kingdom|London|\bUK\b|\bGB\b/i, "🇬🇧"], [/德国|德國|Germany|\bDE\b/i, "🇩🇪"],
    [/法国|法國|France|\bFR\b/i, "🇫🇷"], [/荷兰|荷蘭|Netherlands|\bNL\b/i, "🇳🇱"],
    [/加拿大|Canada|\bCA\b/i, "🇨🇦"], [/澳大利亚|澳洲|Australia|Sydney|\bAU\b/i, "🇦🇺"],
    [/印度|India|\bIN\b/i, "🇮🇳"], [/俄罗斯|俄羅斯|Russia|\bRU\b/i, "🇷🇺"],
    [/中国|中國|China|\bCN\b/i, "🇨🇳"], [/马来西亚|馬來西亞|Malaysia|\bMY\b/i, "🇲🇾"],
    [/泰国|泰國|Thailand|\bTH\b/i, "🇹🇭"], [/越南|Vietnam|\bVN\b/i, "🇻🇳"],
    [/菲律宾|菲律賓|Philippines|\bPH\b/i, "🇵🇭"], [/土耳其|Turkey|\bTR\b/i, "🇹🇷"],
    [/阿曼|Oman/i, "🇴🇲"],
    [/阿联酋|迪拜|UAE|Dubai/i, "🇦🇪"],
    [/沙特|Saudi/i, "🇸🇦"],
    [/卡塔尔|Qatar/i, "🇶🇦"],
    [/科威特|Kuwait/i, "🇰🇼"],
    [/巴林|Bahrain/i, "🇧🇭"],
    [/以色列|Israel/i, "🇮🇱"],
    [/埃及|Egypt/i, "🇪🇬"],
    [/南非|South Africa/i, "🇿🇦"],
    [/尼日利亚|Nigeria/i, "🇳🇬"],
    [/肯尼亚|Kenya/i, "🇰🇪"],
    [/巴西|Brazil/i, "🇧🇷"],
    [/阿根廷|Argentina/i, "🇦🇷"],
    [/智利|Chile/i, "🇨🇱"],
    [/墨西哥|Mexico/i, "🇲🇽"],
    [/秘鲁|Peru/i, "🇵🇪"],
    [/哥伦比亚|Colombia/i, "🇨🇴"],
    [/西班牙|Spain|Madrid/i, "🇪🇸"],
    [/意大利|Italy|Milan/i, "🇮🇹"],
    [/瑞士|Switzerland|Zurich/i, "🇨🇭"],
    [/瑞典|Sweden|Stockholm/i, "🇸🇪"],
    [/挪威|Norway/i, "🇳🇴"],
    [/丹麦|Denmark/i, "🇩🇰"],
    [/芬兰|Finland/i, "🇫🇮"],
    [/波兰|Poland|Warsaw/i, "🇵🇱"],
    [/奥地利|Austria|Vienna/i, "🇦🇹"],
    [/比利时|Belgium/i, "🇧🇪"],
    [/爱尔兰|Ireland|Dublin/i, "🇮🇪"],
    [/葡萄牙|Portugal/i, "🇵🇹"],
    [/希腊|Greece/i, "🇬🇷"],
    [/捷克|Czech|Prague/i, "🇨🇿"],
    [/匈牙利|Hungary/i, "🇭🇺"],
    [/罗马尼亚|Romania/i, "🇷🇴"],
    [/保加利亚|Bulgaria/i, "🇧🇬"],
    [/乌克兰|Ukraine|Kyiv/i, "🇺🇦"],
    [/冰岛|Iceland/i, "🇮🇸"],
    [/卢森堡|Luxembourg/i, "🇱🇺"],
    [/新西兰|New Zealand|Auckland/i, "🇳🇿"],
    [/印度尼西亚|印尼|Indonesia|Jakarta/i, "🇮🇩"],
    [/柬埔寨|Cambodia/i, "🇰🇭"],
    [/缅甸|Myanmar/i, "🇲🇲"],
    [/老挝|Laos/i, "🇱🇦"],
    [/孟加拉|Bangladesh/i, "🇧🇩"],
    [/巴基斯坦|Pakistan/i, "🇵🇰"],
    [/尼泊尔|Nepal/i, "🇳🇵"],
    [/斯里兰卡|Sri Lanka/i, "🇱🇰"],
    [/蒙古|Mongolia/i, "🇲🇳"],
    [/哈萨克斯坦|Kazakhstan/i, "🇰🇿"],
    [/乌兹别克斯坦|Uzbekistan/i, "🇺🇿"],
    [/格鲁吉亚|Georgia/i, "🇬🇪"],
    [/亚美尼亚|Armenia/i, "🇦🇲"],
    [/阿塞拜疆|Azerbaijan/i, "🇦🇿"],
    [/伊朗|Iran/i, "🇮🇷"],
    [/伊拉克|Iraq/i, "🇮🇶"],
    [/约旦|Jordan/i, "🇯🇴"],
    [/黎巴嫩|Lebanon/i, "🇱🇧"],
    [/摩洛哥|Morocco/i, "🇲🇦"],
    [/阿尔及利亚|Algeria/i, "🇩🇿"],
    [/突尼斯|Tunisia/i, "🇹🇳"],
    [/加纳|Ghana/i, "🇬🇭"],
    [/安哥拉|Angola/i, "🇦🇴"],
    [/埃塞俄比亚|Ethiopia/i, "🇪🇹"],
    [/乌拉圭|Uruguay/i, "🇺🇾"],
    [/巴拉圭|Paraguay/i, "🇵🇾"],
    [/玻利维亚|Bolivia/i, "🇧🇴"],
    [/厄瓜多尔|Ecuador/i, "🇪🇨"],
    [/委内瑞拉|Venezuela/i, "🇻🇪"],
    [/巴拿马|Panama/i, "🇵🇦"],
    [/哥斯达黎加|Costa Rica/i, "🇨🇷"],
    [/危地马拉|Guatemala/i, "🇬🇹"],
    [/古巴|Cuba/i, "🇨🇺"],
    [/牙买加|Jamaica/i, "🇯🇲"],
    [/立陶宛|Lithuania/i, "🇱🇹"],
    [/拉脱维亚|Latvia/i, "🇱🇻"],
    [/爱沙尼亚|Estonia/i, "🇪🇪"],
    [/克罗地亚|Croatia/i, "🇭🇷"],
    [/塞尔维亚|Serbia/i, "🇷🇸"],
    [/斯洛伐克|Slovakia/i, "🇸🇰"],
    [/斯洛文尼亚|Slovenia/i, "🇸🇮"],
    [/阿尔巴尼亚|Albania/i, "🇦🇱"],
    [/北马其顿|Macedonia/i, "🇲🇰"],
    [/波黑|Bosnia/i, "🇧🇦"],
    [/黑山|Montenegro/i, "🇲🇪"],
    [/摩尔多瓦|Moldova/i, "🇲🇩"],
    [/白俄罗斯|Belarus/i, "🇧🇾"],
    [/马耳他|Malta/i, "🇲🇹"],
    [/塞浦路斯|Cyprus/i, "🇨🇾"],
    [/澳门|澳門|Macau|Macao/i, "🇲🇴"],
    [/文莱|Brunei/i, "🇧🇳"],
    [/马尔代夫|Maldives/i, "🇲🇻"],
    [/斐济|Fiji/i, "🇫🇯"],
    [/巴布亚|Papua/i, "🇵🇬"],
    [/剩余流量|剩余|流量|套餐|到期|过期|重置/i, "🌈"],
    [/亚洲|Asia/i, "🌏"],
    [/欧洲|Europe/i, "🌍"],
    [/美洲|America洲/i, "🌎"],
    [/全球|Global|Anycast/i, "🌐"],
    [/深港|沪港|HKT|HGC|HKBN/i, "🇭🇰"],
    [/台北|Taipei|高雄/i, "🇹🇼"],
    [/东京|大阪|名古屋|福冈/i, "🇯🇵"],
    [/首尔|釜山/i, "🇰🇷"],
    [/洛杉矶|圣何塞|西雅图|芝加哥|达拉斯|纽约|凤凰城|硅谷|Los Angeles|San Jose|Seattle|Chicago|Dallas|New York/i, "🇺🇸"],
    [/伦敦|曼彻斯特/i, "🇬🇧"],
    [/法兰克福|柏林|慕尼黑/i, "🇩🇪"],
    [/巴黎/i, "🇫🇷"],
    [/阿姆斯特丹/i, "🇳🇱"],
    [/多伦多|温哥华|蒙特利尔/i, "🇨🇦"],
    [/悉尼|墨尔本|珀斯/i, "🇦🇺"],
    [/孟买|德里|班加罗尔/i, "🇮🇳"],
    [/莫斯科|圣彼得堡/i, "🇷🇺"],
    [/吉隆坡/i, "🇲🇾"],
    [/曼谷/i, "🇹🇭"],
    [/胡志明|河内/i, "🇻🇳"],
    [/马尼拉/i, "🇵🇭"],
    [/伊斯坦布尔/i, "🇹🇷"]
];
function regionFlag(name, mode) {
    for (var i = 0; i < REGIONS.length; i++) {
        if (REGIONS[i][0].test(name)) {
            var f = REGIONS[i][1];
            if (mode === "2" && f === "🇹🇼") f = "🇨🇳";
            return f;
        }
    }
    return "🏴‍☠️";
}
function stripFlags(name) {
    return name.replace(/[\u{1F1E6}-\u{1F1FF}]{2}|🏴‍☠️/gu, "").replace(/^\s+/, "");
}

function keywordMatch(name, expr) {
    return expr.split("+").some(function (orPart) {
        return orPart.split(/(?<!\\)\./).every(function (kw) {
            return name.toLowerCase().indexOf(kw.replace(/\\\./g, ".").toLowerCase()) >= 0;
        });
    });
}
function applyAssignments(text, expr, isRegex) {
    expr.split("+").forEach(function (item) {
        var i = item.indexOf("@");
        if (i < 0) return;
        var from = item.slice(0, i), to = item.slice(i + 1);
        if (isRegex) {
            try { text = text.replace(new RegExp(from, "gmi"), to); } catch (e) { /* invalid regex ignored */ }
        } else if (from === "" && to === "") {
            text = text.replace(/@/g, "");
        } else if (to === "☠️" || /☠️$/.test(item)) {
            from.replace(/☠️$/, "").split(/(?<!\\)\./).forEach(function (kw) {
                text = text.split(kw.replace(/\\\./g, ".")).join("");
            });
            text = text.replace(/\s{2,}/g, " ").trim();
        } else if (to === "" && from) {
            text = from + text;
        } else if (from === "") {
            text = text + to;
        } else if (to === "") {
            text = text.split(from).join("");
        } else {
            text = text.split(from).join(to);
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
    var m = uri.match(/^([a-z0-9+.-]+):\/\/([^#]*)(?:#(.*))?$/i);
    if (!m) return null;
    var rest = m[2], q = "";
    var qi = rest.indexOf("?");
    if (qi >= 0) { q = rest.slice(qi + 1); rest = rest.slice(0, qi); }
    return { scheme: m[1].toLowerCase(), rest: rest, query: parseQuery(q), tag: safeDecode(m[3] || "") };
}
function splitAuthority(rest) {
    var at = rest.lastIndexOf("@");
    var userinfo = at >= 0 ? rest.slice(0, at) : "";
    var hostport = (at >= 0 ? rest.slice(at + 1) : rest).split("/")[0];
    var host, port;
    if (hostport[0] === "[") {
        var end = hostport.indexOf("]");
        host = hostport.slice(1, end);
        port = hostport.slice(end + 2);
    } else {
        var ci = hostport.lastIndexOf(":");
        host = ci >= 0 ? hostport.slice(0, ci) : hostport;
        port = ci >= 0 ? hostport.slice(ci + 1) : "";
    }
    return { userinfo: userinfo, host: host, port: port };
}
function nodeLine(type, host, port, fields, tag) {
    var parts = [type + "=" + host + ":" + port];
    Object.keys(fields).forEach(function (k) {
        if (fields[k] !== undefined && fields[k] !== null && fields[k] !== "") parts.push(k + "=" + fields[k]);
    });
    parts.push("tag=" + (tag || type + " | " + host));
    return parts.join(", ");
}
function tlsFields(q, params, defaults) {
    var f = {};
    var insecure = q.allowInsecure === "1" || q.insecure === "1" || q["skip-cert-verify"] === "true";
    var sni = q.sni || q.peer || q.host || "";
    if (defaults && defaults.sni) sni = defaults.sni;
    if (sni) f["tls-host"] = sni;
    if (params.cert === "1") f["tls-verification"] = "true";
    else if (params.cert === "-1") f["tls-verification"] = "false";
    else if (params.cert) f["tls-verification"] = gate(938) ? params.cert : "true";
    else f["tls-verification"] = insecure ? "false" : "true";
    if (params.csha && gate(646)) f["tls-cert-sha256"] = params.csha;
    if (params.psha && gate(646)) f["tls-pubkey-sha256"] = params.psha;
    if (params.alpn && gate(712)) f.alpn = params.alpn;
    if (gate(771) && params.tsession === "0" || params.tsession === "2") f["tls-no-session-ticket"] = "true";
    if (gate(771) && params.tsession === "1" || params.tsession === "2") f["tls-no-session-reuse"] = "true";
    return f;
}
function commonFields(params, udpDefault) {
    var f = {};
    if (params.udp === "1") f["udp-relay"] = "true";
    else if (params.udp === "-1") f["udp-relay"] = "false";
    else if (udpDefault !== undefined) f["udp-relay"] = udpDefault ? "true" : "false";
    if (params.tfo === "1") f["fast-open"] = "true";
    else if (params.tfo === "-1") f["fast-open"] = "false";
    else f["fast-open"] = "false";
    if (!("udp-relay" in f)) f["udp-relay"] = "false";
    return f;
}
function merge(dst, src) { Object.keys(src).forEach(function (k) { dst[k] = src[k]; }); return dst; }

function convertSS(uri, params) {
    var p = splitURI(uri); if (!p) return null;
    var a = splitAuthority(p.rest), method, password;
    if (a.userinfo.indexOf(":") >= 0) {
        var ui = safeDecode(a.userinfo), ci = ui.indexOf(":");
        method = ui.slice(0, ci); password = ui.slice(ci + 1);
    } else {
        var decoded = b64decode(safeDecode(a.userinfo)), di = decoded.indexOf(":");
        method = decoded.slice(0, di); password = decoded.slice(di + 1);
    }
    if (!a.host || !a.port || !method) return null;
    var f = { method: method, password: password };
    var plugin = p.query.plugin || "";
    if (/obfs-local|simple-obfs/.test(plugin)) {
        var pq = parseQuery(plugin.split(";").slice(1).join("&"));
        if (pq.obfs === "http") { f.obfs = "http"; if (pq["obfs-host"]) f["obfs-host"] = pq["obfs-host"]; }
        if (pq.obfs === "tls") { f.obfs = "tls"; if (pq["obfs-host"]) f["obfs-host"] = pq["obfs-host"]; }
    }
    if (/v2ray-plugin/.test(plugin)) {
        var vq = parseQuery(plugin.split(";").slice(1).join("&"));
        f.obfs = vq.tls !== undefined ? "wss" : "ws";
        if (vq.host) f["obfs-host"] = vq.host;
        if (vq.path) f["obfs-uri"] = vq.path;
        if (f.obfs === "wss") merge(f, tlsFields({ sni: vq.host || "" }, params));
    }
    merge(f, commonFields(params));
    if (params.uot === "1" && gate(665)) f["udp-over-tcp"] = "true";
    return nodeLine("shadowsocks", a.host, a.port, f, p.tag);
}
function convertSSR(uri, params) {
    var body = b64decode(uri.slice(6).split("#")[0]);
    var m = body.match(/^(.+):(\d+):([^:]*):([^:]*):([^:]*):([^/?]+)(?:\/\?(.*))?$/);
    if (!m) return null;
    var q = parseQuery(m[7] || "");
    var f = {
        method: m[4], password: b64decode(m[6]),
        "ssr-protocol": m[3], obfs: m[5]
    };
    if (q.protoparam) f["ssr-protocol-param"] = b64decode(q.protoparam);
    if (q.obfsparam) f["obfs-host"] = b64decode(q.obfsparam);
    merge(f, commonFields(params));
    if (params.uot === "1" && gate(665)) f["udp-over-tcp"] = "true";
    return nodeLine("shadowsocks", m[1], m[2], f, q.remarks ? b64decode(q.remarks) : "");
}
function convertVMess(uri, params) {
    var body = uri.slice(8).split("#")[0];
    var cfg;
    try { cfg = JSON.parse(b64decode(body)); } catch (e) { return null; }
    if (!cfg.add || !cfg.port || !cfg.id) return null;
    var cipher = (cfg.scy || "auto").toLowerCase();
    if (cipher === "auto") cipher = "aes-128-gcm";
    var f = { method: cipher, password: cfg.id };
    var net = (cfg.net || "tcp").toLowerCase();
    var tls = cfg.tls === "tls";
    if (net === "ws") {
        f.obfs = tls ? "wss" : "ws";
        if (cfg.host) f["obfs-host"] = cfg.host;
        if (cfg.path) f["obfs-uri"] = cfg.path;
    } else if (net === "http") {
        f.obfs = "http";
        if (cfg.host) f["obfs-host"] = cfg.host;
        if (cfg.path) f["obfs-uri"] = cfg.path;
    } else if (net !== "tcp") {
        return null;
    } else if (tls) {
        f["over-tls"] = "true";
    }
    if (tls || f.obfs === "wss") merge(f, tlsFields({ sni: cfg.sni || cfg.host || "", allowInsecure: cfg.allowInsecure ? "1" : "" }, params));
    var aead = params.aead === "-1" ? false : !(cfg.aid && Number(cfg.aid) > 0);
    f.aead = aead ? "true" : "false";
    merge(f, commonFields(params));
    return nodeLine("vmess", cfg.add, cfg.port, f, cfg.ps || "");
}
function convertVLESS(uri, params) {
    var p = splitURI(uri); if (!p) return null;
    var a = splitAuthority(p.rest), q = p.query;
    if (!a.host || !a.port || !a.userinfo) return null;
    var f = { method: "none", password: safeDecode(a.userinfo) };
    var type = (q.type || "tcp").toLowerCase(), security = (q.security || "").toLowerCase();
    if (type === "ws") {
        f.obfs = security === "tls" || security === "reality" ? "wss" : "ws";
        if (q.host) f["obfs-host"] = q.host;
        if (q.path) f["obfs-uri"] = q.path;
    } else if (type === "http") {
        f.obfs = "http";
        if (q.host) f["obfs-host"] = q.host;
        if (q.path) f["obfs-uri"] = q.path;
    } else if (type !== "tcp") return null;
    else if (security === "tls" || security === "reality") f["over-tls"] = "true";
    if (security === "reality") {
        if (q.pbk) f["reality-base64-pubkey"] = q.pbk;
        if (q.sid) f["reality-hex-shortid"] = q.sid;
        if (q.sni) f["tls-host"] = q.sni;
    } else if (security === "tls" || f.obfs === "wss") {
        merge(f, tlsFields(q, params));
    }
    merge(f, commonFields(params));
    return nodeLine("vless", a.host, a.port, f, p.tag);
}
function convertTrojan(uri, params) {
    var p = splitURI(uri); if (!p) return null;
    var a = splitAuthority(p.rest), q = p.query;
    if (!a.host || !a.port) return null;
    var f = { password: safeDecode(a.userinfo) };
    if ((q.type || "").toLowerCase() === "ws") {
        f.obfs = "wss";
        if (q.host) f["obfs-host"] = q.host;
        if (q.path) f["obfs-uri"] = q.path;
    } else f["over-tls"] = "true";
    merge(f, tlsFields(q, params));
    merge(f, commonFields(params));
    return nodeLine("trojan", a.host, a.port, f, p.tag);
}
function convertAnyTLS(uri, params) {
    var p = splitURI(uri); if (!p) return null;
    var a = splitAuthority(p.rest);
    if (!a.host || !a.port) return null;
    var f = { password: safeDecode(a.userinfo), "over-tls": "true" };
    merge(f, tlsFields(p.query, params));
    merge(f, commonFields(params, true));
    return nodeLine("anytls", a.host, a.port, f, p.tag);
}
function convertHTTP(uri, params, socks) {
    var p = splitURI(uri); if (!p) return null;
    var a = splitAuthority(p.rest);
    if (!a.host || !a.port) return null;
    var user = "", pass = "";
    if (a.userinfo) {
        var ui = a.userinfo;
        if (ui.indexOf(":") < 0) { try { ui = b64decode(ui); } catch (e) { /* keep */ } }
        var ci = ui.indexOf(":");
        user = safeDecode(ci >= 0 ? ui.slice(0, ci) : ui);
        pass = ci >= 0 ? safeDecode(ui.slice(ci + 1)) : "";
    }
    var f = {};
    if (user) f.username = user;
    if (pass) f.password = pass;
    var tls = p.scheme === "https" || p.scheme === "ssocks";
    if (tls) { f["over-tls"] = "true"; merge(f, tlsFields(p.query, params)); }
    if (params.tfo === "1") f["fast-open"] = "true";
    if (params.tfo === "-1") f["fast-open"] = "false";
    if (!socks) f["udp-relay"] = "false";
    return nodeLine(socks ? "socks5" : "http", a.host, a.port, f, p.tag);
}
function convertHY2(uri, params) {
    var p = splitURI(uri); if (!p) return null;
    var a = splitAuthority(p.rest), q = p.query;
    if (!a.host || !a.port) return null;
    var f = { password: safeDecode(a.userinfo) };
    merge(f, tlsFields(q, params));
    if (q.obfs === "gecko" || q["gecko-password"]) f["gecko-password"] = q["gecko-password"] || q["obfs-password"] || "";
    else if (q.obfs === "salamander") f["salamander-password"] = q["obfs-password"] || "";
    else if (q.obfs && q.obfs !== "none") { f.obfs = q.obfs; if (q["obfs-password"]) f["obfs-password"] = q["obfs-password"]; }
    if (q.mport || q["port-hopping"]) f["port-hopping"] = q.mport || q["port-hopping"];
    if (q["hop-interval"] || q["port-hopping-interval"]) f["port-hopping-interval"] = q["hop-interval"] || q["port-hopping-interval"];
    if (q.down || q["download-bandwidth"]) f["download-bandwidth"] = String(q.down || q["download-bandwidth"]).replace(/[^0-9.]/g, "");
    merge(f, commonFields(params, true));
    return nodeLine("hysteria2", a.host, a.port, f, p.tag);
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
        case "socks": case "socks5": case "ssocks": return convertHTTP(uri, params, true);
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
function clashToQX(n, params) {
    var type = (n.type || "").toLowerCase();
    var host = n.server, port = n.port, tag = n.name;
    if (!host || !port) return null;
    var f = {};
    if (type === "ss") {
        f = { method: n.cipher, password: n.password };
        if (n.plugin === "obfs") { f.obfs = n["plugin-opts.mode"] || "http"; }
        merge(f, commonFields(params, n.udp === "true"));
        return nodeLine("shadowsocks", host, port, f, tag);
    }
    if (type === "ssr") {
        f = { method: n.cipher, password: n.password, "ssr-protocol": n.protocol, obfs: n.obfs };
        if (n["protocol-param"]) f["ssr-protocol-param"] = n["protocol-param"];
        if (n["obfs-param"]) f["obfs-host"] = n["obfs-param"];
        merge(f, commonFields(params, n.udp === "true"));
        return nodeLine("shadowsocks", host, port, f, tag);
    }
    if (type === "vmess" || type === "vless") {
        f = { method: type === "vless" ? "none" : (n.cipher === "auto" ? "aes-128-gcm" : n.cipher || "aes-128-gcm"), password: n.uuid };
        if (n.network === "ws") {
            f.obfs = n.tls === "true" ? "wss" : "ws";
            if (n["ws-opts.path"]) f["obfs-uri"] = n["ws-opts.path"];
        } else if (n.tls === "true") f["over-tls"] = "true";
        if (n.tls === "true") merge(f, tlsFields({ sni: n.servername || n.sni || "", "skip-cert-verify": n["skip-cert-verify"] }, params));
        if (type === "vmess") f.aead = n.alterId && Number(n.alterId) > 0 ? "false" : "true";
        merge(f, commonFields(params, n.udp === "true"));
        return nodeLine(type, host, port, f, tag);
    }
    if (type === "trojan" || type === "anytls") {
        f = { password: n.password, "over-tls": "true" };
        merge(f, tlsFields({ sni: n.sni || "", "skip-cert-verify": n["skip-cert-verify"] }, params));
        merge(f, commonFields(params, n.udp === "true"));
        return nodeLine(type, host, port, f, tag);
    }
    if (type === "http" || type === "socks5") {
        if (n.username) f.username = n.username;
        if (n.password) f.password = n.password;
        if (n.tls === "true") { f["over-tls"] = "true"; merge(f, tlsFields({ sni: n.sni || "", "skip-cert-verify": n["skip-cert-verify"] }, params)); }
        return nodeLine(type, host, port, f, tag);
    }
    if (type === "hysteria2" || type === "hy2") {
        f = { password: n.password };
        merge(f, tlsFields({ sni: n.sni || "", "skip-cert-verify": n["skip-cert-verify"] }, params));
        if (n.obfs) { f.obfs = n.obfs; if (n["obfs-password"]) f["obfs-password"] = n["obfs-password"]; }
        merge(f, commonFields(params, true));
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
function processNodes(lines, params, resourceTag) {
    var out = lines.filter(Boolean);
    if (params.sfilter) {
        try { out = runUserScript(params.sfilter, out, "sfilter"); } catch (e) { notifyOnce("⚠️ 节点处理需检查", "脚本筛选失败，请检查 sfilter 参数。"); }
    }
    if (params.in) out = out.filter(function (l) { return keywordMatch(nodeTag(l), params.in); });
    if (params.out) out = out.filter(function (l) { return !keywordMatch(nodeTag(l), params.out); });
    if (params.regex) { var r1 = new RegExp(params.regex, "i"); out = out.filter(function (l) { return r1.test(l); }); }
    if (params.regout) { var r2 = new RegExp(params.regout, "i"); out = out.filter(function (l) { return !r2.test(l); }); }
    out = out.map(function (line, idx) {
        var tag = nodeTag(line);
        if (params.rrname) tag = applyAssignments(tag, params.rrname, false);
        if (params.delreg) { try { tag = tag.replace(new RegExp(params.delreg, "g"), ""); } catch (e) { /* ignore */ } }
        line = setNodeTag(line, tag);
        if (params.replace) line = applyAssignments(line, params.replace, true);
        tag = nodeTag(line);
        if (params.rename) tag = expandPlaceholders(applyAssignments(tag, params.rename, false), line, idx, params, resourceTag);
        if (params.emoji === "1" || params.emoji === "2") tag = regionFlag(tag, params.emoji) + " " + stripFlags(tag);
        if (params.emoji === "-1") tag = stripFlags(tag);
        if (params.ptn) tag = applyPtn(tag, params.ptn);
        if (params.npt) tag = applyNpt(tag, params.npt);
        if (params.host) {
            var hostVal = params.host.replace(/☠️$/, "");
            if (/tls-host=/.test(line)) line = line.replace(/tls-host=[^,]*/, "tls-host=" + hostVal);
            else if (/obfs-host=/.test(line)) line = line.replace(/obfs-host=[^,]*/, "obfs-host=" + hostVal);
            else if (/☠️$/.test(params.host)) line = line.replace(/, tag=/, ", tls-host=" + hostVal + ", tag=");
        }
        if (params.cap === "1") tag = tag.toUpperCase();
        if (params.cap === "-1") tag = tag.toLowerCase();
        if (params.cap === "2") tag = tag.replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
        if (params.suffix === "1" || params.suffix === "-1") {
            var sl = TYPE_LABELS[nodeTypeOf(line)] || [nodeTypeOf(line)];
            var glyph = "「" + applyPtn(sl[0], "3") + "」";
            tag = params.suffix === "1" ? tag + " " + glyph : glyph + " " + tag;
        }
        if (params.tls13 === "1" && !/tls13=/.test(line)) line = line.replace(/, tag=/, ", tls13=true, tag=");
        if (params.obfs === "vhttp") line = line.replace(/obfs=[^,]*/, "obfs=vmess-http");
        if (params.obfs === "shttp") line = line.replace(/obfs=[^,]*/, "obfs=shadowsocks-http");
        return setNodeTag(line, tag);
    });
    if (params.sort === "1") out.sort(function (a, b) { return nodeTag(a).localeCompare(nodeTag(b)); });
    if (params.sort === "-1") out.sort(function (a, b) { return nodeTag(b).localeCompare(nodeTag(a)); });
    if (params.sort === "x") out.sort(function () { return Math.random() - 0.5; });
    if (params.sort && /[<>]/.test(params.sort)) out = sortGrouped(out, params.sort);
    if (params.sortx === "1" || params.sortx === "-1") {
        var dir = params.sortx === "1" ? 1 : -1;
        out = out.map(function (l, i) { return { l: l, i: i }; }).sort(function (a, b) {
            var ga = nodeTag(a.l).replace(/[0-9]+$/, ""), gb = nodeTag(b.l).replace(/[0-9]+$/, "");
            return ga === gb ? dir * nodeTag(a.l).localeCompare(nodeTag(b.l)) || a.i - b.i : a.i - b.i;
        }).map(function (x) { return x.l; });
    }
    if (params.srename) {
        try { out = runUserScript(params.srename, out, "srename"); } catch (e) { notifyOnce("✅ 节点导入成功", "脚本重命名失败，请检查 srename 参数。"); }
    }
    if (params.del === "1") {
        var dseen = {};
        out = out.filter(function (line) { var t = nodeTag(line); if (dseen[t]) return false; dseen[t] = 1; return true; });
    }
    var seen = {};
    out = out.map(function (line, idx) {
        var tag = nodeTag(line);
        if (seen[tag]) { seen[tag]++; line = setNodeTag(line, tag + " " + seen[tag]); }
        else seen[tag] = 1;
        if (params.checkurl) line = line + ", server_check_url=" + params.checkurl;
        return line;
    });
    return out;
}

function parseNodes(content, params, resourceTag) {
    var text = content.trim();
    var lines = [];
    var sip = parseSIP008(text, params);
    if (sip) { lines = sip.lines; parseNodes.lastInfo = sip.info; return processNodes(lines, params, resourceTag); }
    var ssd = parseSSD(text, params);
    if (ssd) return processNodes(ssd, params, resourceTag);
    var decoded = text;
    if (!/:\/\//.test(text) && !/\n/.test(text) && /^[A-Za-z0-9+/=_-]+$/.test(text.replace(/\s/g, ""))) {
        try { var d = b64decode(text); if (/:\/\//.test(d) || /^proxies:/m.test(d)) decoded = d; } catch (e) { /* keep */ }
    }
    if (/^proxies:/m.test(decoded) || /^proxy-providers:/m.test(decoded)) {
        var yaml = parseYAML(decoded);
        var providers = yaml["proxy-providers"] || {};
        var pnames = Object.keys(providers);
        if (pnames.length) notifyOnce("✅ 节点导入成功", "Clash provider " + pnames.length + " 个未导入 | HTTP 地址无效或指向当前资源。");
        var proxies = yaml.proxies || [];
        lines = proxies.map(function (n) {
            var flat = flattenClashNode(n);
            if ((flat.type || "").toLowerCase() === "mieru") {
                return nodeLine("mieru", flat.server, flat.port, { username: flat.username || "", password: flat.password || "", "udp-relay": "false" }, flat.name);
            }
            if (UNSUPPORTED_SCHEMES[(flat.type || "").toLowerCase()]) { parseNodes.unsupported = (parseNodes.unsupported || []).concat(flat.type); return null; }
            return clashToQX(flat, params);
        });
        return processNodes(lines, params, resourceTag);
    }
    var sections = extractConfigSections(decoded);
    var proxyRows = null;
    ["proxy", "proxies", "server"].forEach(function (k) { if (sections[k] && sections[k].some(function (r) { return r.trim(); })) proxyRows = sections[k]; });
    var rows = proxyRows || decoded.split(/\r?\n/);
    rows.forEach(function (row) {
        row = row.trim();
        if (!row || row[0] === "#" || row[0] === ";") return;
        if (/^(shadowsocks|vmess|vless|trojan|anytls|http|socks5|hysteria2|mieru)\s*=/.test(row)) { lines.push(row); return; }
        var scheme = (row.match(/^([a-z0-9+.-]+):\/\//i) || [])[1];
        if (scheme && UNSUPPORTED_SCHEMES[scheme.toLowerCase()]) { parseNodes.unsupported = (parseNodes.unsupported || []).concat(row); return; }
        if (scheme && (scheme.toLowerCase() === "mieru" || scheme.toLowerCase() === "mierus")) {
            var ml = convertMieru(row, params); if (ml) lines.push(ml); return;
        }
        var converted = convertURI(row, params);
        if (converted) { lines.push(converted); return; }
        var named = parseNamedNodeLine(row, params);
        if (named && named.unsupported) { parseNodes.unsupported = (parseNodes.unsupported || []).concat(row); return; }
        if (named) lines.push(named);
    });
    return processNodes(lines, params, resourceTag);
}

function processRules(content, params, isFilter) {
    var hostnames = [];
    var rows = content.split(/\r?\n/).map(function (r) { return r.trim(); }).filter(function (r) {
        return r && r[0] !== "#" && r[0] !== ";";
    });
    rows = rows.filter(function (row) {
        var hn = row.match(/^hostname\s*=\s*(.*)$/i);
        if (hn) {
            hn[1].split(",").forEach(function (h) { h = h.trim(); if (h) hostnames.push(h); });
            return false;
        }
        return true;
    });
    if (params.inhn) hostnames = hostnames.filter(function (h) { return keywordMatch(h, params.inhn); });
    if (params.outhn) hostnames = hostnames.filter(function (h) { return !keywordMatch(h, params.outhn); });
    if (params.in) rows = rows.filter(function (r) { return keywordMatch(r, params.in); });
    if (params.out) rows = rows.filter(function (r) { return !keywordMatch(r, params.out); });
    if (params.regex) { var r1 = new RegExp(params.regex, "i"); rows = rows.filter(function (r) { return r1.test(r); }); }
    if (params.regout) { var r2 = new RegExp(params.regout, "i"); rows = rows.filter(function (r) { return !r2.test(r); }); }
    if (params.replace) rows = rows.map(function (r) { return applyAssignments(r, params.replace, true); });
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
        if (params.pset) {
            var maps = params.pset.split("+").map(function (item) {
                var i = item.indexOf("@");
                return i < 0 ? null : { re: new RegExp(item.slice(0, i), "i"), policy: item.slice(i + 1) };
            }).filter(Boolean);
            rows = rows.map(function (row) {
                var parts = row.split(",").map(function (s) { return s.trim(); });
                maps.forEach(function (m) { if (m.re.test(parts[1] || "") || m.re.test(parts[2] || "")) parts[2] = m.policy; });
                return parts.join(", ");
            });
        }
    }
    var seen = {}, deduped = [];
    rows.forEach(function (r) { if (!seen[r]) { seen[r] = 1; deduped.push(r); } });
    if (hostnames.length) {
        var hseen = {}, uniq = [];
        hostnames.forEach(function (h) { if (!hseen[h]) { hseen[h] = 1; uniq.push(h); } });
        deduped.push("hostname=" + uniq.join(", "));
    }
    return deduped;
}


/* ---- 长尾补齐：字形/占位符/脚本/排序分组 ---- */
var SUPER_SMALL = { a: "ᵃ", b: "ᵇ", c: "ᶜ", d: "ᵈ", e: "ᵉ", f: "ᶠ", g: "ᵍ", h: "ʰ", i: "ⁱ", j: "ʲ", k: "ᵏ", l: "ˡ", m: "ᵐ", n: "ⁿ", o: "ᵒ", p: "ᵖ", r: "ʳ", s: "ˢ", t: "ᵗ", u: "ᵘ", v: "ᵛ", w: "ʷ", x: "ˣ", y: "ʸ", z: "ᶻ" };
var SMALL_CAPS = { a: "ᴬ", b: "ᴮ", c: "ᴰ", d: "ᴰ", e: "ᴱ", f: "ᶠ", g: "ᴳ", h: "ᴴ", i: "ᴵ", j: "ᴶ", k: "ᴷ", l: "ᴸ", m: "ᴹ", n: "ᴺ", o: "ᴼ", p: "ᴾ", q: "ᵠ", r: "ᴿ", s: "ˢ", t: "ᵀ", u: "ᵁ", v: "ⱽ", w: "ᵂ", x: "ˣ", y: "ʸ", z: "ᶻ" };
function glyphLetter(ch, style) {
    var up = ch.toUpperCase(), lo = ch.toLowerCase(), code = up.charCodeAt(0) - 65;
    if (code < 0 || code > 25) return ch;
    switch (String(style)) {
        case "1": return String.fromCodePoint(0x1F170 + code);
        case "2": return String.fromCodePoint(0x1F130 + code);
        case "3": return String.fromCodePoint(0x1D400 + code);
        case "4": return String.fromCodePoint(0x1D5EE + code);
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
        case "3": return d === 0 ? "⓪" : String.fromCodePoint(0x24F5 + d - 1);
        case "4": return String.fromCodePoint(0x1D7D8 + d);
        case "5": return "⁰¹²³⁴⁵⁶⁷⁸⁹"[d];
        case "6": return "₀₁₂₃₄₅₆₇₈₉"[d];
        case "7": return String.fromCodePoint(0x1D7CE + d);
        case "8": return String.fromCodePoint(0x1D7F6 + d);
        default: return ch;
    }
}
function applyPtn(text, style) { return String(text).replace(/[A-Za-z]/g, function (c) { return glyphLetter(c, style); }); }
function applyNpt(text, style) { return String(text).replace(/[0-9]/g, function (c) { return glyphDigit(c, style); }); }
var TYPE_LABELS = { shadowsocks: ["ss", "SS"], vmess: ["vmess", "VM"], vless: ["vless", "VL"], trojan: ["trojan", "TR"], anytls: ["anytls", "AT"], http: ["http", "HT"], socks5: ["socks5", "SK"], hysteria2: ["hysteria2", "HY"], mieru: ["mieru", "MI"] };
function nodeTypeOf(line) { var m = String(line).match(/^([a-z0-9]+)\s*=/i); return m ? m[1].toLowerCase() : ""; }
function typeGlyph(label, style, short) {
    var text = short ? label.toUpperCase() : label.toLowerCase();
    switch (String(style)) {
        case "0": return applyPtn(text, "3");
        case "1": return applyPtn(text.toUpperCase(), "3");
        case "2": return text.split("").map(function (c) { return String.fromCodePoint(0x1F150 + c.toLowerCase().charCodeAt(0) - 97); }).join("");
        case "3": return text.split("").map(function (c) { return String.fromCodePoint(0x1F170 + c.toLowerCase().charCodeAt(0) - 97); }).join("");
        case "4": return text.split("").map(function (c) { return String.fromCodePoint(0x24D0 + c.toLowerCase().charCodeAt(0) - 97); }).join("");
        case "5": return applyPtn(text.toUpperCase(), "2");
        case "6": return applyPtn(text.toUpperCase(), "5");
        case "7": return applyPtn(text, "7");
        case "8": return text.toUpperCase();
        default: return text;
    }
}
function expandPlaceholders(text, line, index, params, resourceTag) {
    var type = nodeTypeOf(line), labels = TYPE_LABELS[type] || [type, type.toUpperCase()];
    if (/ssr-protocol=/.test(line)) labels = ["ssr", "SR"];
    var out = String(text);
    out = out.replace(/\$type([0-8])s/g, function (_, s) { return typeGlyph(labels[1], s, true); });
    out = out.replace(/\$types/g, labels[1]);
    out = out.replace(/\$typeu/g, applyPtn(labels[1], "8"));
    out = out.replace(/\$type([0-8])/g, function (_, s) { return typeGlyph(labels[0], s, false); });
    out = out.replace(/\$type/g, labels[0].toUpperCase());
    out = out.replace(/\$index([0-8])/g, function (_, s) { return s === "0" ? String(index + 1) : applyNpt(String(index + 1), s); });
    out = out.replace(/\$index/g, String(index + 1));
    out = out.replace(/\$emoji([12])?/g, function (_, s) { return regionFlag(nodeTag(line), s || "1"); });
    out = out.replace(/\$tag([0-8])([0-8])?/g, function (_, a, b) {
        var t = resourceTag || "";
        if (b) return applyNpt(applyPtn(t, a), b);
        return applyPtn(t, a);
    });
    out = out.replace(/\$tag/g, resourceTag || "");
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
    if (!Array.isArray(out) || out.length !== servers.length) throw new Error("script result length mismatch");
    if (kind === "sfilter") return servers.filter(function (_, i) { return !!out[i]; });
    return servers.map(function (l, i) { return setNodeTag(l, String(out[i])); });
}
function sortGrouped(lines, expr) {
    var gt = expr.indexOf(">") >= 0;
    var keys = expr.split(gt ? ">" : "<").map(function (s) { return s.trim(); }).filter(Boolean);
    function rank(line) {
        for (var i = 0; i < keys.length; i++) {
            var hit;
            try { hit = new RegExp(keys[i], "i").test(line); } catch (e) { hit = line.indexOf(keys[i]) >= 0; }
            if (hit) return gt ? i : keys.length - i;
        }
        return gt ? keys.length : 0;
    }
    return lines.map(function (l, i) { return { l: l, i: i, r: rank(l) }; })
        .sort(function (a, b) { return a.r - b.r || a.i - b.i; })
        .map(function (x) { return x.l; });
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
                } else { arr.push(flow(rest)); pos++; }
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
            if (val === "") parsed = pos < lines.length && indentOf(lines[pos]) > ind ? parseBlock(ind + 1) : null;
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
    var udp = boolOpt(o["udp-relay"], undefined), tfo = boolOpt(o["fast-open"] || o.tfo, undefined);
    function finish(t) {
        if (params.udp === "1") f["udp-relay"] = "true"; else if (params.udp === "-1") f["udp-relay"] = "false";
        else if (udp !== undefined) f["udp-relay"] = udp ? "true" : "false";
        if (params.tfo === "1") f["fast-open"] = "true"; else if (params.tfo === "-1") f["fast-open"] = "false";
        else if (tfo !== undefined) f["fast-open"] = tfo ? "true" : "false";
        else f["fast-open"] = "false";
        return nodeLine(t, host, port, f, name);
    }
    function tls(sni) {
        f["over-tls"] = "true";
        if (sni) f["tls-host"] = sni;
        f["tls-verification"] = params.cert === "-1" || boolOpt(o["skip-cert-verify"], false) ? "false" : "true";
        if (params.cert && params.cert !== "1" && params.cert !== "-1") f["tls-verification"] = params.cert;
    }
    if (type === "ss" || type === "shadowsocks") {
        f.method = o["encrypt-method"] || o.method || "aes-256-gcm";
        f.password = o.password || "";
        if (o.obfs) { f.obfs = o.obfs; if (o["obfs-host"]) f["obfs-host"] = o["obfs-host"]; if (o["obfs-uri"]) f["obfs-uri"] = o["obfs-uri"]; }
        return finish("shadowsocks");
    }
    if (type === "vmess" || type === "vless") {
        f.password = o.username || o.uuid || "";
        f.method = type === "vless" ? "none" : (o["encrypt-method"] || "aes-128-gcm");
        var ws = boolOpt(o.ws, false);
        if (ws) {
            f.obfs = boolOpt(o.tls, false) ? "wss" : "ws";
            if (o["ws-path"]) f["obfs-uri"] = o["ws-path"];
            var wh = (o["ws-headers"] || "").match(/Host\s*:\s*([^,;]+)/i);
            if (wh) f["obfs-host"] = wh[1].trim();
            if (f.obfs === "wss") { f["tls-verification"] = boolOpt(o["skip-cert-verify"], false) ? "false" : "true"; }
        } else if (boolOpt(o.tls, false)) tls(o.sni || o["tls-host"]);
        if (type === "vmess") f.aead = boolOpt(o["vmess-aead"], true) ? "true" : "false";
        return finish(type);
    }
    if (type === "trojan") { f.password = o.password || ""; tls(o.sni); if (boolOpt(o.ws, false)) { f.obfs = "wss"; delete f["over-tls"]; if (o["ws-path"]) f["obfs-uri"] = o["ws-path"]; } return finish("trojan"); }
    if (type === "anytls") { f.password = o.password || ""; tls(o.sni); return finish("anytls"); }
    if (type === "http" || type === "https" || type === "socks5" || type === "socks5-tls") {
        if (o.username) f.username = o.username;
        if (o.password) f.password = o.password;
        var isTls = type === "https" || type === "socks5-tls" || boolOpt(o.tls, false);
        f["over-tls"] = isTls ? "true" : "false";
        if (isTls) { if (o.sni) f["tls-host"] = o.sni; f["tls-verification"] = boolOpt(o["skip-cert-verify"], false) ? "false" : "true"; }
        if (type.indexOf("http") === 0) f["udp-relay"] = "false";
        qxType = type.indexOf("socks") === 0 ? "socks5" : "http";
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
function parseNamedNodeLine(row, params) {
    var m = row.match(/^([^=]+?)\s*=\s*(.+)$/);
    if (!m) return null;
    var name = m[1].trim();
    var parts = splitCSVRespectQuotes(m[2]);
    if (parts.length < 3) return null;
    var type = parts[0].trim().toLowerCase();
    var known = ["ss", "shadowsocks", "vmess", "vless", "trojan", "anytls", "http", "https", "socks5", "socks5-tls", "hysteria2", "hy2", "mieru", "ssr", "tuic", "wireguard", "snell"];
    if (known.indexOf(type) < 0) return null;
    if (type === "tuic" || type === "wireguard" || type === "snell") return { unsupported: type, raw: row };
    var host = parts[1].trim(), port = parts[2].trim();
    var rest = parts.slice(3);
    var o = kvOptions(rest);
    /* Loon positional: cipher,"password" */
    if ((type === "shadowsocks" || type === "ss") && rest.length && rest[0].indexOf("=") < 0) {
        o.method = rest[0].trim();
        if (rest[1]) o.password = stripQuotes(rest[1].trim());
        o = merge(o, kvOptions(rest.slice(2)));
        if (o.udp !== undefined) o["udp-relay"] = o.udp;
        if (o["fast-open"] === undefined && o.tfo !== undefined) o["fast-open"] = o.tfo;
        if (o.obfs === undefined && o["obfs-name"]) o.obfs = o["obfs-name"];
        if (o["obfs-host"] === undefined && o["obfs-host"]) o["obfs-host"] = o["obfs-host"];
    }
    if ((type === "vmess" || type === "vless") && rest.length && rest[0].indexOf("=") < 0) {
        o["encrypt-method"] = rest[0].trim() === "auto" ? "aes-128-gcm" : rest[0].trim();
        if (rest[1]) o.username = stripQuotes(rest[1].trim());
        o = merge(o, kvOptions(rest.slice(2)));
        if (o.transport === "ws") o.ws = "true";
        if (o.host && !o["ws-headers"]) o["ws-headers"] = "Host:" + o.host;
        if (o.path) o["ws-path"] = o.path;
        if (o["over-tls"] !== undefined) o.tls = o["over-tls"];
        if (o["tls-name"]) o.sni = o["tls-name"];
        if (o.udp !== undefined) o["udp-relay"] = o.udp;
    }
    if (type === "trojan" && rest.length && rest[0].indexOf("=") < 0) {
        o.password = stripQuotes(rest[0].trim());
        o = merge(o, kvOptions(rest.slice(1)));
        if (o["tls-name"]) o.sni = o["tls-name"];
        if (o.transport === "ws") o.ws = "true";
        if (o.path) o["ws-path"] = o.path;
    }
    if ((type === "http" || type === "https" || type === "socks5") && rest.length && rest[0].indexOf("=") < 0) {
        o.username = stripQuotes(rest[0].trim());
        if (rest[1]) o.password = stripQuotes(rest[1].trim());
        o = merge(o, kvOptions(rest.slice(2)));
        if (o["over-tls"] !== undefined) o.tls = o["over-tls"];
        if (o["tls-name"]) o.sni = o["tls-name"];
    }
    if (type === "mieru") {
        var mo = kvOptions(rest);
        var mf = { username: mo.username || "", password: mo.password || "", "udp-relay": "false" };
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
    if (!data || !Array.isArray(data.servers)) return null;
    var lines = data.servers.map(function (s) {
        var f = { password: s.password || "", method: s.method || "aes-256-gcm" };
        if (s.plugin) {
            var pq = parseQuery(String(s.plugin_opts || "").replace(/;/g, "&"));
            if (/obfs/.test(s.plugin)) { f.obfs = pq.obfs || "http"; if (pq["obfs-host"]) f["obfs-host"] = pq["obfs-host"]; }
            if (/v2ray/.test(s.plugin)) { f.obfs = pq.tls !== undefined ? "wss" : "ws"; if (pq.host) f["obfs-host"] = pq.host; if (pq.path) f["obfs-uri"] = pq.path; }
        }
        return nodeLine("shadowsocks", s.server, s.server_port, f, s.remarks || s.id || "");
    });
    var info;
    if (data.bytes_used !== undefined || data.bytes_remaining !== undefined) {
        info = { bytes_used: Number(data.bytes_used || 0), bytes_remaining: Number(data.bytes_remaining || 0), expire_date: data.expiry || data.expire_date || "" };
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
    var p = splitURI(uri); if (!p) return null;
    var a = splitAuthority(p.rest);
    if (!a.host || !a.port) return null;
    var ui = a.userinfo, user = "", pass = "";
    var ci = ui.indexOf(":");
    user = safeDecode(ci >= 0 ? ui.slice(0, ci) : ui);
    pass = ci >= 0 ? safeDecode(ui.slice(ci + 1)) : "";
    var f = { username: user, password: pass, "udp-relay": "false" };
    return nodeLine("mieru", a.host, a.port, f, p.tag);
}
var UNSUPPORTED_SCHEMES = { tuic: "TUIC", wireguard: "WireGuard", snell: "Snell", hysteria: "Hysteria", naive: "NaiveProxy" };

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
        var valStr = typeof val === "string" && !/^(true|false|null|-?\d)/.test(val) ? JSON.stringify(val) : String(val);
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
        } else {
            payload.split(",").forEach(function (item) {
                var i = item.indexOf("=");
                if (i > 0) pairs.push([item.slice(0, i).trim(), item.slice(i + 1).trim()]);
            });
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
    if (o["data-type"] === "tiny-gif") return pattern + " url reject-img";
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
    ["max-size", "argument", "binary-body-mode", "timeout"].forEach(function (k) {
        if (o[k] !== undefined) report.warnings.push("脚本选项 " + k + " 需核对: " + pattern);
    });
    var body = boolOpt(o["requires-body"], false);
    return pattern + " url script-" + phase + (body ? "-body " : "-header ") + scriptPath;
}
function convertBodyRewriteRow(row) {
    var m = row.match(/^http-(response|request)\s+(\S+)\s+(.+)$/);
    if (!m) return null;
    var phase = m[1], pattern = m[2], rest = m[3];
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
    var m = row.match(/^(\S+)\s+header-replace\s+([^:]+):\s*(.+)$/);
    if (!m) return null;
    return m[1] + " url request-header (.+\\r\\n)" + m[2].trim() + ":.+(\\r\\n) request-header $1" + m[2].trim() + ": " + m[3].trim() + "$2";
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
function isRuleRow(row) {
    return /^(DOMAIN|HOST|IP-CIDR|IP6-CIDR|GEOIP|FINAL|MATCH|URL-REGEX|DOMAIN-REGEX|USER-AGENT|PROCESS-NAME|DEST-PORT|SRC-PORT|PROTOCOL|RULE-SET|DOMAIN-SET|AND|OR|NOT)[,-]/i.test(row) || /^(host|ip-cidr|ip6-cidr|geoip|final|user-agent)[,-]/i.test(row);
}
function convertRuleRow(row, params, defaultPolicy) {
    var orM = row.match(/^OR,\(\((.+)\)\),(.+)$/i);
    if (orM) {
        return orM[1].split(/\),\(/).map(function (inner) {
            return convertRuleRow(inner.replace(/^\(|\)$/g, "") + "," + orM[2].trim(), params, defaultPolicy);
        }).join("\n");
    }
    if (/^(AND|NOT)[,\(]/i.test(row.trim())) return null;
    var parts = splitCSVRespectQuotes(row).map(function (s) { return s.trim(); });
    if (parts.length < 2) return row;
    if (/^(FINAL|MATCH)$/i.test(parts[0])) return "final, " + (params.policy || parts[1]);
    var type = parts[0];
    if (/^URL-REGEX$/i.test(type)) {
        var pol = (parts[2] || "").toUpperCase();
        if (pol === "REJECT") return parts[1] + " url reject-200";
        return row;
    }
    if (/^DOMAIN-REGEX$/i.test(type)) {
        var pat = parts[1].replace(/^\^/, "").replace(/\$$/, "").replace(/\\\./g, ".").replace(/\.\*/g, "*");
        return "host-wildcard, " + pat + ", " + (parts[2] || defaultPolicy || "Shawn");
    }
    type = type.replace(/^DOMAIN(?=-|$)/i, "host").replace(/^ip-cidr6$/i, "ip6-cidr");
    parts[0] = type;
    var modifiers = ["no-resolve", "pre-matching", "extended-matching", "force-cellular", "multi-interface", "multi-interface-balance"];
    var kept = [parts[0], parts[1]];
    var policy = null, extra = [];
    parts.slice(2).forEach(function (p) {
        if (modifiers.indexOf(p.toLowerCase()) >= 0) { if (/force-cellular|multi-interface/.test(p)) extra.push(p); return; }
        if (/^via-interface=/.test(p)) { extra.push(p); return; }
        if (policy === null) policy = p;
    });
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
        if (extra.length) { report.failures.push({ row: JSON.stringify(group), reason: "含不支持字段 " + extra.join(",") }); return; }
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
        return { bytes_used: used, bytes_remaining: total > 0 ? Math.max(total - used, 0) : 1, expire_date: exp };
    }
    if (typeof info === "string" && info) {
        var kv = {};
        info.split(";").forEach(function (part) { var i = part.indexOf("="); if (i > 0) kv[part.slice(0, i).trim()] = Number(part.slice(i + 1)); });
        if (kv.total > 0) return { bytes_used: (kv.upload || 0) + (kv.download || 0), bytes_remaining: Math.max(kv.total - (kv.upload || 0) - (kv.download || 0), 0), expire_date: kv.expire || 0 };
    }
    if (info && typeof info === "object") {
        var up = Number(info.upload || 0), down = Number(info.download || 0), tot = Number(info.total || 0);
        if (tot > 0) return { bytes_used: up + down, bytes_remaining: Math.max(tot - up - down, 0), expire_date: info.expire || "" };
    }
    return undefined;
}


var notifyQueue = [];
function notifyOnce(title, body, openUrl) { notifyQueue.push({ title: title, body: body, openUrl: openUrl }); }
function addResourceUrl(resources) {
    return "quantumult-x:///add-resource?remote-resource=" + encodeURIComponent(JSON.stringify(resources));
}
function flushNotify(params, resource, summary) {
    if (typeof $notify !== "function") return;
    var tag = String(resource.tag || "资源").slice(0, 40);
    if (/https?:\/\/|token|password|passwd|secret/i.test(tag)) tag = "资源";
    var dbg = params.dbg === "1" || params.type === "X";
    if (params.cnt === "1" && summary) {
        $notify(summary.title, tag + (summary.count ? " | " + summary.count : ""), (summary.body || "") + (dbg ? "\n识别格式 | " + (resource.type || "server") : ""));
        return;
    }
    if (notifyQueue.length && params.ntf !== "0") {
        var first = notifyQueue[0];
        var body = notifyQueue.slice(0, 3).map(function (n, i) { return (i + 1) + "️⃣ " + n.body; }).join("\n");
        if (notifyQueue.length > 3) body += "\n—— " + (notifyQueue.length - 3) + "条未展开 ——";
        if (dbg) body += "\n识别格式 | " + (resource.type || "server");
        var opts = first.openUrl ? { "open-url": first.openUrl } : undefined;
        if (opts) $notify(first.title, tag, body, opts);
        else $notify(first.title, tag, body);
        return;
    }
    if ((params.ntf === "1" || params.info === "1" || dbg) && summary)
        $notify(summary.title, tag + (summary.count ? " | " + summary.count : ""), (summary.body || "") + (dbg ? "\n识别格式 | " + (resource.type || "server") : ""));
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
        /^\s*\[(Remote Proxy|Remote Rule|Remote Rewrite|Proxy Chain)\]/im.test(content);
    function handleRow(row, section) {
        row = row.trim();
        if (!row || row[0] === "#" || row[0] === ";") return;
        var hn = row.match(/^hostname\s*=\s*(.*)$/i);
        if (hn) {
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
            if (dstFilter || resource.type === "rewrite" || loon) {
                if (/^URL-REGEX|^DOMAIN-REGEX/i.test(row) || isRuleRow(row)) { out.push(convertRuleRow(row, params, loon ? "DIRECT" : undefined)); return; }
            }
            if (dstFilter) { report.failures.push({ row: row, reason: "无法识别为分流规则" }); return; }
            out.push(convertRuleRow(row, params, loon ? "DIRECT" : undefined));
            return;
        }
        if (dstFilter) { report.failures.push({ row: row, reason: "无法识别为分流规则" }); return; }
        var converted = null;
        if (section === "body rewrite" || /^http-(response|request)\s+\S+\s+\S+\s+\S+/.test(row) && !/script-path=/.test(row)) {
            var br = convertBodyRewriteRow(row);
            if (br) { br.forEach(function (r) { out.push(r); }); return; }
        }
        if (/json-(jq|del|replace)|http-(response|request)-jq/.test(row)) {
            if (buildNum() && buildNum() < 845) { report.failures.push({ row: row, reason: "jsonjq 需要 Quantumult X build 845 或更新版本" }); return; }
            converted = convertJsonJQRow(row);
        }
        if (!converted && /data-type=/.test(row)) converted = convertMapLocalRow(row, report);
        if (!converted && section === "map local") converted = convertLegacyMapLocal(row, report);
        if (!converted && (/script-path=/.test(row) || /type=(http-request|http-response|cron)/.test(row))) converted = convertSurgeScriptRow(row, report);
        if (!converted) converted = convertHeaderReplaceRow(row);
        if (!converted && loon) converted = convertLoonRewriteRow(row, report);
        if (!converted) converted = convertURLRewriteRow(row);
        if (!converted && isRuleRow(row)) {
            if (buildNum() && buildNum() < 844 && resource.type === "rewrite") {
                report.failures.push({ row: row, reason: "重写资源混合分流需要 Quantumult X build 844 或更新版本" }); return;
            }
            converted = convertRuleRow(row, params, loon ? "DIRECT" : undefined);
        }
        if (converted) out.push(converted);
        else if (converted === null) report.failures.push({ row: row, reason: "未识别到此条目的可靠 Quantumult X 转换语法" });
    }
    if (hasSections) {
        Object.keys(sections).forEach(function (sec) {
            if (["proxy", "proxies", "general", "policy", "proxy group", "remote proxy", "remote rule", "remote rewrite", "proxy chain"].indexOf(sec) >= 0) return;
            sections[sec].forEach(function (row) { handleRow(row, sec); });
        });
    } else {
        content.split(/\r?\n/).forEach(function (row) { handleRow(row, "rewrite"); });
    }
    if (params.inhn) hostnames = hostnames.filter(function (h) { return keywordMatch(h, params.inhn); });
    if (params.outhn) hostnames = hostnames.filter(function (h) { return !keywordMatch(h, params.outhn); });
    var seen = {}, uniq = [];
    hostnames.forEach(function (h) { if (!seen[h]) { seen[h] = 1; uniq.push(h); } });
    return { rows: out, hostnames: uniq, disabled: disabled };
}
function applyRuleFilters(rows, params, isRewrite) {
    var disabled = [];
    var hide = params.hide !== undefined && params.hide !== "1";
    function disableForm(row) {
        if (/ url /.test(row)) return row.replace(" url ", " - ");
        return "-" + row;
    }
    if (params.in || params.out) {
        rows = rows.filter(function (row) {
            var inHit = !params.in || keywordMatch(row, params.in);
            var outHit = params.out && keywordMatch(row, params.out);
            var keep = inHit && !outHit;
            if (!keep && hide) {
                if (isRewrite || outHit) disabled.push(disableForm(row));
            }
            return keep;
        });
    }
    if (params.regex) { var r1 = new RegExp(params.regex, "i"); rows = rows.filter(function (r) { return r1.test(r); }); }
    if (params.regout) { var r2 = new RegExp(params.regout, "i"); rows = rows.filter(function (r) { return !r2.test(r); }); }
    return disabled.concat(rows);
}
function processRules2(content, params, resource, report) {
    var isFilter = resource.type === "filter";
    var dstFilter = params.dst === "filter";
    var v2 = isFilter || params.dst !== "rewrite" ? convertV2rayNRules(content, params, report) : null;
    if (v2 && v2.error) return v2;
    var rows, hostnames = [];
    if (v2) {
        rows = v2.rows.map(function (r) { return params.policy ? convertRuleRow(r, params) : r; });
    } else if (isModuleContent(content, params) || params.dst) {
        var mod = processModule(content, params, resource, report, dstFilter);
        rows = mod.rows; hostnames = mod.hostnames;
    } else if (params.type === "domain-set" || (isFilter && content.split(/\r?\n/).every(function (r) { return !r.trim() || r.trim()[0] === "#" || ruleListEntry(r, true, "X") !== null; }))) {
        var exact = params.type === "domain-set";
        rows = [];
        content.split(/\r?\n/).forEach(function (r) {
            r = r.trim();
            if (!r || r[0] === "#" || r[0] === ";") return;
            if (isRuleRow(r)) { rows.push(convertRuleRow(r, params)); return; }
            var entry = ruleListEntry(r, exact, params.policy || "Shawn");
            if (entry) rows.push(entry);
            else report.failures.push({ row: r, reason: "无法识别为分流规则" });
        });
    } else if (isFilter) {
        rows = [];
        content.split(/\r?\n/).forEach(function (r) {
            r = r.trim();
            if (!r || r[0] === "#" || r[0] === ";") return;
            rows.push(isRuleRow(r) ? convertRuleRow(r, params) : r);
        });
        if (params.pset) {
            var maps2 = params.pset.split("+").map(function (item) {
                var i = item.indexOf("@");
                return i < 0 ? null : { re: new RegExp(item.slice(0, i), "i"), policy: item.slice(i + 1) };
            }).filter(Boolean);
            rows = rows.map(function (row) {
                var parts = row.split(",").map(function (x) { return x.trim(); });
                maps2.forEach(function (m) { if (m.re.test(parts[1] || "") || m.re.test(parts[2] || "")) parts[2] = m.policy; });
                return parts.join(", ");
            });
        }
        rows = applyRuleFilters(rows, params, false);
        var seen2 = {}, dedup2 = [];
        rows.forEach(function (r) { if (!seen2[r]) { seen2[r] = 1; dedup2.push(r); } });
        return { rows: dedup2 };
    } else {
        var base = processRules(content, params, isFilter);
        return { rows: base };
    }
    if (params.replace) rows = rows.map(function (r) { return applyAssignments(r, params.replace, true); });
    if (params.cdn) rows = rows.map(function (r) {
        return r.replace(/https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/([^/]+)\//g, "https://fastly.jsdelivr.net/gh/$1/$2@$3/");
    });
    if (params.pset && isFilter) {
        var maps = params.pset.split("+").map(function (item) {
            var i = item.indexOf("@");
            return i < 0 ? null : { re: new RegExp(item.slice(0, i), "i"), policy: item.slice(i + 1) };
        }).filter(Boolean);
        rows = rows.map(function (row) {
            if (!isRuleRow(row)) return row;
            var parts = row.split(",").map(function (s) { return s.trim(); });
            maps.forEach(function (m) { if (m.re.test(parts[1] || "") || m.re.test(parts[2] || "")) parts[2] = m.policy; });
            return parts.join(", ");
        });
    }
    rows = applyRuleFilters(rows, params, !isFilter);
    var seen = {}, deduped = [];
    rows.forEach(function (r) { if (!seen[r]) { seen[r] = 1; deduped.push(r); } });
    if (hostnames.length) deduped.push("hostname=" + hostnames.join(", "));
    return { rows: deduped };
}
function profileResources(content, params, resource) {
    var sections = extractConfigSections(content);
    var hasRemote = ["server_remote", "filter_remote", "rewrite_remote", "remote proxy", "remote rule", "remote rewrite"]
        .some(function (k) { return sections[k] && sections[k].some(function (r) { return /https?:\/\//.test(r); }); });
    if (!hasRemote && params.profile === undefined) return null;
    var sel = "111";
    if (params.profile !== undefined) {
        var v = String(params.profile);
        if (/^[01]{3}$/.test(v) && v !== "000") sel = v;
        else if (v === "1") sel = "001";
        else if (v === "8") sel = "010";
        else if (v === "9") sel = "011";
        else sel = "111";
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
    if (!Object.keys(resources).length) return null;
    var openUrl = buildNum() && buildNum() < 670 ? undefined : addResourceUrl(resources);
    notifyOnce("ℹ️ 检测到完整配置", counts.join(" | ") + (openUrl ? "，点按通知添加远程资源。" : "，请从配置中复制所需资源并手动添加。"), openUrl);
    return { content: "" };
}
function convertLoonRemote(row, outKey) {
    var parts = splitCSVRespectQuotes(row);
    var url = parts[0].trim();
    var o = kvOptions(parts.slice(1));
    var hash = [];
    if (o.udp !== undefined) hash.push("udp=" + (boolOpt(o.udp, false) ? "1" : "-1"));
    if (o["fast-open"] !== undefined) hash.push("tfo=" + (boolOpt(o["fast-open"], false) ? "1" : "-1"));
    if (o["skip-cert-verify"] !== undefined) hash.push("cert=" + (boolOpt(o["skip-cert-verify"], false) ? "-1" : "1"));
    if (hash.length) url += "#" + hash.join("&");
    var out = [url, "opt-parser=true"];
    if (o.tag) out.push("tag=" + o.tag);
    if (o["update-interval"]) out.push("update-interval=" + o["update-interval"]);
    if (o.policy) out.push("force-policy=" + o.policy);
    if (o.enabled !== undefined) out.push("enabled=" + o.enabled);
    return out.join(", ");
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
        $done({ retry: { user_agent: agent } });
    }
    if (remote && buildNum() >= 921 && !inRetry && (params.UA === "1" || params["user-agent"])) { uaRetry(); return; }
    try {
        if (!params.relay && !params.dst) {
            var prof = profileResources(content, params, resource);
            if (prof) { flushNotify(params, resource); $done(prof); return; }
        }
        var trimmed = content.trim();
        if (/^https?:\/\/\S+$/.test(trimmed) && type === "server") {
            var url = addResourceUrl({ server_remote: [trimmed + ", opt-parser=true, tag=扫码订阅-" + Date.now()] });
            notifyOnce("ℹ️ 疑似节点订阅链接", "点按通知，在节点资源添加页确认订阅地址。", url);
            flushNotify(params, resource);
            $done({ content: "" });
            return;
        }
        var loonImport = (resource.link || "").match(/(?:nsloon\.com\/openloon\/import|loon:\/\/import)\?(plugin|nodelist|rules|sub)=([^&]+)/);
        if (loonImport) {
            var target = safeDecode(loonImport[2]);
            var key = loonImport[1] === "plugin" ? "rewrite_remote" : loonImport[1] === "rules" ? "filter_remote" : "server_remote";
            var res = {}; res[key] = [target + ", opt-parser=true, tag=重新添加的资源"];
            notifyOnce("ℹ️ Loon 导入链接", "点按通知，按对应分类添加资源。", addResourceUrl(res));
            flushNotify(params, resource);
            $done({ content: "" });
            return;
        }
        if (type === "filter" || type === "rewrite") {
            var moduleLike = isModuleContent(content, params);
            if (type === "filter" && moduleLike && params.dst !== "filter" && !params.relay) {
                var res2 = { rewrite_remote: [(resource.link || "") + ", opt-parser=true, tag=重新添加的资源"] };
                notifyOnce("⚠️ 资源添加类型有误", "检测为重写资源，点按通知按重写分类重新添加。", buildNum() && buildNum() < 670 ? undefined : addResourceUrl(res2));
                flushNotify(params, resource);
                $done({ content: "" });
                return;
            }
            if (!params.relay) {
                var result = processRules2(content, params, resource, report);
                if (result.error) { $done({ error: result.error }); return; }
                report.failures.forEach(function (f) { notifyOnce("⚠️ 规则处理需检查", f.reason + "\n" + f.row); });
                report.warnings.forEach(function (w) { notifyOnce("⚠️ 规则处理需检查", w); });
                var summary = { title: "✅ 规则导入成功", count: "保留 " + result.rows.length + " 条", body: result.rows.slice(0, 10).join("\n") };
                flushNotify(params, resource, summary);
                $done({ content: result.rows.join("\n") });
                return;
            }
        }
        /* 节点路径（含 relay） */
        parseNodes.unsupported = [];
        parseNodes.lastInfo = undefined;
        var nodes = parseNodes(content, params, resource.tag || "");
        if (!nodes.length) {
            if (remote && buildNum() >= 921 && !inRetry && params.UA !== "0" && type === "server") { uaRetry(); return; }
            (parseNodes.unsupported || []).slice(0, 3).forEach(function (row) {
                notifyOnce("❌ 节点导入失败", "Quantumult X 版本暂未支持此协议\n" + row);
            });
            flushNotify(params, resource);
            $done({ error: "未能导入节点，共跳过 " + Math.max((parseNodes.unsupported || []).length, 1) + " 条。请查看解析通知。" });
            return;
        }
        if ((parseNodes.unsupported || []).length) {
            notifyOnce("⚠️ 节点处理需检查", "跳过不支持协议 " + parseNodes.unsupported.length + " 条");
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
            $done({ content: relayRows.join("\n") });
            return;
        }
        var info = flowInfo(resource.info, params) || parseNodes.lastInfo;
        var body = params.cnt === "1" ? nodes.join("\n") : "";
        if (params.info === "1" && info) {
            var gb = function (b) { return (b / 1073741824).toFixed(2) + " GB"; };
            var exp = info.expire_date ? (/^\d+$/.test(String(info.expire_date)) ? new Date(Number(info.expire_date) * 1000).toISOString().slice(0, 10) : info.expire_date) : "";
            body = (body ? body + "\n" : "") + "流量 | 已用 " + gb(info.bytes_used || 0) + " / 总量 " + gb((info.bytes_used || 0) + (info.bytes_remaining || 0)) + " | 剩余 " + gb(info.bytes_remaining || 0) + (exp ? " | " + exp + " 到期" : "");
        }
        flushNotify(params, resource, { title: "✅ 节点导入成功", count: "已导入 " + nodes.length + " 条", body: body });
        var outResult = { content: params.b64 === "0" ? nodes.join("\n") : b64encode(nodes.join("\n")), info: info || {} };
        $done(outResult);
    } catch (e) {
        $done({ error: "解析失败: " + (e && e.message ? e.message : e) });
    }
}

if (typeof $resource !== "undefined" && typeof $done === "function") main();
if (typeof module !== "undefined" && module.exports) {
    module.exports = { parseParams: parseParams, convertURI: convertURI, parseNodes: parseNodes, processRules: processRules, processRules2: processRules2, parseYAML: parseYAML, applyPtn: applyPtn, applyNpt: applyNpt, b64encode: b64encode, b64decode: b64decode };
}
