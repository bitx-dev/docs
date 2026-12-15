import { defineConfig } from 'vitepress'
import apiEndpointsPlugin from './plugins/api-endpoints-plugin'
import { SITE_CONFIG, getBasePath } from './config/site-config'
import { API_ENDPOINTS } from './config/api-endpoints'
import { V1_SECTIONS, isV1Path } from './config/api-versions'

// Resolve a dotted path (e.g. "sandbox.baseUrl") against a source object.
function resolvePath(source: Record<string, any>, path: string): string {
  const value = path.split('.').reduce((acc, key) => (acc == null ? acc : acc[key]), source)
  return value == null ? `{{ MISSING:${path} }}` : String(value)
}

// Build-time replacement of {{ $api.* }} / {{ $site.* }} template variables.
// Vue's runtime {{ }} interpolation does not work inside Shiki-highlighted
// fenced code blocks (the highlighter splits "{{ expr }}" into separate
// spans), so we substitute these tokens directly in the raw markdown source
// before it is tokenized/highlighted. This guarantees correct rendering
// everywhere: prose, inline code, and fenced code blocks alike.
function apiVarsMarkdownPlugin(md: any) {
  md.core.ruler.before('normalize', 'bitxpay_api_vars', (state: any) => {
    state.src = state.src
      .replace(/\{\{\s*\$api\.([\w.]+)\s*\}\}/g, (_: string, path: string) =>
        resolvePath(API_ENDPOINTS, path)
      )
      .replace(/\{\{\s*\$site\.([\w.]+)\s*\}\}/g, (_: string, path: string) =>
        resolvePath(SITE_CONFIG, path)
      )
  })
}

