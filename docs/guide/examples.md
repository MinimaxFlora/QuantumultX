# 使用示例

## 节点订阅

只保留香港、台湾节点并添加旗帜、开启 TFO：

```text
订阅链接#emoji=1&tfo=1&in=香港+台湾
```

删除高倍率与测试节点：

```text
订阅链接#out=倍率+测试+过期
```

重命名并按地区分组排序：

```text
订阅链接#rename=香港@HK+日本@JP&sort=🇭🇰>🇹🇼>🇯🇵>🇸🇬
```

强制证书验证、指定测速地址：

```text
订阅链接#cert=1&checkurl=http://www.gstatic.com/generate_204
```

## 分流规则

指定策略组并保留禁用规则：

```text
规则链接#policy=Proxy&hide=0
```

按关键词映射不同策略：

```text
规则链接#pset=Netflix@流媒体+ChatGPT@AI
```

## 重写规则

只保留指定主机名、脚本转 CDN：

```text
重写链接#inhn=example.com&cdn=1
```

## 通知

每次刷新显示汇总与流量：

```text
订阅链接#ntf=1&info=1
```
