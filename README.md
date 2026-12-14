# QuantumultX 资源解析器

Quantumult X 资源解析器：将其它格式的服务器订阅、分流规则、重写规则解析为 Quantumult X 格式，并支持通过链接参数筛选、重命名、指定策略。

功能对标 [KOP-XIAO/QuantumultX](https://github.com/KOP-XIAO/QuantumultX) 的 `resource-parser.js`（作者 Shawn），本项目为独立实现，感谢原作者与原项目致谢名单中的贡献者。对照清单与已知差距见 [docs/parity.md](docs/parity.md)。

官网：https://qx.tatalvpai.vip

## 使用

在 Quantumult X 配置文件 `[general]` 部分加入：

```ini
resource_parser_url = https://raw.githubusercontent.com/MinimaxFlora/QuantumultX/main/Scripts/resource-parser.js
```

在订阅链接后加 `#` 使用参数，不同参数用 `&` 连接：

```text
你的订阅链接#emoji=1&tfo=1&in=香港+台湾
```

## 支持格式

- 节点：SS、SSR、VMess、VLESS、Trojan、AnyTLS、HTTP(S)、SOCKS5、Hysteria2 的 URI 订阅（明文或整体 Base64）、QX 原生节点行、Clash `proxies:` YAML
- 分流：DOMAIN/HOST/IP-CIDR 等规则行
- 重写：QX 重写行与 `hostname=` 合并

## 常用参数

| 参数 | 说明 |
|---|---|
| `emoji=1/2/-1` | 添加/国行版/删除地区旗帜 |
| `udp=1/-1`、`tfo=1/-1` | 强制开/关 UDP 转发、TCP 快速打开 |
| `cert=1/-1/域名` | TLS 证书验证 |
| `in` / `out` | 按节点名保留/删除，`+` 为或、`.` 为与 |
| `regex` / `regout` | 正则保留/删除 |
| `rename` | 重命名，`旧@新`、`前缀@`、`@后缀` |
| `replace` | 正则替换 `regex@str` |
| `sort=1/-1/x` | 正序/逆序/随机 |
| `info=1` | 流量通知 |
| `policy` / `pset` | 分流策略指定/映射 |
| `cdn=1` | 重写 GitHub 脚本转 jsDelivr |

完整说明见官网文档。

## 开发

```bash
node --test tests/parser.test.js
```

## 许可证

本项目代码以 MIT 许可证发布；参考项目未声明开源许可证，本项目不包含其代码，仅做功能对标并保留归属致谢。