// Sidebar of the API v1 pages. They have no menus in the navigation bar,
// so this one sidebar lists all of them. The section of the open page unfolds.
const V1_SIDEBAR = [
  {
    text: 'Get Started',
    collapsed: true,
    items: [
      { text: 'Introduction', link: '/get-started/' },
      { text: 'Supported Networks', link: '/get-started/supported-networks' },
      { text: 'Authentication', link: '/get-started/authentication' },
      { text: 'Quick Start', link: '/get-started/quick-start' },
      { text: 'Webhooks', link: '/get-started/webhooks' }
    ]
  },
  {
    text: 'API Reference',
    collapsed: true,
    items: [
      { text: 'Overview', link: '/api-reference/' },
      { text: 'Authentication', link: '/api-reference/authentication' },
      { text: 'Payments', link: '/api-reference/payments' },
      { text: 'Public Checkout', link: '/api-reference/checkout' },
      { text: 'Subscriptions', link: '/api-reference/subscriptions' },
      { text: 'Webhook Event Data', link: '/api-reference/webhook-events' },
      { text: 'Webhook Management', link: '/api-reference/webhooks' },
      { text: 'Route Inventory', link: '/api-reference/public-api-routes' },
      { text: 'Request & Response Fields', link: '/api-reference/data-models' }
    ]
  },
  {
    text: 'SDKs & Libraries',
    collapsed: true,
    items: [
      { text: 'Overview', link: '/sdks/' },
      { text: 'JavaScript / TypeScript SDK', link: '/sdks/javascript-sdk' },
      { text: 'Wallet SDK', link: '/sdks/wallet-sdk' }
    ]
  },
  {
    text: 'Integration',
    collapsed: true,
    items: [
      { text: 'Overview', link: '/integration/' },
      { text: 'Webhooks', link: '/integration/webhooks' },
      { text: 'Environments', link: '/integration/environments' }
    ]
  },
  {
    text: 'Security',
    collapsed: true,
    items: [
      { text: 'Overview', link: '/security/' },
      { text: 'Authentication', link: '/security/authentication' },
      { text: 'Best Practices', link: '/security/best-practices' }
    ]
  },
  {
    text: 'Testing & Tools',
    collapsed: true,
    items: [
      { text: 'Overview', link: '/testing/' },
      { text: 'Postman Setup', link: '/testing/postman-setup' },
      { text: 'API Testing Tools', link: '/testing/api-testing-tools' },
      { text: 'Troubleshooting', link: '/testing/troubleshooting' }
    ]
  }
]

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: SITE_CONFIG.title,
  description: SITE_CONFIG.description,

  // Base path: root for both local dev and production (custom domain docs.bitxpay.com)
  base: getBasePath(),

  // Clean URLs without .html extension
  cleanUrls: SITE_CONFIG.features.cleanUrls,

  // Enable git-based "last updated" timestamps (required for themeConfig.lastUpdated to render)
  lastUpdated: true,

  // API v1 pages say so in the browser tab: "Authentication (API v1) | BITXpay"
  transformPageData(pageData) {
    if (isV1Path(pageData.relativePath)) {
      pageData.title = `${pageData.title} (API v1)`
    }
  },

  // SEO: Generate sitemap
  sitemap: {
    hostname: SITE_CONFIG.seo.hostname
  },

  // Head tags for SEO
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: SITE_CONFIG.theme.logo }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: SITE_CONFIG.theme.logo }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '16x16', href: SITE_CONFIG.theme.logo }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: SITE_CONFIG.theme.appleIcon }],
    ['meta', { name: 'theme-color', content: SITE_CONFIG.theme.primaryColor }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: SITE_CONFIG.title + ' Documentation' }],
    ['meta', { property: 'og:image', content: SITE_CONFIG.seo.ogImage }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    ['link', { href: SITE_CONFIG.fonts.google.url, rel: 'stylesheet' }]
  ],

  themeConfig: {
    // Site logo
    logo: SITE_CONFIG.theme.logo,
    siteTitle: false, // logo.svg already contains the wordmark

    // Navigation bar: the current documentation (API v2) and the version toggle.
    // On API v1 pages the theme hides these menus and leaves only the toggle.
    nav: [
      {
        text: 'Documentation',
        items: [
          { text: 'Overview', link: '/v2/' },
          { text: 'Quickstart', link: '/v2/quickstart' },
          { text: 'Authentication', link: '/v2/authentication' },
          { text: 'Making Requests', link: '/v2/making-requests' },
          { text: 'Errors', link: '/v2/errors' }
        ]
      },
      {
        text: 'Guides',
        items: [
          { text: 'Payment Links', link: '/v2/payment-links' },
          { text: 'Subscriptions', link: '/v2/subscriptions' },
          { text: 'Webhooks', link: '/v2/webhooks' },
          { text: 'Testing', link: '/v2/testing' },
          { text: 'Go-Live Checklist', link: '/v2/go-live-checklist' }
        ]
      },
      { text: 'API Reference', link: '/v2/reference/', activeMatch: '^/v2/reference/' },
      {
        text: 'Support',
        items: [
          { text: 'Migrate from API v1', link: '/v2/migrate-from-v1' },
          { text: 'Contribute', link: '/contribution/' },
          { text: 'NPM Package', link: 'https://www.npmjs.com/package/kentucky-signer-viem?activeTab=readme' },
          { text: 'Telegram', link: 'https://telegram.me/bitxes' }
        ]
      },
      { component: 'ApiVersionToggle' }
    ],

    sidebar: {
      // Pages under /v2/ are generated from MERCHANT_API_V2.md by scripts/build-v2-docs.mjs
      '/v2/': [
        {
          text: 'Get Started',
          items: [
            { text: 'Overview', link: '/v2/' },
            { text: 'Quickstart', link: '/v2/quickstart' },
            { text: 'Authentication', link: '/v2/authentication' },
            { text: 'Making requests', link: '/v2/making-requests' },
            { text: 'Errors', link: '/v2/errors' }
          ]
        },
        {
          text: 'Guides',
          items: [
            { text: 'Accept payments with payment links', link: '/v2/payment-links' },
            { text: 'Sell subscriptions', link: '/v2/subscriptions' },
            { text: 'Webhooks', link: '/v2/webhooks' },
            { text: 'Testing', link: '/v2/testing' },
            { text: 'Go-live checklist', link: '/v2/go-live-checklist' },
            { text: 'Migrate from API v1', link: '/v2/migrate-from-v1' }
          ]
        },
        {
          text: 'API Reference',
          items: [
            { text: 'All endpoints', link: '/v2/reference/' },
            { text: 'Account', link: '/v2/reference/account' },
            { text: 'Currencies', link: '/v2/reference/currencies' },
            { text: 'Networks', link: '/v2/reference/networks' },
            { text: 'Customers', link: '/v2/reference/customers' },
            { text: 'Payment links', link: '/v2/reference/payment-links' },
            { text: 'Payments', link: '/v2/reference/payments' },
            { text: 'Plans', link: '/v2/reference/plans' },
            { text: 'Subscriptions', link: '/v2/reference/subscriptions' },
            { text: 'Charges', link: '/v2/reference/charges' },
            { text: 'Events', link: '/v2/reference/events' },
            { text: 'Webhook endpoints', link: '/v2/reference/webhook-endpoints' },
            { text: 'Test helpers', link: '/v2/reference/test-helpers' }
          ]
        }
      ],
      // Every API v1 section shows the same sidebar
      ...Object.fromEntries(V1_SECTIONS.map((section) => [`/${section}/`, V1_SIDEBAR])),
      '/contribution/': [
        {
          text: 'Contribution',
          items: [
            { text: 'Guidelines', link: '/contribution/' }
          ]
        }
      ]
    },

    // Social links
    socialLinks: [
      { icon: 'github', link: 'https://www.npmjs.com/package/kentucky-signer-viem?activeTab=readme' }
    ],

    // Search configuration (built-in local search)
    search: {
      provider: 'local',
      options: {
        detailedView: true,
        // Search covers the current documentation only, not the API v1 pages
        _render(src, env, md) {
          const html = md.render(src, env)
          if (env.frontmatter?.search === false || isV1Path(env.relativePath)) return ''
          return html
        },
        translations: {
          button: {
            buttonText: 'Search docs...',
            buttonAriaLabel: 'Search documentation'
          }
        }
      }
    },

    // Footer (using custom component)
    footer: {
      message: '',
      copyright: ''
    },

    // Last updated
    lastUpdated: {
      text: 'Last updated',
      formatOptions: {
        dateStyle: 'medium',
        timeStyle: 'short'
      }
    },

    // Outline configuration (table of contents)
    outline: {
      level: [2, 3],
      label: 'On this page'
    }
  },

  // Markdown configuration
  markdown: {
    lineNumbers: true,
    theme: {
      light: 'github-light',
      dark: 'github-dark'
    },
    config: (md) => {
      md.use(apiVarsMarkdownPlugin)
    }
  }
})
