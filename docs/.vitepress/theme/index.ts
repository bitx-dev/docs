import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import Layout from './Layout.vue'
import ApiVersionToggle from './ApiVersionToggle.vue'
import apiEndpointsPlugin from '../plugins/api-endpoints-plugin'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app, router }) {
    // Register API endpoints plugin
    app.use(apiEndpointsPlugin)

    // The API version toggle is a navigation item (see nav in config.ts)
    app.component('ApiVersionToggle', ApiVersionToggle)

    // Force light mode on app initialization
    if (typeof window !== 'undefined') {
      // Set light mode in localStorage
      localStorage.setItem('vitepress-theme-appearance', 'light')
      // Remove dark class if present
      document.documentElement.classList.remove('dark')
    }
  }
} satisfies Theme
