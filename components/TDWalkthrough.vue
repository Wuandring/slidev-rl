<script setup lang="ts">
import { computed, ref } from 'vue';
import { computeTDSequence, type CrossStateId } from '../lib/cross-map';

const stepIdx = ref<0 | 1 | 2 | 3>(0);
const alpha = ref<number>(0.5);

const sequence = computed(() => computeTDSequence(alpha.value, 1));
const current = computed(() => sequence.value[stepIdx.value]);

const POS_MAP: Record<CrossStateId, [number, number]> = {
  A: [0, 1],
  B: [1, 0],
  C: [1, 1],
  D: [1, 2],
  E: [2, 1],
};

const robotNode = computed<CrossStateId>(() => {
  if (stepIdx.value === 0) return 'B';
  return current.value.to ?? 'B';
});

const robotCoords = computed(() => {
  const [r, c] = POS_MAP[robotNode.value];
  return { x: c * 102 + 64, y: r * 102 + 4 };
});

function fmt(n: number): string {
  const rounded = Math.round(n * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/\.?0+$/, '');
}

const tugPercent = computed(() => Math.round(alpha.value * 100));

function nextStep() {
  stepIdx.value = (stepIdx.value >= 3 ? 0 : stepIdx.value + 1) as 0 | 1 | 2 | 3;
}

const nextBtnLabel = computed(() => {
  if (stepIdx.value === 0) return 'Bước tiếp: 1. B → C →';
  if (stepIdx.value === 1) return 'Bước tiếp: 2. C → D →';
  if (stepIdx.value === 2) return 'Bước tiếp: 3. B → C lại →';
  return 'Xem lại từ đầu';
});
</script>

