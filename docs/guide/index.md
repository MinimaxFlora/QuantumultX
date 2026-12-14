# 介绍与安装

Quantumult X 资源解析器把其它格式的服务器订阅、分流规则、重写规则转换成 Quantumult X 可导入的格式，并可通过资源链接 `#` 后的参数做筛选、改名、策略修改。

功能对标 [KOP-XIAO/QuantumultX](https://github.com/KOP-XIAO/QuantumultX) 的 `resource-parser.js`（作者 Shawn），本项目为独立实现，感谢原作者。

## 安装

在 Quantumult X 配置文件 `[general]` 部分加入：

```ini
resource_parser_url = https://raw.githubusercontent.com/MinimaxFlora/QuantumultX/main/Scripts/resource-parser.js
```

如提示「没有自定义解析器」，长按右下角图标后点击左侧刷新按钮更新资源，后台退出 app，直到出现解析器说明。

## 使用

在订阅链接后加 `#` 使用参数，不同参数用 `&` 连接：

```text
你的订阅链接#emoji=1&tfo=1&in=香港+台湾
```

特殊字符请先 URL-Encode：`+` → `%2B`、空格 → `%20`、`@` → `%40`、`&` → `%26`、`.` → `\.`、`,` → `%2C`。

## 支持格式

- 节点：SS、SSR、VMess、VLESS、Trojan、AnyTLS、HTTP(S)、SOCKS5、Hysteria2 URI 订阅（明文或整体 Base64）、QX 原生节点行、Clash `proxies:` YAML
- 分流：DOMAIN / HOST / IP-CIDR 等规则行
- 重写：QX 重写行与 `hostname=` 合并
