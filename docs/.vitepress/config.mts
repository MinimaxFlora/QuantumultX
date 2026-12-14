import { defineConfig } from "vitepress";
import { defineTeekConfig } from "vitepress-theme-teek/config";

const teekConfig = defineTeekConfig({
    teekHome: false,
    vpHome: true,
    author: { name: "MinimaxFlora", link: "https://github.com/MinimaxFlora" },
    footerInfo: {
        theme: { name: "Theme by Teek" },
        copyright: { createYear: 2026, suffix: "MinimaxFlora" }
    }
});

export default defineConfig({
    extends: teekConfig,
    title: "QuantumultX 资源解析器",
    description: "将其它格式的订阅、分流、重写资源解析为 Quantumult X 格式",
    lang: "zh-CN",
    cleanUrls: true,
    themeConfig: {
        nav: [
            { text: "首页", link: "/" },
            { text: "使用指南", link: "/guide/" },
            { text: "参数说明", link: "/guide/params" },
            { text: "示例", link: "/guide/examples" },
            { text: "FAQ", link: "/guide/faq" },
            { text: "GitHub", link: "https://github.com/MinimaxFlora/QuantumultX" }
        ],
        sidebar: [
            {
                text: "指南",
                items: [
                    { text: "介绍与安装", link: "/guide/" },
                    { text: "参数说明", link: "/guide/params" },
            { text: "示例", link: "/guide/examples" },
            { text: "FAQ", link: "/guide/faq" },
                    { text: "使用示例", link: "/guide/examples" },
                    { text: "常见问题", link: "/guide/faq" },
                    { text: "更新日志", link: "/guide/changelog" },
                    { text: "功能对照", link: "/guide/parity" }
                ]
            }
        ],
        socialLinks: [{ icon: "github", link: "https://github.com/MinimaxFlora/QuantumultX" }],
        search: { provider: "local" },
        outline: { level: [2, 3], label: "本页目录" },
        docFooter: { prev: "上一页", next: "下一页" },
        lastUpdated: { text: "最后更新" }
    }
});
