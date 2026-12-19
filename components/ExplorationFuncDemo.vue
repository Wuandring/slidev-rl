<script setup lang="ts">
import { computed, ref } from 'vue';

const k = ref(10);
const nA = ref(10);
const nB = ref(1);
const uA = 4.0;
const uB = 2.0;

const bonusA = computed(() => k.value / nA.value);
const bonusB = computed(() => k.value / nB.value);
const fA = computed(() => uA + bonusA.value);
const fB = computed(() => uB + bonusB.value);
const winner = computed(() => (fB.value > fA.value ? 'B' : 'A'));

// Scale max 18 for crisp horizontal stacked bar width
const MAX_BAR = 15;
function pct(val: number): string {
  return `${Math.min(100, (val / MAX_BAR) * 100).toFixed(1)}%`;
}

function tryWinner() {
  if (winner.value === 'B') nB.value++;
  else nA.value++;
}

function resetDemo() {
  nA.value = 10;
  nB.value = 1;
}
</script>

<template>
  <div class="ef-wrap" @click.stop @pointerdown.stop @keydown.stop>
    <div class="ef-top">
      <div class="ef-slider-box">
        <label for="ef-k-slider">Hệ số khám phá <strong class="fit-num" style="color: #004B8D;">k = {{ k }}</strong></label>
        <input
          id="ef-k-slider"
          v-model.number="k"
          type="range"
          min="5"
          max="15"
          step="1"
          class="ef-slider"
          @keydown.stop
        />
      </div>
      <div class="ef-legend">
        <span class="ef-leg-item"><i class="ef-sw ef-sw-u"></i> u = Q ước lượng</span>
        <span class="ef-leg-item"><i class="ef-sw ef-sw-k"></i> Điểm thưởng k/n</span>
      </div>
      <div class="ef-btns">
        <button class="fit-btn fit-btn-primary fit-btn-lg" @click="tryWinner">
          Thử đường đang thắng ({{ winner }})
        </button>
        <button class="fit-btn" @click="resetDemo">Đặt lại</button>
      </div>
    </div>

    <!-- Harmonized Two-Tone FIT Blue Stacked Bar Comparison -->
    <div class="ef-bars ef-clickable" title="Bấm để thử đường đang thắng" @click="tryWinner">
      <!-- Đường A -->
      <div class="ef-bar-row" :class="{ 'ef-row-win': winner === 'A' }">
        <div class="ef-bar-meta">
          <span><strong>Đường A</strong> <span class="fit-num">(n = {{ nA }})</span></span>
          <span v-if="winner === 'A'" class="ef-pick">← Chọn A</span>
        </div>
        <div class="ef-track">
          <div class="ef-seg-u" :style="{ width: pct(uA) }">{{ uA.toFixed(1) }}</div>
          <div class="ef-seg-k" :style="{ width: pct(bonusA) }">+{{ bonusA.toFixed(1) }}</div>
        </div>
        <div class="ef-total fit-num">
          f = {{ uA }} + {{ k }}/{{ nA }} = <strong>{{ fA.toFixed(2) }}</strong>
        </div>
      </div>

      <!-- Đường B -->
      <div class="ef-bar-row" :class="{ 'ef-row-win': winner === 'B' }">
        <div class="ef-bar-meta">
          <span><strong>Đường B</strong> <span class="fit-num">(n = {{ nB }})</span></span>
          <span v-if="winner === 'B'" class="ef-pick">← Chọn B</span>
        </div>
        <div class="ef-track">
          <div class="ef-seg-u" :style="{ width: pct(uB) }">{{ uB.toFixed(1) }}</div>
          <div class="ef-seg-k" :style="{ width: pct(bonusB) }">+{{ bonusB.toFixed(1) }}</div>
        </div>
        <div class="ef-total fit-num">
          f = {{ uB }} + {{ k }}/{{ nB }} = <strong>{{ fB.toFixed(2) }}</strong>
        </div>
      </div>
    </div>

    <div class="ef-note">
      {{
        winner === 'B'
          ? 'Đường B thắng lúc đầu vì ít được thử (n nhỏ nên k/n lớn). Bấm thử vài lần để xem k/n giảm dần.'
          : 'Khi đã thử B đủ nhiều, k/n nhỏ lại nên tác tử tự quay về đường A có u cao hơn.'
      }}
    </div>
  </div>
</template>

<style scoped>
.ef-wrap {
  display: flex;
  flex-direction: column;
  gap: 22px;
  border-top: 1.5px solid var(--fit-ink);
  border-bottom: 1px solid var(--fit-rule);
  padding: 24px 26px;
  background: var(--fit-tint);
}

.ef-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.ef-slider-box {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 22px;
}

.ef-slider {
  width: 140px;
  accent-color: var(--fit-blue);
  cursor: pointer;
}

.ef-legend {
  display: flex;
  gap: 16px;
  font-size: 19px;
  font-weight: 500;
}

.ef-leg-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.ef-sw {
  display: inline-block;
  width: 16px;
  height: 14px;
}

.ef-sw-u { background: var(--fit-blue); }
.ef-sw-k { background: #8FB3D9; }

.ef-btns {
  display: flex;
  gap: 8px;
}

.ef-bars {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.ef-clickable {
  cursor: pointer;
}

.ef-bar-row {
  display: grid;
  grid-template-columns: 270px 1fr 270px;
  align-items: center;
  gap: 16px;
  padding: 12px 14px;
  background: #FFFFFF;
  border-left: 3px solid transparent;
}

.ef-row-win {
  border-left-color: var(--fit-blue);
}

.ef-bar-meta {
  font-size: 21px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.ef-pick {
  font-size: 18px;
  font-weight: 700;
  color: var(--fit-blue);
}

.ef-track {
  height: 32px;
  background: #E4E4E7;
  display: flex;
  overflow: hidden;
  border-radius: 2px;
}

.ef-seg-u {
  background: var(--fit-blue);
  color: #FFFFFF;
  font-size: 16px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: width 220ms ease;
}

.ef-seg-k {
  background: #8FB3D9;
  color: #18181B;
  font-size: 14px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: width 220ms ease;
  overflow: hidden;
}

.ef-total {
  font-size: 22px;
  text-align: right;
}

.ef-note {
  font-size: 21px;
  font-weight: 500;
  color: var(--fit-blue);
}
</style>
