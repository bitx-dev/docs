<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { isV1Path, V1_HOME, V2_HOME } from '../config/api-versions'

// VitePress sets screenMenu when it renders the toggle in the mobile menu.
defineProps<{ screenMenu?: boolean }>()

const { page } = useData()
const isV1 = computed(() => isV1Path(page.value.relativePath))
</script>

<template>
  <div class="api-version-toggle" :class="{ 'screen-menu': screenMenu }" role="group" aria-label="API version">
    <span class="label">API</span>
    <span class="options">
      <a class="option" :class="{ active: !isV1 }" :href="withBase(V2_HOME)" :aria-current="isV1 ? undefined : 'true'">v2</a>
      <a class="option" :class="{ active: isV1 }" :href="withBase(V1_HOME)" :aria-current="isV1 ? 'true' : undefined">v1</a>
    </span>
  </div>
</template>

<style scoped>
.api-version-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
}

.label {
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 600;
}

.options {
  display: inline-flex;
  padding: 3px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg-soft);
}

.option {
  padding: 2px 12px;
  border-radius: 999px;
  color: var(--vp-c-text-2);
  font-size: 13px;
  font-weight: 600;
  line-height: 22px;
  text-decoration: none;
  transition: color 0.2s ease, background-color 0.2s ease;
}

.option:hover {
  color: var(--vp-c-text-1);
}

.option.active {
  background: var(--vp-c-brand-1);
  color: var(--vp-c-white);
}

/* Keeps the toggle off the search box */
.api-version-toggle:not(.screen-menu) {
  margin-right: 24px;
}

@media (max-width: 1359px) {
  .api-version-toggle:not(.screen-menu) .label {
    display: none;
  }
}

.api-version-toggle.screen-menu {
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid var(--vp-c-divider);
}

.api-version-toggle.screen-menu .label {
  color: var(--vp-c-text-1);
  font-size: 14px;
}
</style>
