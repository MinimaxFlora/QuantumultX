import type { PressTheme } from 'valaxy-theme-press'
import { defineValaxyConfig } from 'valaxy'
import { addonAlgolia } from 'valaxy-addon-algolia'
import { addonComponents } from 'valaxy-addon-components'

export default defineValaxyConfig<PressTheme.Config>({
  siteConfig: {
    lang: 'zh-CN',
    title: 'QuantumultX 资源解析器',
    url: 'https://qx.tatalvpai.vip',
    description: '将其它格式的服务器订阅、分流规则、重写规则解析为 Quantumult X 格式',
    author: {
      name: 'MinimaxFlora',
      link: 'https://github.com/MinimaxFlora',
    },
    search: {
      enable: true,
      type: 'fuse',
    },
    license: {
      enabled: false,
    },
  },
  addons: [
    addonAlgolia({
      appId: '',
      apiKey: '',
      indexName: '',
    }),
    addonComponents(),
  ],
  theme: 'press',
  themeConfig: {
    logo: '/logo.svg',
    sidebar: ['guide'],
    socialLinks: [
      { icon: 'i-ri-github-line', link: 'https://github.com/MinimaxFlora/QuantumultX' },
    ],
    nav: [
      { text: '指南', link: '/guide' },
      { text: '配置说明', link: '/guide/configuration' },
      { text: '参数全表', link: '/guide/params' },
      { text: '示例', link: '/guide/examples' },
      { text: 'FAQ', link: '/guide/faq' },
    ],
    editLink: {
      pattern: 'https://github.com/MinimaxFlora/QuantumultX/edit/main/:path',
    },
    footer: {
      message: 'Quantumult X 资源解析器 · 独立实现，功能对标 KOP-XIAO/QuantumultX',
      copyright: `© ${new Date().getFullYear()} <a href="https://github.com/MinimaxFlora" target="_blank">MinimaxFlora</a>`,
    },
  },
  unocss: {
    safelist: ['i-ri-home-line', 'i-ri-github-line', 'i-ri-arrow-up-line'],
  },
})
