<script setup lang="ts">
import { computed, ref } from 'vue';

const gamma = ref<number>(0.9);
const delayedReturn = computed(() => Number((gamma.value * 10).toFixed(1)));
const winner = computed(() => (delayedReturn.value > 8 ? 'B' : delayedReturn.value < 8 ? 'A' : 'TIE'));
</script>

<template>
  <div class="gc-wrap" @click.stop @pointerdown.stop @keydown.stop>
    <div class="gc-slider-row">
      <label for="gc-gamma" class="gc-lbl">
        Thử hệ số chiết khấu <strong class="fit-num" style="color: #004B8D;">γ = {{ gamma.toFixed(1) }}</strong>
      </label>
      <input
        id="gc-gamma"
        v-model.number="gamma"
        type="range"
        min="0"
        max="1"
        step="0.1"
        class="gc-slider"
        @keydown.stop
      />
      <div class="gc-presets">
        <button class="fit-btn" :class="{ 'fit-btn-active': gamma === 0.5 }" @click="gamma = 0.5">γ = 0.5</button>
        <button class="fit-btn" :class="{ 'fit-btn-active': gamma === 0.9 }" @click="gamma = 0.9">γ = 0.9</button>
      </div>
    </div>

    <div class="gc-bars">
      <!-- Option A -->
      <div class="gc-bar-row">
        <div class="gc-bar-name">
          <strong>A: Nhận 8 ngay</strong>
          <span v-if="winner === 'A'" class="gc-pick">← Chọn A</span>
        </div>
        <div class="gc-track">
          <div
            class="gc-fill"
            :class="winner === 'A' ? 'gc-fill-win' : 'gc-fill-dim'"
            :style="{ width: '80%' }"
          ></div>
        </div>
        <div class="gc-score fit-num">G = <strong>8.0</strong></div>
      </div>

      <!-- Option B -->
      <div class="gc-bar-row">
        <div class="gc-bar-name">
          <strong>B: Chờ 1 bước nhận 10</strong>
          <span v-if="winner === 'B'" class="gc-pick">← Chọn B</span>
          <span v-else-if="winner === 'TIE'" class="gc-tie">Bằng nhau</span>
        </div>
        <div class="gc-track">
          <div
            class="gc-fill"
            :class="winner === 'B' ? 'gc-fill-win' : 'gc-fill-dim'"
            :style="{ width: `${delayedReturn * 10}%` }"
          ></div>
        </div>
        <div class="gc-score fit-num">
          G = 0 + {{ gamma.toFixed(1) }}×10 = <strong>{{ delayedReturn.toFixed(1) }}</strong>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gc-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px 22px;
  border-top: 1.5px solid var(--fit-ink);
  border-bottom: 1px solid var(--fit-rule);
  background: var(--fit-tint);
}

.gc-slider-row {
  display: flex;
  align-items: center;
  gap: 18px;
}

.gc-lbl {
  font-size: 23px;
  font-weight: 500;
  min-width: 265px;
}

.gc-slider {
  flex: 1;
  accent-color: var(--fit-blue);
  cursor: pointer;
}

.gc-presets {
  display: flex;
  gap: 8px;
}

.gc-bars {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.gc-bar-row {
  display: grid;
  grid-template-columns: 350px 1fr 250px;
  align-items: center;
  gap: 16px;
}

.gc-bar-name {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 22px;
}

.gc-pick {
  font-size: 19px;
  font-weight: 700;
  color: var(--fit-blue);
}

.gc-tie {
  font-size: 19px;
  font-weight: 600;
  color: var(--fit-muted);
}

.gc-track {
  height: 22px;
  background: #E4E4E7;
  border-radius: 2px;
  overflow: hidden;
}

.gc-fill {
  height: 100%;
  transition: width 220ms ease;
}

.gc-fill-dim { background: #9CA3AF; }
.gc-fill-win { background: var(--fit-blue); }

.gc-score {
  font-size: 22px;
  text-align: right;
}
</style>
