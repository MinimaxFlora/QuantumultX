import test from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The parser ships as a plain Quantumult X script without any exports,
// so load it in a vm context and read its top-level functions from there.
const parserPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts", "resource-parser.js");
const parserSandbox = {
    $resource: { type: "server", link: "", content: "", tag: "", info: {} },
    $done: () => {},
    console
};
parserSandbox.globalThis = parserSandbox;
vm.createContext(parserSandbox);
vm.runInContext(fs.readFileSync(parserPath, "utf8"), parserSandbox, { filename: parserPath });
const parser = Object.assign({}, parserSandbox, {
    processRules: (...args) => [...parserSandbox.processRules(...args)]
});

const ss = "ss://" + Buffer.from("aes-256-gcm:pass123").toString("base64") + "@hk.example.com:8388#香港 01";
const vmess = "vmess://" + Buffer.from(JSON.stringify({ v: "2", ps: "日本 01", add: "jp.example.com", port: "443", id: "11111111-2222-3333-4444-555555555555", aid: "0", scy: "auto", net: "ws", host: "cdn.example.com", path: "/ws", tls: "tls", sni: "cdn.example.com" })).toString("base64");
const trojan = "trojan://secret@sg.example.com:443?sni=sg.example.com#新加坡 01";
const vless = "vless://11111111-2222-3333-4444-555555555555@us.example.com:443?security=tls&type=ws&host=cdn.example.com&path=%2Fws&sni=cdn.example.com#美国 01";

test("ss uri converts", () => {
    const line = parser.convertURI(ss, {});
    assert.match(line, /^shadowsocks=hk\.example\.com:8388/);
    assert.match(line, /method=aes-256-gcm/);
    assert.match(line, /tag=香港 01$/);
});
test("vmess ws tls converts", () => {
    const line = parser.convertURI(vmess, {});
    assert.match(line, /^vmess=jp\.example\.com:443/);
    assert.match(line, /obfs=wss/);
    assert.match(line, /aead=true/);
});
test("trojan and vless convert", () => {
    assert.match(parser.convertURI(trojan, {}), /^trojan=sg\.example\.com:443.*over-tls=true/);
    assert.match(parser.convertURI(vless, {}), /^vless=us\.example\.com:443.*obfs=wss/);
});
test("base64 subscription and params filter/emoji/sort", () => {
    const sub = Buffer.from([ss, vmess, trojan].join("\n")).toString("base64");
    const nodes = parser.parseNodes(sub, { in: "香港+日本", emoji: "1", sort: "1", udp: "1", tfo: "-1" });
    assert.strictEqual(nodes.length, 2);
    assert.ok(nodes.every((n) => n.includes("udp-relay=true") && n.includes("fast-open=false")));
    assert.ok(nodes.some((n) => n.includes("🇭🇰")));
});
test("rename and replace", () => {
    const nodes = parser.parseNodes(ss, { rename: "香港@HK+@[1X]" });
    assert.match(nodes[0], /tag=HK 01\[1X\]$/);
});
test("clash proxies convert", () => {
    const yaml = "proxies:\n  - name: 香港 SS\n    type: ss\n    server: hk.example.com\n    port: 8388\n    cipher: aes-256-gcm\n    password: pass123\n    udp: true\n";
    const nodes = parser.parseNodes(yaml, {});
    assert.strictEqual(nodes.length, 1);
    assert.match(nodes[0], /udp-relay=true/);
});
test("filter rules policy and domain rewrite", () => {
    const rules = parser.processRules("DOMAIN-SUFFIX,example.com,DIRECT\nIP-CIDR,1.2.3.0/24,Proxy", { policy: "MyPolicy" }, true);
    assert.deepStrictEqual(rules, ["host-suffix, example.com, MyPolicy", "ip-cidr, 1.2.3.0/24, MyPolicy"]);
});
test("rewrite hostname merge and cdn", () => {
    const rows = parser.processRules("hostname=a.com, b.com\nhostname=b.com, c.com\n^https://x\\.com url script-response-body https://raw.githubusercontent.com/u/r/main/s.js", { cdn: "1" }, false);
    assert.strictEqual(rows[rows.length - 1], "hostname=a.com, b.com, c.com");
    assert.ok(rows[0].includes("fastly.jsdelivr.net/gh/u/r@main/s.js"));
});
test("params parse keeps equals and first value", () => {
    const p = parser.parseParams("https://x/sub#in=香港&checkurl=https://a.b/?x=1&in=日本", "");
    assert.strictEqual(p.in, "香港");
    assert.strictEqual(p.checkurl, "https://a.b/?x=1");
});

