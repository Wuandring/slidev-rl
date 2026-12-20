<script setup lang="ts">
import { computed, ref } from 'vue';
import { computeApproxWalkthroughExample } from '../lib/approx-q';

const ex = computeApproxWalkthroughExample();
const step = ref<0 | 1 | 2 | 3>(0);

const labels = [
  '0. Ban đầu',
  '1. Tính sai số δ',
  '2. Sửa đồng thời w',
  '3. Kiểm tra Q mới',
];

function nextStep() {
  step.value = (step.value >= 3 ? 0 : step.value + 1) as 0 | 1 | 2 | 3;
}

const nextBtnLabel = computed(() => {
  if (step.value === 0) return '1. Tính sai số δ →';
  if (step.value === 1) return '2. Sửa đồng thời w →';
  if (step.value === 2) return '3. Kiểm tra Q mới →';
  return 'Xem lại từ đầu';
});

const rows = [
  { key: 'w₀ (nền)', fIdx: 0, oldW: ex.oldW[0], newW: ex.newW[0], note: 'f₀ = 1 → giảm nhẹ' },
  { key: 'w₁ (gần mồi)', fIdx: 1, oldW: ex.oldW[1], newW: ex.newW[1], note: 'f₁ = 0 → giữ nguyên' },
  { key: 'w₂ (gần ma)', fIdx: 2, oldW: ex.oldW[2], newW: ex.newW[2], note: 'f₂ = 2 → giảm mạnh' },
];
</script>

<template>
  <div class="aqw-wrap" @click.stop @pointerdown.stop @keydown.stop>
    <div class="aqw-top-bar">
      <div class="aqw-main-btns">
        <button class="fit-btn fit-btn-primary fit-btn-lg aqw-next-btn" @click="nextStep">
          {{ nextBtnLabel }}
        </button>
        <button class="fit-btn" @click="step = 0">Đặt lại</button>
      </div>
      <div class="fit-step-strip" aria-label="Tiến trình cập nhật trọng số">
        <button
          v-for="(lbl, idx) in labels"
          :key="idx"
          class="fit-step-pill"
          :class="{
            'fit-step-pill-on': step === idx,
            'fit-step-pill-done': step > idx,
          }"
          @click="step = idx as 0 | 1 | 2 | 3"
        >
          {{ lbl }}
        </button>
      </div>
    </div>

    <div class="aqw-context fit-num">
      <div class="aqw-top-meta">
        <span><strong>“Bị ma bắt”</strong> (ví dụ số riêng):</span>
        <span class="fit-chip">r = −10 (kết thúc)</span>
        <span class="fit-chip">α = 0.1</span>
      </div>
      <div class="aqw-vec-row">
        <span><strong>f = (1, 0, 2)</strong></span>
        <span><strong>w cũ = (1, 2, −0.5)</strong></span>
        <span>Q cũ = 1×1 + 2×0 + (−0.5)×2 = <strong>0</strong></span>
      </div>
    </div>

    <div class="aqw-body">
      <div class="aqw-left">
        <div class="aqw-box" :class="{ 'aqw-box-active': step >= 1 }">
          <div class="aqw-box-title">Bước 1 · Sai số δ (dùng chung cho mọi wᵢ):</div>
          <div v-if="step >= 1" class="aqw-math fit-num">
            y = r = −10 ⇒ δ = −10 − 0 = <strong style="color: #9E2A2B;">−10</strong>
          </div>
          <div v-else class="aqw-wait">Bấm “1. Tính sai số δ” để tính độ lệch giữa thực tế và dự đoán.</div>
        </div>

        <div class="aqw-box" :class="{ 'aqw-box-active': step >= 3 }">
          <div class="aqw-box-title">Bước 3 · Dự đoán Q mới tại cùng f = (1, 0, 2):</div>
          <div v-if="step >= 3" class="aqw-math fit-num">
            Q<sub>mới</sub> = 0×1 + 2×0 + (−2.5)×2 = <strong style="color: #004B8D;">−5.0</strong>
            <span class="aqw-sub">→ Trọng số dùng chung làm thay đổi Q ở cả các tình huống khác.</span>
          </div>
          <div v-else class="aqw-wait">Bấm “3. Kiểm tra Q mới” sau khi sửa trọng số.</div>
        </div>
      </div>

      <div class="aqw-right">
        <table class="fit-table aqw-table">
          <thead>
            <tr>
              <th>Trọng số</th>
              <th>fᵢ</th>
              <th>w cũ</th>
              <th>w mới = w + 0.1·(−10)·fᵢ</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in rows"
              :key="row.key"
              :class="{ 'aqw-row-hl': step >= 2 && ex.f[row.fIdx] === 2 }"
            >
              <td>
                <strong>{{ row.key }}</strong>
                <span v-if="step >= 2" class="aqw-row-note"> · {{ row.note }}</span>
              </td>
              <td class="fit-num"><strong>{{ ex.f[row.fIdx] }}</strong></td>
              <td class="fit-num">{{ row.oldW }}</td>
              <td class="fit-num">
                <strong v-if="step >= 2" :style="{ color: row.fIdx === 2 ? '#9E2A2B' : '#18181B' }">
                  {{ row.newW }}
                </strong>
                <span v-else style="color: #A1A1AA;">—</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.aqw-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.aqw-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.aqw-main-btns {
  display: flex;
  align-items: center;
  gap: 10px;
}

.aqw-next-btn {
  min-width: 250px;
}

.aqw-context {
  border-top: 1.5px solid var(--fit-ink);
  border-bottom: 1px solid var(--fit-rule);
  background: var(--fit-tint);
  padding: 12px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 22px;
}

.aqw-top-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.aqw-vec-row {
  display: flex;
  flex-wrap: wrap;
  gap: 32px;
  font-size: 23px;
}

.aqw-body {
  display: grid;
  grid-template-columns: 445px 1fr;
  gap: 28px;
  align-items: stretch;
}

.aqw-left {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.aqw-box {
  flex: 1;
  border-top: 1.5px solid var(--fit-rule);
  border-bottom: 1px solid var(--fit-rule);
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  background: #FFFFFF;
}

.aqw-box-active {
  border-top: 2.5px solid var(--fit-blue);
  background: var(--fit-tint);
}

.aqw-box-title {
  font-size: 20px;
  font-weight: 700;
  color: var(--fit-muted);
}

.aqw-math {
  font-size: 25px;
  font-weight: 500;
}

.aqw-sub {
  display: block;
  font-size: 19px;
  color: var(--fit-blue);
  font-weight: 600;
  margin-top: 4px;
}

.aqw-wait {
  font-size: 20px;
  color: var(--fit-subtle);
}

.aqw-table th {
  font-size: 20px;
  padding: 12px 12px;
}

.aqw-table td {
  font-size: 22px;
  padding: 13px 12px;
}

.aqw-row-note {
  font-size: 18px;
  color: var(--fit-muted);
}

.aqw-row-hl td {
  background: var(--fit-blue-soft) !important;
}
</style>
