<template>
  <div class="slidev-layout fit-section-shell">
    <div class="sec-top-bar">KHOA CÔNG NGHỆ THÔNG TIN — ĐH KHTN TP.HCM</div>
    <div class="sec-body">
      <div class="sec-accent-block">
        <slot />
      </div>
    </div>
    <div class="sec-footer">
      <span>Học Tăng Cường (Reinforcement Learning)</span>
      <span class="fit-num">
        {{ String($slidev?.nav?.currentPage ?? 1).padStart(2, '0') }} /
        {{ String($slidev?.nav?.total ?? 40).padStart(2, '0') }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.sec-top-bar {
  padding: 36px 72px 0 72px;
  font-size: 17px;
  font-weight: 500;
  letter-spacing: 0.05em;
  color: var(--fit-subtle);
}

.sec-body {
  flex: 1;
  padding: 0 72px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.sec-accent-block {
  border-left: 4px solid var(--fit-blue);
  padding-left: 28px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.sec-accent-block :deep(h2) {
  font-size: 21px !important;
  font-weight: 700 !important;
  color: var(--fit-muted) !important;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  margin: 0 !important;
}

.sec-accent-block :deep(h1) {
  font-size: 46px !important;
  font-weight: 900 !important;
  color: var(--fit-blue) !important;
  line-height: 1.15 !important;
  margin: 0 !important;
}

.sec-accent-block :deep(p) {
  font-size: 25px !important;
  color: var(--fit-muted) !important;
  margin: 4px 0 0 0 !important;
}

.sec-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 72px 20px 72px;
  border-top: 1px solid var(--fit-rule-light);
  font-size: 16px;
  color: var(--fit-subtle);
}
</style>