function runReference(content, link, type) {
    const refPath = process.env.REFERENCE_PARSER;
    if (!refPath || !fs.existsSync(refPath)) return null;
    const code = fs.readFileSync(refPath, "utf8");
    let result = null;
    const sandbox = {
        console,
        $resource: { type: type || "server", link: link || "https://example.com/sub", content, tag: "test" },
        $environment: { version: "1.5.0 build970" },
        $notify: () => {},
        $done: (r) => { result = r; }
    };
    sandbox.globalThis = sandbox;
    vm.createContext(sandbox);
    vm.runInContext(code, sandbox, { timeout: 10000 });
    return result;
}
test("reference comparison: core node fields", (t) => {
    const ref = runReference([ss, trojan].join("\n"));
    if (!ref) { t.skip("REFERENCE_PARSER not set"); return; }
    assert.ok(ref.content, "reference returned content");
    const refNodes = Buffer.from(ref.content, "base64").toString("utf8").split("\n");
    const mine = parser.parseNodes([ss, trojan].join("\n"), {});
    assert.strictEqual(mine.length, refNodes.length);
    for (const host of ["hk.example.com:8388", "sg.example.com:443"]) {
        assert.ok(refNodes.some((n) => n.includes(host)), "ref has " + host);
        assert.ok(mine.some((n) => n.includes(host)), "mine has " + host);
    }
});

