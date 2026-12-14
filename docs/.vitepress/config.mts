import { defineConfig } from "vitepress";

// 样式参考 OpenList 文档站（Valaxy + valaxy-theme-press，其 press 主题源自
// VitePress 默认主题）：天蓝品牌色、hero + features 首页、分组侧边栏、
// 顶部导航下拉、页脚 message + copyright。本站用 VitePress 默认主题实现同款
// 布局与配色，不使用其代码、文案与素材（该仓库为 AGPL-3.0）。
export default defineConfig({
    title: "QuantumultX 资源解析器",
    titleTemplate: ":title | QuantumultX 资源解析器",
    description:
        "将 SS / VMess / VLESS / Trojan / AnyTLS / Hysteria2 等订阅、分流与重写资源解析为 Quantumult X 格式，支持筛选、重命名、排序与策略指定。",
    lang: "zh-CN",
    cleanUrls: true,
    lastUpdated: true,
    sitemap: { hostname: "https://qx.tatalvpai.vip" },
    head: [
        ["link", { rel: "icon", type: "image/svg+xml", href: "/logo.svg" }],
        ["meta", { name: "theme-color", content: "#2f8fb3" }],
        ["meta", { property: "og:type", content: "website" }],
        ["meta", { property: "og:title", content: "QuantumultX 资源解析器" }],
        [
            "meta",
            {
                property: "og:description",
                content: "订阅、分流、重写一键转换为 Quantumult X 格式"
            }
        ],
        ["meta", { property: "og:url", content: "https://qx.tatalvpai.vip/" }]
    ],
    markdown: {
        container: {
            tipLabel: "提示",
            warningLabel: "注意",
            dangerLabel: "警告",
            infoLabel: "信息",
            detailsLabel: "详细信息"
        }
    },
    themeConfig: {
        logo: "/logo.svg",
        siteTitle: "QuantumultX 资源解析器",
        nav: [
            { text: "用户指南", link: "/guide/", activeMatch: "^/guide/(index|getting-started)?$" },
            { text: "配置说明", link: "/guide/configuration" },
            { text: "参数全表", link: "/guide/params" },
            { text: "FAQ", link: "/guide/faq" },
            {
                text: "更多",
                items: [
                    { text: "使用示例", link: "/guide/examples" },
                    { text: "更新日志", link: "/guide/changelog" },
                    { text: "功能对照", link: "/guide/parity" }
                ]
            },
            {
                text: "社区",
                items: [
                    { text: "GitHub 仓库", link: "https://github.com/MinimaxFlora/QuantumultX" },
                    {
                        text: "问题反馈",
                        link: "https://github.com/MinimaxFlora/QuantumultX/issues"
                    },
                    { text: "原项目 KOP-XIAO", link: "https://github.com/KOP-XIAO/QuantumultX" }
                ]
            }
        ],
        sidebar: [
            {
                text: "用户指南",
                items: [
                    { text: "介绍", link: "/guide/" },
                    { text: "快速开始", link: "/guide/getting-started" },
                    { text: "配置说明", link: "/guide/configuration" }
                ]
            },
            {
                text: "参数与示例",
                items: [
                    { text: "参数全表", link: "/guide/params" },
                    { text: "使用示例", link: "/guide/examples" }
                ]
            },
            {
                text: "帮助",
                items: [
                    { text: "常见问题 FAQ", link: "/guide/faq" },
                    { text: "更新日志", link: "/guide/changelog" },
                    { text: "功能对照", link: "/guide/parity" }
                ]
            }
        ],
        socialLinks: [{ icon: "github", link: "https://github.com/MinimaxFlora/QuantumultX" }],
        search: {
            provider: "local",
            options: {
                translations: {
                    button: { buttonText: "搜索文档", buttonAriaLabel: "搜索文档" },
                    modal: {
                        displayDetails: "显示详细列表",
                        resetButtonTitle: "清除查询条件",
                        backButtonTitle: "返回",
                        noResultsText: "无法找到相关结果",
                        footer: {
                            selectText: "选择",
                            navigateText: "切换",
                            closeText: "关闭",
                            searchByText: "搜索提供者"
                        }
                    }
                }
            }
        },
        outline: { level: [2, 3], label: "本页目录" },
        docFooter: { prev: "上一页", next: "下一页" },
        lastUpdated: { text: "最后更新于" },
        editLink: {
            pattern: "https://github.com/MinimaxFlora/QuantumultX/edit/main/docs/:path",
            text: "在 GitHub 上编辑此页"
        },
        footer: {
            message:
                'Quantumult X 资源解析器 · 独立实现，功能对标并致谢 <a href="https://github.com/KOP-XIAO/QuantumultX" target="_blank" rel="noreferrer">KOP-XIAO（Shawn）</a>',
            copyright:
                'MIT Licensed | © 2026 <a href="https://github.com/MinimaxFlora" target="_blank" rel="noreferrer">MinimaxFlora</a>'
        },
        returnToTopLabel: "回到顶部",
        sidebarMenuLabel: "菜单",
        darkModeSwitchLabel: "主题",
        lightModeSwitchTitle: "切换到浅色模式",
        darkModeSwitchTitle: "切换到深色模式",
        skipToContentLabel: "跳到内容"
    }
});
