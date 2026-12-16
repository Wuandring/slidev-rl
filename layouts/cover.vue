<template>
  <div class="slidev-layout fit-cover-shell">
    <div class="cover-top-strip"></div>

    <!-- Clean Institutional Header on Pure White -->
    <div class="cover-inst">
      <div class="cover-uni">TRƯỜNG ĐẠI HỌC KHOA HỌC TỰ NHIÊN — ĐHQG TP.HCM</div>
      <div class="cover-fac">KHOA CÔNG NGHỆ THÔNG TIN (FIT@HCMUS)</div>
    </div>

    <!-- Generous Center Title Block -->
    <div class="cover-body">
      <slot />
    </div>

    <!-- Clean Minimal Footer -->
    <div class="cover-footer">
      <span>Tham khảo: CS188 UC Berkeley (Fall 2026) — Lecture 10 &amp; 11</span>
      <span class="fit-num">
        {{ String($slidev?.nav?.currentPage ?? 1).padStart(2, '0') }} /
        {{ String($slidev?.nav?.total ?? 40).padStart(2, '0') }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.cover-top-strip {
  height: 5px;
  width: 100%;
  background: var(--fit-blue);
}

.cover-inst {
  padding: 36px 72px 0 72px;
}

.cover-uni {
  font-size: 17px;
  font-weight: 500;
  letter-spacing: 0.05em;
  color: var(--fit-muted);
}

.cover-fac {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: var(--fit-blue);
  margin-top: 4px;
}

.cover-body {
  flex: 1;
  padding: 0 72px 24px 72px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 14px;
}

.cover-body :deep(h1) {
  font-size: 56px !important;
  font-weight: 900 !important;
  line-height: 1.12 !important;
  color: var(--fit-blue) !important;
  margin: 0 !important;
}

.cover-body :deep(p) {
  font-size: 28px !important;
  line-height: 1.48 !important;
  color: var(--fit-ink);
  margin: 0 !important;
}

.cover-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 72px 20px 72px;
  border-top: 1px solid var(--fit-rule-light);
  font-size: 16px;
  font-weight: 400;
  color: var(--fit-subtle);
}
</style>