/* ---- 长尾补齐测试 ---- */
function runMine(content, opts = {}) {
    let result = null; const notes = [];
    const sandbox = {
        console,
        $resource: { type: opts.type || "server", link: opts.link || "https://example.com/sub", content, tag: opts.tag ?? "test", info: opts.info, user_agent: opts.ua || "" },
        $environment: { version: opts.version || "1.5.0 build970" },
        $notify: (t, s, b, o) => notes.push({ t, s, b, o }),
        $done: (r) => { result = r; }
    };
    sandbox.globalThis = sandbox;
    vm.createContext(sandbox);
    vm.runInContext(fs.readFileSync(parserPath, "utf8"), sandbox, { timeout: 10000 });
    let decoded = null;
    if (result && result.content && /^[A-Za-z0-9+/=\s]+$/.test(result.content)) decoded = Buffer.from(result.content, "base64").toString("utf8");
    return { result, notes, decoded };
}
test("surge/loon/shadowrocket node lines", () => {
    assert.match(runMine("HK = ss, hk.example.com, 8388, encrypt-method=aes-256-gcm, password=p, udp-relay=true").decoded, /shadowsocks= hk\.example\.com:8388.*udp-relay=true.*tag=HK/);
    assert.match(runMine('HK = Shadowsocks,hk.example.com,8388,aes-256-gcm,"p",udp=true').decoded, /tag=HK/);
    assert.match(runMine("HK = ss, hk.example.com, 8388, encrypt-method=aes-256-gcm, password=p, obfs=tls, obfs-host=cdn.example.com").decoded, /obfs=tls/);
    assert.match(runMine("[Proxy]\nHK = ss, hk.example.com, 8388, encrypt-method=aes-256-gcm, password=p\n[Rule]\nFINAL,DIRECT").decoded, /tag=HK/);
});
test("sip008 and ssd with flow info", () => {
    const sip = JSON.stringify({ version: 1, servers: [{ remarks: "HK", server: "hk.example.com", server_port: 8388, password: "p", method: "aes-256-gcm" }], bytes_used: 100, bytes_remaining: 900 });
    const r = runMine(sip);
    assert.match(r.decoded, /tag=HK/);
    assert.strictEqual(r.result.info.bytes_remaining, 900);
    const ssd = "ssd://" + Buffer.from(JSON.stringify({ port: 8388, encryption: "aes-256-gcm", password: "p", servers: [{ server: "hk.example.com", remarks: "HK" }] })).toString("base64");
    assert.match(runMine(ssd).decoded, /tag=HK/);
});
test("clash yaml anchors flow providers mieru", () => {
    const anchor = "proxies:\n  - &a\n    name: HK\n    type: ss\n    server: hk.example.com\n    port: 8388\n    cipher: aes-256-gcm\n    password: p\n  - <<: *a\n    name: JP\n    server: jp.example.com";
    assert.strictEqual(runMine(anchor).decoded.split("\n").length, 2);
    assert.match(runMine("proxies:\n  - {name: HK, type: ss, server: hk.example.com, port: 8388, cipher: aes-256-gcm, password: p}").decoded, /tag=HK/);
    const prov = runMine("proxy-providers:\n  s:\n    type: http\n    url: https://e.com/sub\nproxies:\n  - name: HK\n    type: ss\n    server: hk.example.com\n    port: 8388\n    cipher: aes-256-gcm\n    password: p");
    assert.match(prov.decoded, /tag=HK/);
    assert.ok(prov.notes.some((n) => n.b.includes("Clash HTTP 子订阅")));
    assert.match(runMine("proxies:\n  - name: MI\n    type: mieru\n    server: mi.example.com\n    port: 8964\n    username: u\n    password: p").decoded, /^mieru=mi\.example\.com:8964/);
});
test("mieru uri and unsupported protocols retry", () => {
    assert.match(runMine("mierus://u:p@mi.example.com?profile=default&port=8964&protocol=TCP#MI").decoded, /^mieru=mi\.example\.com:8964/);
    assert.ok(runMine("tuic://uuid:p@tu.example.com:443#TU").result.error);
    assert.ok(runMine("tuic://uuid:p@tu.example.com:443#TU", { ua: "Shadowrocket/1" }).result.error);
});
test("ptn npt placeholders sort sfilter srename", () => {
    const base = [ss, trojan].join("\n");
    assert.match(runMine(ss, { link: "https://e.com/s#ptn=3&npt=2" }).decoded, /tag=香港 ⓿❶|tag=.*❶/);
    assert.match(runMine(base, { link: "https://e.com/s#rename=@|$type2-$index1-$emoji1-$tag" }).decoded, /\|🅢🅢-①-🇭🇰-test/);
    const sorted = runMine(base, { link: "https://e.com/s#sort=新加坡>香港" }).decoded;
    assert.ok(sorted.indexOf("新加坡") < sorted.indexOf("香港"));
    const script = Buffer.from("function filter(nodes){return nodes.names.map(n=>n.includes('香港'))}").toString("base64");
    assert.strictEqual(runMine(base, { link: "https://e.com/s#sfilter=" + script }).decoded.split("\n").length, 1);
    const ren = Buffer.from("function rename(nodes){return nodes.names.map(n=>'X')}").toString("base64");
    assert.match(runMine(ss, { link: "https://e.com/s#srename=" + ren }).decoded, /tag=X/);
});
test("ua retry and sublink guide and notifications", () => {
    assert.ok(runMine("<html>blocked</html>").result.retry);
    assert.ok(runMine(ss, { link: "https://e.com/s#UA=1" }).result.retry);
    const guide = runMine("https://example.com/subscribe?token=abc");
    assert.strictEqual(guide.result.content, "");
    assert.ok(guide.notes[0].o["open-url"].includes("add-resource"));
    assert.ok(runMine(ss, { link: "https://e.com/s#ntf=1" }).notes.length >= 1);
    assert.ok(runMine(ss, { link: "https://e.com/s#cnt=1" }).notes[0].b.includes("shadowsocks="));
});
test("surge module to rewrite", () => {
    const mod = "[URL Rewrite]\n^https://example\\.com/ad - reject\n^https://example\\.com/old https://example.com/new 302\n[Script]\ndemo = type=http-response, pattern=^https://example\\.com/api, requires-body=1, script-path=https://example.com/s.js\n[Rule]\nDOMAIN-SUFFIX,ads.example.com,REJECT\n[MITM]\nhostname = %APPEND% example.com, *.foo.com";
    const r = runMine(mod, { type: "rewrite" });
    assert.match(r.result.content, /url reject/);
    assert.match(r.result.content, /url 302 https:\/\/example\.com\/new/);
    assert.match(r.result.content, /script-response-body/);
    assert.match(r.result.content, /host-SUFFIX, ads\.example\.com, REJECT/);
    assert.match(r.result.content, /hostname=example\.com, \*\.foo\.com/);
});
test("loon plugin and modern rewrite", () => {
    const plugin = "[Rule]\nDOMAIN-SUFFIX,ads.example.com,REJECT\n[Rewrite]\n^https://example\\.com/ad reject-200\n[Mitm]\nhostname = example.com";
    const r = runMine(plugin, { type: "rewrite", link: "https://e.com/x.plugin" });
    assert.match(r.result.content, /\(\?i\)\^https:\/\/example\\\.com\/ad url reject-200/);
    const modern = 'request if ${url} ~= /^https:\\/\\/example\\.com\\/old/i then redirect(302, "https://example.com/new")';
    assert.match(runMine(modern, { type: "rewrite", link: "https://e.com/x.plugin" }).result.content, /url 302/);
});
test("map local and jsonjq", () => {
    const ml = runMine('^https://a\\.com/dict data-type=text data="{}"', { type: "rewrite" });
    assert.match(ml.result.content, /url reject-dict/);
    const jq = runMine("^https://a\\.com/3 response-body-json-del data.ad, data.banner", { type: "rewrite" });
    assert.match(jq.result.content, /jsonjq-response-body 'del\(\.data\.ad, \.data\.banner\)'/);
    const gated = runMine("^https://a\\.com/3 response-body-json-del data.ad", { type: "rewrite", version: "1.5.0 build844" });
    assert.ok(gated.result.error);
});
test("v2rayn domain-set relay hide profile", () => {
    const v2 = JSON.stringify([{ enabled: true, outboundTag: "proxy", domain: ["domain:example.com", "full:www.example.org"], ip: ["1.2.3.0/24"] }, { enabled: true, outboundTag: "block", domain: ["domain:ads.example.net"] }]);
    const r = runMine(v2, { type: "filter" });
    assert.match(r.result.content, /host-suffix, example\.com, proxy/);
    assert.match(r.result.content, /host-suffix, ads\.example\.net, reject/);
    const ds = runMine("example.com\n.sub.example.org\n1.2.3.4", { type: "filter", link: "https://e.com/s#type=domain-set" });
    assert.match(ds.result.content, /host, example\.com, Shawn/);
    assert.match(ds.result.content, /host-suffix, sub\.example\.org, Shawn/);
    const relay = runMine(ss, { type: "filter", link: "https://e.com/s#relay=RelayPol" });
    assert.strictEqual(relay.result.content, "host-suffix,hk.example.com,RelayPol");
    const hide = runMine("DOMAIN-SUFFIX,keep.com,DIRECT\nDOMAIN-SUFFIX,drop.com,DIRECT", { type: "filter", link: "https://e.com/s#out=drop&hide=0" });
    assert.ok(hide.result.content.startsWith("-host-SUFFIX, drop.com"));
    const prof = runMine("[server_remote]\nhttps://example.com/sub1, tag=Sub1, opt-parser=true\n[filter_remote]\nhttps://example.com/rules.list, tag=Rules", { type: "server" });
    assert.strictEqual(prof.result.content, "");
    assert.ok(prof.notes[0].o["open-url"].includes("add-resource"));
});
test("panel structure and missing params and bugfixes", () => {
    const sandbox = { console, $resource: { type: "filter", link: "https://e.com/s" }, $environment: { version: "1.5.0 build970" }, $notify: () => {}, $done: () => {} };
    sandbox.globalThis = sandbox; vm.createContext(sandbox);
    vm.runInContext(fs.readFileSync(parserPath, "utf8"), sandbox);
    const schema = sandbox.$parser.hashSchema();
    assert.strictEqual(schema.version, 1);
    assert.ok(schema.sections.length >= 5);
    const keys = schema.sections.flatMap(g => g.items.map(i => i.key));
    for (const k of ["hide", "fcr", "via", "relay", "ntf", "type", "dst", "UA"]) assert.ok(keys.includes(k), k);
    const ui = sandbox.$parser.hashToUI("in=香港+台湾&hide=0&unknownkey=1");
    assert.strictEqual(ui.unknown, "unknownkey=1");
    assert.match(sandbox.$parser.uiToHash({ hide: "0", cnt: false }), /hide=0/);
    const dup = ss + "\n" + ss;
    assert.strictEqual(runMine(dup, { link: "https://e.com/s#del=1" }).decoded.trim().split("\n").length, 1);
    assert.match(runMine(vmess, { link: "https://e.com/s#suffix=1&tls13=1" }).decoded, /tls13=true/);
    assert.ok(!runMine(ss, { link: "https://e.com/s#tls13=1" }).decoded.includes("tls13"));
    assert.match(runMine(ss, { link: "https://e.com/s#emoji=1" }).decoded, /🇭🇰/);
    const oman = "ss://" + Buffer.from("aes-256-gcm:p").toString("base64") + "@om.example.com:8388#阿曼 01";
    assert.match(runMine(oman, { link: "https://e.com/s#emoji=1" }).decoded, /🇴🇲/);
    const plugin = "ss://" + Buffer.from("aes-256-gcm:p").toString("base64") + "@hk.example.com:8388/?plugin=obfs-local%3Bobfs%3Dhttp%3Bobfs-host%3Dcdn.example.com#HK";
    assert.ok(!runMine(plugin).decoded.includes("8388/"));
    const fin = runMine("FINAL,Proxy", { type: "filter" });
    assert.ok(!fin.result.content.includes("Shawn"));
    const and = runMine("AND,((DOMAIN,a.com),(DOMAIN,b.com)),Proxy", { type: "filter" });
    assert.ok(and.result.error && !String(and.result.content || "").includes("DOMAIN,a.com"));
    const plain = runMine(ss, { link: "https://e.com/s#b64=0" });
    assert.match(Buffer.from(plain.result.content, "base64").toString(), /^shadowsocks=/);
});

