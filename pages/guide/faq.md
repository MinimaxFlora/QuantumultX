---
title: 常见问题
categories:
  - guide
top: 50
---

# 常见问题

## 提示「没有自定义解析器」

长按 Quantumult X 右下角图标，点击左侧刷新按钮更新资源，后台退出 Quantumult X，再打开等待解析器说明出现。解析器地址确认写在配置 `[general]` 部分：

```ini
resource_parser_url = http://qx.tatalvpai.vip/resource-parser.js
```

## 参数不生效

确认参数写在链接 `#` 后、参数间用 `&` 连接；特殊字符需 URL-Encode：字面 `+` 写 `%2B`（分隔符除外）、空格 `%20`、字面 `@` 写 `%40`、字面 `&` 写 `%26`、字面点 `\.`。也可以改用 Parser Helper 面板生成参数，避免手写编码出错。规则详见[配置说明](/guide/configuration#参数语法与编码)。

## 节点导入为空

先去掉全部参数刷新，确认订阅本身可用；再逐个加回参数定位。筛选无匹配时默认静默，可加 `ntf=1` 看汇总，或 `dbg=1` 看识别格式。来源格式被误判时用 `type=` 强制指定，如 `type=clash`。

## Clash 订阅导入不全

`proxy-providers` 远程内容不会被拉取（与参考行为一致），请改用包含 `proxies:` 的完整订阅，或单独添加 provider 链接。Clash YAML 为子集解析：锚点、合并键、flow 写法与嵌套 `ws-opts` 已支持，多行字符串与复杂锚点别名链不支持。

## 某些节点被跳过

TUIC、WireGuard、Snell 等 Quantumult X 不支持的协议会被跳过并通知提示；Hysteria2 需要 build 965+。通知里会说明跳过原因，可加 `cnt=1` 查看节点明细。

## 旧版 Quantumult X

部分字段与协议有 build 门控（如 UA 重拉需 921+、证书校验域名需 938+、Hysteria2 需 965+、jsonjq 需 845+），旧版会自动降级或跳过并通知。完整门控表见[配置说明](/guide/configuration#版本门控)，建议保持 app 为较新版本。

## 解析器需要手动更新吗

不需要。`resource_parser_url` 指向本站根路径的最新版脚本，每次刷新资源时 Quantumult X 会拉取当前版本。

## 与原项目是什么关系

功能对标 [KOP-XIAO/QuantumultX](https://github.com/KOP-XIAO/QuantumultX) 的 `resource-parser.js`（作者 Shawn），本项目为独立实现，不包含其代码，保留归属致谢。已实现范围与剩余差距见[功能对照](/guide/parity)。
