<script setup lang="ts">
import { computed, ref } from 'vue';
import { computeQUpdate } from '../lib/rl-engine';

const stage = ref<0 | 1 | 2>(0);
const isTerminalCase = ref(false);

const result = computed(() =>
  computeQUpdate(2, 4, 6, isTerminalCase.value, 0.5, 0.9)
);

function toggleTerminal() {
  isTerminalCase.value = !isTerminalCase.value;
}
</script>

<template>
  <div class="qe-wrap" @click.stop @pointerdown.stop @keydown.stop>
    <div class="qe-given">
      <div class="qe-given-vals fit-num">
        <span>Q(s, a) = <strong>2</strong></span>
        <span>r = <strong>4</strong></span>
        <span>max Q(s′, a′) = <strong>6</strong></span>
        <span>α = <strong>0.5</strong></span>
        <span>γ = <strong>0.9</strong></span>
      </div>
      <div class="qe-mode-row">
        <span class="fit-chip">
          {{ isTerminalCase ? 's′ là trạng thái KẾT THÚC (terminal)' : 's′ CHƯA kết thúc' }}
        </span>
        <button class="fit-btn" @click="toggleTerminal">
          {{ isTerminalCase ? 'Đổi về chưa kết thúc' : 'Thử trường hợp s′ kết thúc' }}
        </button>
      </div>
    </div>

    <div class="qe-controls">
      <button
        class="fit-btn"
        :class="{ 'fit-btn-active': stage === 1 }"
        @click="stage = stage >= 1 ? 0 : 1"
      >
        1. Hiện Mục tiêu y
      </button>
      <button
        class="fit-btn"
        :class="{ 'fit-btn-primary': stage >= 2 }"
        @click="stage = 2"
      >
        2. Hiện Q mới
      </button>
      <button class="fit-btn" @click="stage = 0">Ẩn đáp án</button>
    </div>

    <div class="qe-answers">
      <div class="qe-slot" :class="{ 'qe-slot-on': stage >= 1 }">
        <div class="qe-slot-label">Bước 1 · Tính mục tiêu y</div>
        <div v-if="stage >= 1" class="qe-slot-math fit-num">
          <template v-if="!isTerminalCase">
            y = 4 + 0.9 × 6 = <strong style="color: #004B8D;">{{ result.target.toFixed(1) }}</strong>
          </template>
          <template v-else>
            y = r = <strong style="color: #004B8D;">{{ result.target.toFixed(1) }}</strong>
            <span class="qe-note">(Trạng thái kết thúc: bỏ phần tương lai!)</span>
          </template>
        </div>
        <div v-else class="qe-placeholder">Chờ lớp tính nhẩm 30 giây...</div>
      </div>

      <div class="qe-slot" :class="{ 'qe-slot-on': stage >= 2 }">
        <div class="qe-slot-label">Bước 2 · Cập nhật Q mới</div>
        <div v-if="stage >= 2" class="qe-slot-math fit-num">
          Q<sub>mới</sub> = 2 + 0.5 × ({{ result.target.toFixed(1) }} − 2) =
          <strong style="color: #004B8D;">{{ result.newQ.toFixed(1) }}</strong>
        </div>
        <div v-else class="qe-placeholder">Bấm “2. Hiện Q mới” để đối chiếu.</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.qe-wrap {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.qe-given {
  border-top: 1.5px solid var(--fit-ink);
  border-bottom: 1px solid var(--fit-rule);
  background: var(--fit-tint);
  padding: 16px 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qe-given-vals {
  display: flex;
  flex-wrap: wrap;
  gap: 32px;
  font-size: 29px;
}

.qe-mode-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.qe-controls {
  display: flex;
  gap: 12px;
}

.qe-answers {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 28px;
}

.qe-slot {
  min-height: 150px;
  padding: 18px 22px;
  border-top: 1.5px solid var(--fit-rule);
  border-bottom: 1px solid var(--fit-rule);
  background: #FFFFFF;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
}

.qe-slot-on {
  border-top: 2.5px solid var(--fit-blue);
  background: #FFFFFF;
}

.qe-slot-label {
  font-size: 21px;
  font-weight: 700;
  color: var(--fit-muted);
}

.qe-slot-math {
  font-size: 32px;
  font-weight: 500;
  color: var(--fit-ink);
}

.qe-note {
  display: block;
  font-size: 19px;
  color: var(--fit-muted);
  margin-top: 4px;
}

.qe-placeholder {
  font-size: 21px;
  color: var(--fit-subtle);
}
</style>