test("param decoding semantics: literal separators, encoded chars are content", () => {
    const sub = [ss, trojan].join("\n");
    // %2B inside in= is a literal plus, not an OR separator.
    assert.strictEqual(runMine(sub, { link: "https://e.com/s#in=香港%2B新加坡" }).result.content, "");
    assert.strictEqual(runMine(sub, { link: "https://e.com/s#in=香港+新加坡" }).decoded.split("\n").length, 2);
    // rename requires a literal @; %40 does not split.
    assert.match(runMine(ss, { link: "https://e.com/s#rename=香港%40HK" }).decoded, /tag=香港 01/);
    assert.match(runMine(ss, { link: "https://e.com/s#rename=香港@HK" }).decoded, /tag=HK 01/);
    // replace with encoded @ separator is a parameter error; %40 inside regex is literal.
    assert.ok(runMine(ss, { link: "https://e.com/s#replace=香港%40HK" }).result.error);
    assert.match(runMine(ss, { link: "https://e.com/s#replace=香港@H%2BK" }).decoded, /tag=H\+K 01/);
    // sort separators must be literal > / <.
    const enc = runMine(sub, { link: "https://e.com/s#sort=新加坡%3E香港" }).decoded;
    assert.ok(enc.indexOf("新加坡") < enc.indexOf("香港"));
    const lit = runMine(sub, { link: "https://e.com/s#sort=新加坡>香港" }).decoded;
    assert.ok(lit.indexOf("新加坡") < lit.indexOf("香港"));
    // pset literal @.
    assert.match(runMine("DOMAIN-SUFFIX,example.com,DIRECT", { type: "filter", link: "https://e.com/s#pset=example@MyPolicy" }).result.content, /MyPolicy/);
    assert.ok(runMine("DOMAIN-SUFFIX,example.com,DIRECT", { type: "filter", link: "https://e.com/s#pset=example%40MyPolicy" }).result.error);
    // invalid ALPN / user-agent are parameter errors, not silent ignores.
    assert.ok(runMine(trojan, { link: "https://e.com/s#alpn=h2,http/1.1" }).result.error);
    assert.match(runMine(trojan, { link: "https://e.com/s#alpn=h2" }).decoded, /tls-alpn=026832/);
});
test("sort grouping direction and unmatched placement", () => {
    const jp = "ss://" + Buffer.from("aes-256-gcm:p").toString("base64") + "@jp.example.com:8388#日本 02";
    const sub = [ss, jp, trojan].join("\n");
    const gt = runMine(sub, { link: "https://e.com/s#sort=新加坡>香港" }).decoded;
    assert.ok(gt.indexOf("新加坡") < gt.indexOf("香港") && gt.indexOf("香港") < gt.indexOf("日本"));
    const lt = runMine(sub, { link: "https://e.com/s#sort=新加坡<香港" }).decoded;
    assert.ok(lt.indexOf("日本") < lt.indexOf("香港") && lt.indexOf("香港") < lt.indexOf("新加坡"));
    const desc = runMine(sub, { link: "https://e.com/s#sort=-1" }).decoded;
    assert.ok(desc.indexOf("香港") < desc.indexOf("新加坡"));
});
test("node order, glyph quirks, cap, suffix, duplicates", () => {
    assert.match(runMine(ss, { link: "https://e.com/s#cap=0" }).decoded, /tag=香港 01/);
    const lower = "ss://" + Buffer.from("aes-256-gcm:p").toString("base64") + "@hk.example.com:8388#hong kong 01";
    assert.match(runMine(lower, { link: "https://e.com/s#cap=0" }).decoded, /tag=Hong Kong 01/);
    assert.match(runMine(lower, { link: "https://e.com/s#ptn=4&npt=3" }).decoded, /tag=.*01|tag=.*⓵/);
    assert.match(runMine(ss, { link: "https://e.com/s#suffix=1" }).decoded, /tag=香港 01 「𝐬𝐬」/);
    assert.match(runMine(ss, { link: "https://e.com/s#suffix=-1" }).decoded, /tag= 「𝐬𝐬」 香港 01/);
    const dup = runMine([ss, ss, ss].join("\n")).decoded;
    assert.match(dup, /tag=香港 01 ¹ /);
    assert.match(dup, /tag=香港 01 ² /);
    const order = runMine(ss, { link: "https://e.com/s#rrname=香港@HK&delreg=01&rename=HK@HONGKONG" }).decoded;
    assert.match(order, /tag=HONGKONG/);
});
test("wrong-field detection guides to the correct category", () => {
    const rulesAsServer = runMine("DOMAIN-SUFFIX,example.com,DIRECT", { type: "server" });
    assert.strictEqual(rulesAsServer.result.content, "");
    assert.ok(rulesAsServer.notes[0].o["open-url"].includes("filter_remote"));
    const nodesAsFilter = runMine(ss, { type: "filter" });
    assert.strictEqual(nodesAsFilter.result.content, "");
    assert.ok(nodesAsFilter.notes[0].o["open-url"].includes("server_remote"));
    const rewriteAsFilter = runMine("^https://example\\.com/ad url reject", { type: "filter" });
    assert.ok(rewriteAsFilter.notes[0].o["open-url"].includes("rewrite_remote"));
    const rulesAsRewrite = runMine("DOMAIN-SUFFIX,example.com,DIRECT", { type: "rewrite" });
    assert.ok(rulesAsRewrite.notes[0].o["open-url"].includes("filter_remote"));
    const moduleAsFilter = runMine("[Rule]\nDOMAIN-SUFFIX,ads.example.com,REJECT\n[URL Rewrite]\n^https://example\\.com/ad - reject", { type: "filter" });
    assert.match(moduleAsFilter.result.content, /host-SUFFIX, ads\.example\.com, REJECT/);
});
test("base64 multiline subscription and v2rayn vmess json", () => {
    const wrapped = Buffer.from([ss, trojan].join("\n")).toString("base64").replace(/(.{16})/g, "$1\n");
    assert.strictEqual(runMine(wrapped).decoded.split("\n").length, 2);
    const v2 = JSON.stringify({ v: "2", ps: "JP", add: "jp.example.com", port: "443", id: "11111111-2222-3333-4444-555555555555", aid: "0", scy: "auto", net: "ws", host: "cdn.example.com", path: "/ws", tls: "tls", sni: "cdn.example.com" });
    assert.match(runMine(v2).decoded, /^vmess=jp\.example\.com:443/);
    assert.match(runMine(JSON.stringify([JSON.parse(v2)])).decoded, /^vmess=/);
});
test("qx native validation, ipv6, default tag, plain ss userinfo", () => {
    assert.ok(runMine("shadowsocks=hk.example.com:8388, method=aes-256-gcm, password=p").result.retry);
    assert.match(runMine("shadowsocks=hk.example.com:8388, method=aes-256-gcm, password=p, tag=").decoded, /tag=.*hk\.example\.com/);
    const v6 = "ss://" + Buffer.from("aes-256-gcm:p").toString("base64") + "@[2001:db8::1]:8388#HK";
    assert.match(runMine(v6).decoded, /shadowsocks=\[2001:db8::1\]:8388/);
    const noTag = "ss://" + Buffer.from("aes-256-gcm:p").toString("base64") + "@hk.example.com:8388";
    assert.match(runMine(noTag).decoded, /tag=\[shadowsocks\] hk\.example\.com:8388/);
    assert.ok(runMine("ss://aes-256-gcm:p@hk.example.com:8388#HK").result.error);
});
test("build gates", () => {
    const vlessUri = "vless://11111111-2222-3333-4444-555555555555@us.example.com:443?security=tls&type=tcp&sni=us.example.com#US";
    assert.ok(runMine(vlessUri, { version: "1.5.0 build820" }).result.error);
    assert.match(runMine(vlessUri, { version: "1.5.0 build821" }).decoded, /^vless=/);
    const anytls = "anytls://secret@at.example.com:443?sni=at.example.com#AT";
    assert.ok(runMine(anytls, { version: "1.5.0 build913" }).result.error);
    assert.match(runMine(anytls, { version: "1.5.0 build914" }).decoded, /^anytls=/);
    const hy2 = "hysteria2://secret@hy.example.com:443?sni=hy.example.com#HY";
    assert.ok(runMine(hy2, { version: "1.5.0 build964" }).result.error);
    assert.match(runMine(hy2, { version: "1.5.0 build965" }).decoded, /^hysteria2=/);
    const mieru = "mierus://u:p@mi.example.com?profile=default&port=8964&protocol=TCP#MI";
    assert.ok(runMine(mieru, { version: "1.5.0 build967" }).result.error);
    assert.match(runMine(mieru, { version: "1.5.0 build968" }).decoded, /^mieru=/);
    const gecko = "hysteria2://secret@hy.example.com:443?sni=hy.example.com&obfs=gecko&obfs-password=geckopass#HY";
    assert.ok(runMine(gecko, { version: "1.5.0 build968" }).result.error);
    assert.match(runMine(gecko, { version: "1.5.0 build969" }).decoded, /gecko-password=/);
    const reality = "vless://11111111-2222-3333-4444-555555555555@us.example.com:443?security=reality&type=tcp&pbk=ABC123&sid=ab&sni=www.microsoft.com#US";
    assert.ok(!runMine(reality, { version: "1.5.0 build890" }).decoded.includes("reality-base64-pubkey"));
    assert.match(runMine(reality, { version: "1.5.0 build891" }).decoded, /reality-base64-pubkey=ABC123/);
    const note950 = runMine("{# note #}DOMAIN-SUFFIX,a.com,DIRECT", { type: "filter", version: "1.5.0 build950" });
    assert.match(note950.result.content, /\{# note #\}host-SUFFIX/);
    const note949 = runMine("{# note #}DOMAIN-SUFFIX,a.com,DIRECT", { type: "filter", version: "1.5.0 build949" });
    assert.ok(!note949.result.content.includes("{#"));
});
test("build 951 local path parameters and path precedence", () => {
    const content = [ss, trojan].join("\n");
    const path = "/private/var/mobile/Library/Mobile Documents/com~apple~CloudDocs/Quantumult X/subscription.conf";
    const fromPath = runMine(content, { link: path + "#in=香港" });
    assert.strictEqual(fromPath.decoded.split("\n").length, 1);
    assert.match(fromPath.decoded, /tag=香港 01/);

    // Build 951+ path parameters take precedence over the legacy first-line fragment.
    const precedence = runMine("#out=香港\n" + content, { link: path + "#in=香港" });
    assert.strictEqual(precedence.decoded.split("\n").length, 1);
    assert.match(precedence.decoded, /tag=香港 01/);

    // Before build 951, a local resource can still use a #key=value first line.
    const legacy = runMine("#in=香港\n" + content, { link: path, version: "1.5.0 build950" });
    assert.strictEqual(legacy.decoded.split("\n").length, 1);
});

test("rewrite note blocks and expanded type placeholders", () => {
    const row = "{# rewrite note #}^https://example\\.com/ad url reject";
    const modern = runMine(row, { type: "rewrite", version: "1.5.0 build950" });
    assert.match(modern.result.content, /^\{# rewrite note #\}/);
    const legacy = runMine(row, { type: "rewrite", version: "1.5.0 build949" });
    assert.match(legacy.result.content, /^\{# rewrite note #\}/);

    const expanded = runMine(ss, { link: "https://e.com/s#rename=@$types-$type5s-$typeu" }).decoded;
    assert.ok(!expanded.includes("$types") && !expanded.includes("$type5s") && !expanded.includes("$typeu"));
    assert.match(expanded, /tag=.*-.*-/);
});

test("rule conversion edge cases", () => {
    assert.match(runMine("FINAL,Proxy", { type: "filter" }).result.content, /^FINAL, Proxy$/);
    assert.ok(runMine("FINAL,Proxy,no-resolve", { type: "filter" }).result.error);
    assert.ok(runMine("MATCH,Proxy", { type: "filter" }).result.error);
    assert.ok(runMine("NOT,((DOMAIN,a.com)),Proxy", { type: "filter" }).result.error);
    assert.match(runMine("IP-CIDR6,2001:db8::/32,Proxy", { type: "filter" }).result.content, /ip6-cidr, 2001:db8::\/32, Proxy/);
    assert.ok(runMine("URL-REGEX,^https://x\\.com,REJECT", { type: "filter" }).result.error);
});
test("single-item recognition", () => {
    const httpNode = runMine("http://user:pass@h.example.com:8080#H");
    assert.strictEqual(httpNode.result.content, "http://user:pass@h.example.com:8080#H");
    const subLink = runMine("https://example.com/subscribe?token=abc");
    assert.strictEqual(subLink.result.content, "");
    assert.ok(subLink.notes[0].o["open-url"].includes("add-resource"));
});

test("verbatim quirks: spacing, HONGKONG emoji, panel text, unknown build", () => {
    // SIP008 / Surge named lines keep the reference "type= host" spacing.
    const sip = JSON.stringify({ version: 1, servers: [{ remarks: "HK", server: "hk.example.com", server_port: 8388, password: "p", method: "aes-256-gcm" }] });
    assert.match(runMine(sip).decoded, /^shadowsocks= hk\.example\.com:8388/);
    // Loon plugin hostname keeps "hostname = x" spacing; %APPEND% normalizes.
    const loon = runMine("[Rewrite]\n^https://e\\.com/ad reject-200\n[Mitm]\nhostname = e.com", { type: "rewrite" });
    assert.match(loon.result.content, /hostname = e\.com/);
    const append = runMine("#!name=T\n[Mitm]\nhostname = %APPEND% e.com", { type: "rewrite" });
    assert.match(append.result.content, /hostname=e\.com/);
    // Emoji substring priority: HONGKONG matches NG (Nigeria) before HK.
    const hk = "ss://" + Buffer.from("aes-256-gcm:p").toString("base64") + "@hk.example.com:8388#HONGKONG 01";
    assert.match(runMine(hk, { link: "https://e.com/s#emoji=1" }).decoded, /🇳🇬/);
    // Failure notification grouping with circled numbering.
    const bad = runMine("ss://bad@hk.example.com:8388#HK\n" + ss);
    assert.ok(bad.notes.some((n) => /1️⃣ Shadowsocks ×1/.test(n.b) && n.b.includes("①")));
    // Unknown build: >= gates off, < node gates pass, HY2 blocked.
    const noBuild = { version: "1.5.0" };
    assert.match(runMine("vless://11111111-2222-3333-4444-555555555555@us.example.com:443?security=tls&type=tcp&sni=us.example.com#US", noBuild).decoded, /^vless=/);
    assert.ok(runMine("hysteria2://secret@hy.example.com:443?sni=hy.example.com#HY", noBuild).result.error);
    // Panel schema text and UA value round-trip.
    const sandbox = { console, $resource: { type: "server", link: "https://e.com/s" }, $environment: { version: "1.5.0 build970" }, $notify: () => {}, $done: () => {} };
    sandbox.globalThis = sandbox; vm.createContext(sandbox);
    vm.runInContext(fs.readFileSync(parserPath, "utf8"), sandbox);
    const items = sandbox.$parser.hashSchema().sections.flatMap(g => g.items);
    assert.strictEqual(items.find(i => i.key === "in").label, "保留节点");
    const ui = sandbox.$parser.hashToUI("UA=1");
    assert.strictEqual(ui.sections[0].items[0].value, "UA=1");
});

test("qx native base64 subscription without atob/btoa (JavaScriptCore)", () => {
    const rows = [
        "anytls=hk.example.com:443,password=pw,udp-relay=true,tag=香港 01,over-tls=true,tls-verification=false,tls-host=hk.example.com",
        "vmess=jp.example.com:443,method=chacha20-poly1305,password=11111111-2222-3333-4444-555555555555,obfs=wss,obfs-uri=/ws,obfs-host=jp.example.com,fast-open=false,udp-relay=true,tag=日本 01"
    ];
    const sub = Buffer.from(rows.join("\n"), "utf8").toString("base64");
    const r = runMine(sub, { info: "upload=1; download=2; total=100; expire=1827940400" });
    assert.strictEqual(typeof r.result.content, "string");
    assert.deepStrictEqual(r.decoded.split("\n"), [
        "anytls=hk.example.com:443, password=pw, udp-relay=true, over-tls=true, tls-verification=false, tls-host=hk.example.com, tag=香港 01",
        "vmess=jp.example.com:443, method=chacha20-ietf-poly1305, password=11111111-2222-3333-4444-555555555555, obfs=wss, obfs-uri=/ws, obfs-host=jp.example.com, fast-open=false, udp-relay=true, tag=日本 01"
    ]);
    assert.strictEqual(parser.b64decode(parser.b64encode("香港🇭🇰 test")), "香港🇭🇰 test");
});

test("parser helper functions are self-contained (QX extracts them standalone)", () => {
    const sandbox = { console, $resource: { type: "server", link: "https://e.com/s", content: "", tag: "t" }, $environment: { version: "1.5.0 build970" }, $notify: () => {}, $done: () => {} };
    sandbox.globalThis = sandbox; vm.createContext(sandbox);
    vm.runInContext(fs.readFileSync(parserPath, "utf8"), sandbox);
    const srcs = ["hashSchema", "hashToUI", "uiToHash"].map((f) => sandbox.$parser[f].toString());
    // Fresh context with only $resource/$environment/$parser, like QX Parser Helper.
    const fresh = { $resource: { type: "server", link: "https://e.com/s" }, $environment: { version: "1.5.0 build970" }, $parser: {} };
    vm.createContext(fresh);
    ["hashSchema", "hashToUI", "uiToHash"].forEach((f, i) => { fresh.$parser[f] = vm.runInContext("(" + srcs[i] + ")", fresh); });
    assert.strictEqual(fresh.$parser.hashSchema().sections.length, 5);
    assert.strictEqual(fresh.$parser.hashToUI("emoji=1&in=HK").sections[0].items[0].key, "in");
    assert.strictEqual(fresh.$parser.uiToHash({ emoji: "1", in: ["HK"] }), "emoji=1&in=HK");
});