<template>
  <div class="td-wrap" @click.stop @pointerdown.stop @keydown.stop>
    <!-- Left: Pure White 3x3 Cross Map + FIT Blue Flow Arc + Robot -->
    <div class="td-left">
      <div class="td-map-head">Giá trị V(s) tại bản đồ (γ = 1)</div>

      <div class="td-grid-box">
        <div class="td-grid">
          <div class="td-cell td-wall"></div>
          <div class="td-cell">
            <span class="td-name">A</span>
            <span class="td-val fit-num">{{ fmt(current.values.A) }}</span>
          </div>
          <div class="td-cell td-wall"></div>

          <div
            class="td-cell"
            :class="{
              'td-updated': current.from === 'B',
              'td-source': current.to === 'B',
            }"
          >
            <span class="td-name">B</span>
            <span class="td-val fit-num">{{ fmt(current.values.B) }}</span>
          </div>
          <div
            class="td-cell"
            :class="{
              'td-updated': current.from === 'C',
              'td-source': current.to === 'C',
            }"
          >
            <span class="td-name">C</span>
            <span class="td-val fit-num">{{ fmt(current.values.C) }}</span>
          </div>
          <div class="td-cell td-goal" :class="{ 'td-source': current.to === 'D' }">
            <span class="td-name">D</span>
            <span class="td-val fit-num">{{ fmt(current.values.D) }}</span>
          </div>

          <div class="td-cell td-wall"></div>
          <div class="td-cell">
            <span class="td-name">E</span>
            <span class="td-val fit-num">{{ fmt(current.values.E) }}</span>
          </div>
          <div class="td-cell td-wall"></div>
        </div>

        <!-- Curved backward value-propagation arrow overlay (FIT Blue) -->
        <svg viewBox="0 0 300 300" class="td-overlay-svg">
          <defs>
            <marker id="td-flow" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
              <path d="M1,1 L8,4.5 L1,8 Z" fill="#004B8D" />
            </marker>
          </defs>
          <path
            v-if="stepIdx === 2"
            d="M 248 110 Q 198 78 152 110"
            fill="none"
            stroke="#004B8D"
            stroke-width="3.2"
            stroke-dasharray="5 3"
            marker-end="url(#td-flow)"
          />
          <path
            v-if="stepIdx === 3"
            d="M 148 110 Q 98 78 52 110"
            fill="none"
            stroke="#004B8D"
            stroke-width="3.2"
            stroke-dasharray="5 3"
            marker-end="url(#td-flow)"
          />
        </svg>

        <!-- Robot Badge -->
        <div
          class="td-robot"
          :style="{ transform: `translate(${robotCoords.x}px, ${robotCoords.y}px)` }"
        >
          <svg viewBox="0 0 48 48" style="width: 26px; height: 26px;">
            <rect x="10" y="14" width="28" height="22" rx="5" fill="#004B8D" />
            <line x1="24" y1="6" x2="24" y2="14" stroke="#004B8D" stroke-width="3" />
            <circle cx="24" cy="5" r="3.5" fill="#004B8D" />
            <circle cx="18" cy="24" r="3.5" fill="#FFFFFF" />
            <circle cx="30" cy="24" r="3.5" fill="#FFFFFF" />
          </svg>
        </div>
      </div>

      <div class="td-legend">
        <span class="fit-chip" style="border-color: #004B8D; color: #004B8D;">Ô vừa cập nhật</span>
        <span class="fit-chip" style="border-style: dashed; border-color: #52525B;">Ô cung cấp V(s′)</span>
      </div>
    </div>

    <!-- Right: Step Controls + Alpha Tug-of-War + Live Equation -->
    <div class="td-right">
      <div class="td-step-bar">
        <button class="fit-btn fit-btn-primary fit-btn-lg td-next-btn" @click="nextStep">
          {{ nextBtnLabel }}
        </button>
        <button class="fit-btn" @click="stepIdx = 0">Đặt lại</button>
      </div>

      <div class="fit-step-strip td-pills" aria-label="Tiến trình TD">
        <button
          v-for="item in sequence"
          :key="item.stepIndex"
          class="fit-step-pill"
          :class="{
            'fit-step-pill-on': stepIdx === item.stepIndex,
            'fit-step-pill-done': stepIdx > item.stepIndex,
          }"
          @click="stepIdx = item.stepIndex"
        >
          {{ item.title }}
        </button>
      </div>

      <!-- Alpha slider + 1-click presets -->
      <div class="td-alpha-box">
        <label class="td-slider-label" for="td-alpha-slider">
          Tốc độ học <strong class="fit-num" style="color: #004B8D;">α = {{ alpha.toFixed(1) }}</strong>
        </label>
        <input
          id="td-alpha-slider"
          v-model.number="alpha"
          type="range"
          min="0.1"
          max="0.9"
          step="0.1"
          class="td-slider"
          @keydown.stop
        />
        <div class="td-alpha-presets">
          <button
            v-for="val in [0.2, 0.5, 0.8]"
            :key="val"
            class="fit-step-pill fit-num"
            :class="{ 'fit-step-pill-on': Math.abs(alpha - val) < 0.01 }"
            @click="alpha = val"
          >
            {{ val.toFixed(1) }}
          </button>
        </div>
      </div>

      <!-- Calculation + Visual Interpolation Bar -->
      <div class="td-calc-box">
        <div class="td-calc-title fit-num">
          Mẫu quan sát: <strong>{{ current.transitionLabel }}</strong>
        </div>

        <div v-if="current.stepIndex === 0" class="td-calc-empty">
          Bấm <strong>“Bước 1: B → C”</strong> để quan sát TD cập nhật sau từng bước, rồi bấm tiếp Bước 2 và Bước 3.
        </div>

        <template v-else>
          <div class="td-calc-lines fit-num">
            <div>
              Mục tiêu: y = {{ current.reward }} + 1 × {{ fmt(current.nextV!) }} =
              <strong style="color: #18181B;">{{ fmt(current.target!) }}</strong>
            </div>
            <div>
              Cập nhật: V({{ current.from }}) ← {{ fmt(current.oldV!) }} + {{ alpha.toFixed(1) }} × ({{ fmt(current.target!) }} − {{ fmt(current.oldV!) }}) =
              <strong style="color: #004B8D; font-size: 27px;">{{ fmt(current.newV!) }}</strong>
            </div>
          </div>

          <!-- Visual Tug-of-War Interpolation Bar -->
          <div class="td-tug-wrap fit-num">
            <div class="td-tug-ends">
              <span>V cũ = {{ fmt(current.oldV!) }}</span>
              <span style="color: #004B8D; font-weight: 700;">Dịch {{ tugPercent }}% về phía y</span>
              <span style="color: #18181B; font-weight: 700;">y = {{ fmt(current.target!) }}</span>
            </div>
            <div class="td-tug-track">
              <div class="td-tug-fill" :style="{ width: `${tugPercent}%` }"></div>
              <div class="td-tug-knob" :style="{ left: `calc(${tugPercent}% - 9px)` }"></div>
            </div>
          </div>
        </template>
      </div>

      <div class="td-explain">
        {{ current.explanation }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.td-wrap {
  display: grid;
  grid-template-columns: 330px 1fr;
  gap: 34px;
  align-items: start;
}

.td-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.td-map-head {
  font-size: 22px;
  font-weight: 700;
  color: var(--fit-blue);
}

.td-grid-box {
  position: relative;
  width: 300px;
  height: 300px;
}

.td-grid {
  display: grid;
  grid-template-columns: repeat(3, 94px);
  grid-template-rows: repeat(3, 94px);
  gap: 8px;
}

.td-cell {
  border: 1.5px solid #A1A1AA;
  background: #FFFFFF;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.td-wall {
  background: #3F3F46;
  border-color: #27272A;
}

.td-goal {
  background: #FFFFFF;
  border: 1.5px solid var(--fit-pos);
}

.td-updated {
  background: var(--fit-blue-soft);
  border-color: var(--fit-blue);
  border-width: 2.5px;
}

.td-source {
  outline: 2px dashed var(--fit-muted);
  outline-offset: 2px;
}

.td-name {
  font-size: 19px;
  font-weight: 700;
  color: var(--fit-muted);
}

.td-val {
  font-size: 30px;
  font-weight: 900;
  color: var(--fit-ink);
}

.td-overlay-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 3;
}

