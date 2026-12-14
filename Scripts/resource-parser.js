/**
 * Quantumult X 资源解析器（MinimaxFlora 版）
 * 功能对标 KOP-XIAO/QuantumultX 的 resource-parser.js，独立实现。
 * 参考与致谢：Shawn (KOP-XIAO) 及原项目致谢名单。
 * 用法：在 Quantumult X 配置 [general] 加入
 * resource_parser_url = https://raw.githubusercontent.com/MinimaxFlora/QuantumultX/main/Scripts/resource-parser.js
 * 参数写在订阅链接 # 后，& 连接，如 #emoji=1&tfo=1&in=香港+台湾
 */
"use strict";

var $parser = $parser || {};
$parser.hashSchema = function () {
    function sel(key, label, options) { return { type: "select", key: key, label: label, options: options }; }
    function sw(key, label) { return { type: "switch", key: key, label: label, onValue: "1", offValue: "" }; }
    function txt(key, label) { return { type: "text", key: key, label: label }; }
    var tri = [{ label: "沿用来源", value: "" }, { label: "强制开启", value: "1" }, { label: "强制关闭", value: "-1" }];
    if (typeof resourceType !== "undefined" && resourceType === "filter") {
        return [
            { title: "规则筛选", items: [txt("in", "保留关键词"), txt("out", "禁用关键词"), txt("regex", "正则保留"), txt("regout", "正则删除")] },
            { title: "策略", items: [txt("policy", "指定策略组"), txt("pset", "策略映射"), txt("replace", "正则替换")] },
            { title: "通知", items: [sw("cnt", "规则预览")] }
        ];
    }
    if (typeof resourceType !== "undefined" && resourceType === "rewrite") {
        return [
            { title: "规则筛选", items: [txt("in", "保留关键词"), txt("out", "禁用关键词"), txt("inhn", "保留主机名"), txt("outhn", "删除主机名")] },
            { title: "规则编辑", items: [txt("replace", "正则替换"), sw("cdn", "GitHub 脚本转 jsDelivr")] },
            { title: "通知", items: [sw("cnt", "规则预览")] }
        ];
    }
    return [
        { title: "节点筛选", items: [txt("in", "保留关键词"), txt("out", "删除关键词"), txt("regex", "正则保留"), txt("regout", "正则删除")] },
        { title: "命名排序", items: [sel("emoji", "地区旗帜", [{ label: "沿用", value: "" }, { label: "添加", value: "1" }, { label: "添加（国行）", value: "2" }, { label: "移除", value: "-1" }]), txt("rename", "重命名"), txt("replace", "正则替换"), sel("sort", "排序", [{ label: "原序", value: "" }, { label: "正序", value: "1" }, { label: "逆序", value: "-1" }, { label: "随机", value: "x" }])] },
        { title: "连接设置", items: [sel("udp", "UDP 转发", tri), sel("tfo", "TCP 快速打开", tri), sel("cert", "证书验证", tri), txt("checkurl", "测速 URL")] },
        { title: "通知流量", items: [sw("info", "流量通知"), sw("cnt", "节点明细")] }
    ];
};
$parser.hashToUI = function (hash) {
    var values = {}, unknown = [];
    String(hash || "").replace(/^#/, "").split("&").forEach(function (pair) {
        if (!pair) return;
        var i = pair.indexOf("="), k = i < 0 ? pair : pair.slice(0, i), v = i < 0 ? "" : pair.slice(i + 1);
        values[k] = v;
    });
    values.__unknown = unknown.join("&");
    return values;
};
$parser.uiToHash = function (values) {
    var parts = [];
    Object.keys(values || {}).forEach(function (k) {
        if (k === "__unknown") { if (values[k]) parts.push(values[k]); return; }
        if (values[k] === "" || values[k] == null) return;
        parts.push(k + "=" + String(values[k]).replace(/&/g, "%26"));
    });
    return parts.join("&");
};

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
    [/菲律宾|菲律賓|Philippines|\bPH\b/i, "🇵🇭"], [/土耳其|Turkey|\bTR\b/i, "🇹🇷"]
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
            return name.indexOf(kw.replace(/\\\./g, ".")) >= 0;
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
    var hostport = at >= 0 ? rest.slice(at + 1) : rest;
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
    else if (params.cert) f["tls-verification"] = params.cert;
    else f["tls-verification"] = insecure ? "false" : "true";
    if (params.csha) f["tls-cert-sha256"] = params.csha;
    if (params.psha) f["tls-pubkey-sha256"] = params.psha;
    if (params.alpn) f.alpn = params.alpn;
    if (params.tsession === "0" || params.tsession === "2") f["tls-no-session-ticket"] = "true";
    if (params.tsession === "1" || params.tsession === "2") f["tls-no-session-reuse"] = "true";
    return f;
}
function commonFields(params, udpDefault) {
    var f = {};
    if (params.udp === "1") f["udp-relay"] = "true";
    else if (params.udp === "-1") f["udp-relay"] = "false";
    else if (udpDefault !== undefined) f["udp-relay"] = udpDefault ? "true" : "false";
    if (params.tfo === "1") f["fast-open"] = "true";
    else if (params.tfo === "-1") f["fast-open"] = "false";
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
    if (params.uot === "1") f["udp-over-tcp"] = "true";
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
    if (params.uot === "1") f["udp-over-tcp"] = "true";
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
    if (q.obfs) { f.obfs = q.obfs; if (q["obfs-password"]) f["obfs-password"] = q["obfs-password"]; }
    if (q.mport) f["port-hopping"] = q.mport;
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
    var m = line.match(/,\s*tag=([^,]*)\s*$/);
    return m ? m[1] : "";
}
function setNodeTag(line, tag) {
    return line.replace(/,\s*tag=[^,]*\s*$/, ", tag=" + tag);
}
function processNodes(lines, params) {
    var out = lines.filter(Boolean);
    if (params.in) out = out.filter(function (l) { return keywordMatch(nodeTag(l), params.in); });
    if (params.out) out = out.filter(function (l) { return !keywordMatch(nodeTag(l), params.out); });
    if (params.regex) { var r1 = new RegExp(params.regex, "i"); out = out.filter(function (l) { return r1.test(l); }); }
    if (params.regout) { var r2 = new RegExp(params.regout, "i"); out = out.filter(function (l) { return !r2.test(l); }); }
    out = out.map(function (line) {
        var tag = nodeTag(line);
        if (params.rrname) tag = applyAssignments(tag, params.rrname, false);
        if (params.delreg) { try { tag = tag.replace(new RegExp(params.delreg, "g"), ""); } catch (e) { /* ignore */ } }
        line = setNodeTag(line, tag);
        if (params.replace) line = applyAssignments(line, params.replace, true);
        tag = nodeTag(line);
        if (params.rename) tag = applyAssignments(tag, params.rename, false);
        if (params.emoji === "1" || params.emoji === "2") tag = regionFlag(tag, params.emoji) + " " + stripFlags(tag);
        if (params.emoji === "-1") tag = stripFlags(tag);
        return setNodeTag(line, tag);
    });
    if (params.sort === "1") out.sort(function (a, b) { return nodeTag(a).localeCompare(nodeTag(b)); });
    if (params.sort === "-1") out.sort(function (a, b) { return nodeTag(b).localeCompare(nodeTag(a)); });
    if (params.sort === "x") out.sort(function () { return Math.random() - 0.5; });
    var seen = {};
    out = out.map(function (line) {
        var tag = nodeTag(line);
        if (seen[tag]) { seen[tag]++; line = setNodeTag(line, tag + " " + seen[tag]); }
        else seen[tag] = 1;
        if (params.checkurl) line = line.replace(/,\s*tag=/, ", server_check_url=" + params.checkurl + ", tag=");
        return line;
    });
    return out;
}

