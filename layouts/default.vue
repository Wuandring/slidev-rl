<script setup lang="ts">
defineProps<{
  title?: string;
  section?: string;
}>();
</script>

<template>
  <div class="slidev-layout fit-slide-shell">
    <header v-if="title || $frontmatter?.title" class="fit-header">
      <h1>{{ title || $frontmatter?.title }}</h1>
      <span v-if="section || $frontmatter?.section" class="fit-breadcrumb">
        {{ section || $frontmatter?.section }}
      </span>
    </header>

    <main class="fit-main">
      <slot />
    </main>

    <footer class="fit-footer">
      <span>Khoa Công nghệ Thông tin — ĐH KHTN TP.HCM (FIT@HCMUS)</span>
      <span class="fit-footer-page fit-num">
        {{ String($slidev?.nav?.currentPage ?? 1).padStart(2, '0') }} /
        {{ String($slidev?.nav?.total ?? 40).padStart(2, '0') }}
      </span>
    </footer>
  </div>
</template>