.td-robot {
  position: absolute;
  top: 0;
  left: 0;
  width: 26px;
  height: 26px;
  transition: transform 280ms ease;
  pointer-events: none;
  z-index: 4;
}

.td-legend {
  display: flex;
  gap: 8px;
}

.td-right {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.td-step-bar {
  display: flex;
  align-items: center;
  gap: 12px;
}

.td-next-btn {
  flex: 1;
}

.td-pills {
  flex-wrap: wrap;
}

.td-alpha-box {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  background: var(--fit-tint);
  border-top: 1px solid var(--fit-rule);
  border-bottom: 1px solid var(--fit-rule);
}

.td-slider-label {
  font-size: 21px;
  min-width: 185px;
}

.td-slider {
  flex: 1;
  accent-color: var(--fit-blue);
  cursor: pointer;
}

.td-alpha-presets {
  display: flex;
  gap: 6px;
}

.td-calc-box {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 16px;
  border: 1px solid var(--fit-rule);
  min-height: 162px;
  justify-content: center;
}

.td-calc-title {
  font-size: 22px;
}

.td-calc-empty {
  font-size: 22px;
  color: var(--fit-muted);
  line-height: 1.45;
}

.td-calc-lines {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 23px;
}

.td-tug-wrap {
  margin-top: 4px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.td-tug-ends {
  display: flex;
  justify-content: space-between;
  font-size: 18px;
  color: var(--fit-muted);
}

.td-tug-track {
  position: relative;
  height: 10px;
  background: #E4E4E7;
  border-radius: 2px;
}

.td-tug-fill {
  height: 100%;
  background: var(--fit-blue);
}

.td-tug-knob {
  position: absolute;
  top: -5px;
  width: 18px;
  height: 20px;
  background: var(--fit-blue);
  border: 2px solid #FFFFFF;
}

.td-explain {
  padding: 10px 16px;
  background: var(--fit-tint);
  border-left: 3px solid var(--fit-blue);
  font-size: 22px;
  font-weight: 500;
}
</style>
