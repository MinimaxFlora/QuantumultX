import type { PressTheme } from 'valaxy-theme-press'
import { $t, defineValaxyConfig } from 'valaxy'
import { addonAlgolia } from 'valaxy-addon-algolia'
import { addonComponents } from 'valaxy-addon-components'

export default defineValaxyConfig<PressTheme.Config>({
  siteConfig: {
    lang: 'zh-CN',
    languages: ['zh-CN', 'en'],
    title: $t('siteConfig.title'),
    url: 'https://qx.tatalvpai.vip',
    description: $t('siteConfig.description'),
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
      { text: 'nav.guide', link: '/guide' },
      { text: 'nav.configuration', link: '/guide/configuration' },
      { text: 'nav.params', link: '/guide/params' },
      { text: 'nav.examples', link: '/guide/examples' },
      { text: 'nav.faq', link: '/guide/faq' },
    ],
    editLink: {
      pattern: 'https://github.com/MinimaxFlora/QuantumultX/edit/main/:path',
    },
    footer: {
      message: 'Quantumult X Resource Parser · Quantumult X 资源解析器 — an independent implementation, feature-matched to KOP-XIAO/QuantumultX · 独立实现，功能对标 KOP-XIAO/QuantumultX',
      copyright: `© ${new Date().getFullYear()} <a href="https://github.com/MinimaxFlora" target="_blank">MinimaxFlora</a>`,
    },
  },
  unocss: {
    safelist: ['i-ri-home-line', 'i-ri-github-line', 'i-ri-arrow-up-line'],
  },
})