function parseNodes(content, params) {
    var text = content.trim();
    var lines = [];
    if (/^proxies:/m.test(text)) {
        lines = parseClashProxies(text).map(function (n) { return clashToQX(n, params); });
    } else {
        var decoded = text;
        if (!/:\/\//.test(text) && /^[A-Za-z0-9+/=_-]+$/.test(text.replace(/\s/g, ""))) {
            try { decoded = b64decode(text); } catch (e) { /* keep */ }
        }
        if (/^proxies:/m.test(decoded)) {
            lines = parseClashProxies(decoded).map(function (n) { return clashToQX(n, params); });
        } else {
            decoded.split(/\r?\n/).forEach(function (row) {
                row = row.trim();
                if (!row || row[0] === "#") return;
                if (/^(shadowsocks|vmess|vless|trojan|anytls|http|socks5|hysteria2)\s*=/.test(row)) lines.push(row);
                else {
                    var converted = convertURI(row, params);
                    if (converted) lines.push(converted);
                }
            });
        }
    }
    return processNodes(lines, params);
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
        rows = rows.map(function (row) {
            var parts = row.split(",").map(function (s) { return s.trim(); });
            if (parts.length < 2) return row;
            parts[0] = parts[0].toLowerCase()
                .replace(/^domain-suffix$/, "host-suffix").replace(/^domain-keyword$/, "host-keyword")
                .replace(/^domain$/, "host").replace(/^ip-cidr6$/, "ip6-cidr");
            if (params.policy && parts.length >= 3) parts[2] = params.policy;
            else if (parts.length === 2) parts.push(params.policy || "Shawn");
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

function flowInfo(info, params) {
    if (params.flow) {
        var p = params.flow.split(":");
        var total = Number(p[1] || 0) * 1073741824, used = Number(p[2] || 0) * 1073741824;
        return { bytes_used: used, bytes_remaining: Math.max(total - used, 0), expire_date: p[0] || "" };
    }
    if (info && typeof info === "object") {
        var up = Number(info.upload || 0), down = Number(info.download || 0), tot = Number(info.total || 0);
        if (tot > 0) return { bytes_used: up + down, bytes_remaining: Math.max(tot - up - down, 0), expire_date: info.expire || "" };
    }
    return undefined;
}

function main() {
    var resource = typeof $resource !== "undefined" ? $resource : {};
    var type = resource.type || "";
    var content = typeof resource.content === "string" ? resource.content : "";
    var params = parseParams(resource.link || "", content);
    if (params.relay) type = "server";
    if (!content.trim()) { $done({ error: "资源内容为空" }); return; }
    try {
        if (type === "filter") {
            var rules = processRules(content, params, true);
            if (params.cnt === "1" && typeof $notify === "function") $notify("分流解析", resource.tag || "", rules.slice(0, 10).join("\n"));
            $done({ content: rules.join("\n") });
            return;
        }
        if (type === "rewrite") {
            var rewrites = processRules(content, params, false);
            if (params.cnt === "1" && typeof $notify === "function") $notify("重写解析", resource.tag || "", rewrites.slice(0, 10).join("\n"));
            $done({ content: rewrites.join("\n") });
            return;
        }
        var nodes = parseNodes(content, params);
        if (!nodes.length) { $done({ error: "未解析到可用节点" }); return; }
        var info = flowInfo(resource.info, params);
        if ((params.info === "1" || params.cnt === "1") && typeof $notify === "function") {
            $notify("节点解析", resource.tag || "", "共 " + nodes.length + " 个节点" + (params.cnt === "1" ? "\n" + nodes.join("\n") : ""));
        }
        var result = { content: b64encode(nodes.join("\n")) };
        if (info) result.info = info;
        $done(result);
    } catch (e) {
        $done({ error: "解析失败: " + (e && e.message ? e.message : e) });
    }
}

if (typeof $resource !== "undefined" && typeof $done === "function") main();
if (typeof module !== "undefined" && module.exports) {
    module.exports = { parseParams: parseParams, convertURI: convertURI, parseNodes: parseNodes, processRules: processRules, b64encode: b64encode, b64decode: b64decode };
}
