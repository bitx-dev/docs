<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { computed } from 'vue'
import DefaultTheme from 'vitepress/theme'
import Footer from './Footer.vue'
import { isV1Path } from '../config/api-versions'

const { page, frontmatter } = useData()
const isHome = computed(() => {
  // Only show footer on the root index page
  return page.value.relativePath === 'index.md' && frontmatter.value.layout === 'home'
})
// API v1 pages get a notice, and hide the menus of the current documentation
const isV1 = computed(() => isV1Path(page.value.relativePath))
</script>

<template>
  <DefaultTheme.Layout :class="{ 'api-v1': isV1 }">
    <template #doc-before>
      <div v-if="isV1" class="api-v1-notice" role="note">
        <strong>API v1 is obsolete.</strong>
        This page describes the old API. Use <a :href="withBase('/v2/')">API v2</a> for new integrations, and see
        <a :href="withBase('/v2/migrate-from-v1')">Migrate from API v1</a> to move an existing one.
      </div>
    </template>
    <template #layout-bottom>
      <Footer v-if="isHome" />
    </template>
  </DefaultTheme.Layout>
</template>

<style>
/* On API v1 pages the navigation bar keeps only the version toggle. The sidebar lists every v1 page. */
.api-v1 .VPNavBarMenu > :not(.api-version-toggle),
.api-v1 .VPNavScreenMenu > :not(.api-version-toggle) {
  display: none !important;
}

.api-v1-notice {
  margin-bottom: 24px;
  padding: 12px 16px;
  border: 1px solid var(--vp-c-warning-2);
  border-radius: 8px;
  background: var(--vp-c-warning-soft);
  color: var(--vp-c-text-1);
  font-size: 14px;
  line-height: 22px;
}

.api-v1-notice a {
  color: var(--vp-c-brand-1);
  font-weight: 600;
  text-decoration: underline;
}
</style>
