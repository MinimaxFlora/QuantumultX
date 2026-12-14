import test from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The parser ships as a plain Quantumult X script without ESM exports,
// so load it through a CommonJS-style module shim instead of importing it.
const parserPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "Scripts", "resource-parser.js");
const parserModule = { exports: {} };
globalThis.module = parserModule;
try {
    vm.runInThisContext(fs.readFileSync(parserPath, "utf8"), { filename: parserPath });
} finally {
    delete globalThis.module;
}
const parser = parserModule.exports;

const ss = "ss://" + Buffer.from("aes-256-gcm:pass123").toString("base64") + "@hk.example.com:8388#香港 01";
const vmess = "vmess://" + Buffer.from(JSON.stringify({ v: "2", ps: "日本 01", add: "jp.example.com", port: "443", id: "11111111-2222-3333-4444-555555555555", aid: "0", scy: "auto", net: "ws", host: "cdn.example.com", path: "/ws", tls: "tls", sni: "sni.example.com" })).toString("base64");
const trojan = "trojan://secret@sg.example.com:443?sni=sg.example.com#新加坡 01";
const vless = "vless://11111111-2222-3333-4444-555555555555@us.example.com:443?security=tls&type=ws&host=cdn.example.com&path=%2Fws&sni=us.example.com#美国 01";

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
        console, atob, btoa,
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
