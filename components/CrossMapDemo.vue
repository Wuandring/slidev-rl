<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import {
  CROSS_EPISODES,
  DIRECT_EVALUATION_VALUES,
  type CrossStateId,
} from '../lib/cross-map';
import { useSafeSlideLeave } from '../lib/slide-hook';

const props = defineProps<{
  mode: 'model-based' | 'direct';
}>();

const selectedId = ref<number>(1);
const showAggregate = ref<boolean>(true);
const animStep = ref<number>(0); // 0..3 inside the selected episode
const isSlip = ref<boolean>(false);

let animTimer: ReturnType<typeof setInterval> | null = null;

function stopAnim() {
  if (animTimer) {
    clearInterval(animTimer);
    animTimer = null;
  }
}

onUnmounted(stopAnim);
useSafeSlideLeave(stopAnim);

const activeEpisode = computed(
  () => CROSS_EPISODES.find((e) => e.id === selectedId.value) ?? CROSS_EPISODES[0]
);

// Position mapping on 3x3 cross grid: [row, col]
const POS_MAP: Record<CrossStateId, [number, number]> = {
  A: [0, 1],
  B: [1, 0],
  C: [1, 1],
  D: [1, 2],
  E: [2, 1],
};

const robotCell = computed<CrossStateId>(() => {
  const ep = activeEpisode.value;
  if (animStep.value === 0) return ep.steps[0].from;
  const idx = Math.min(animStep.value - 1, ep.steps.length - 1);
  const st = ep.steps[idx];
  return st.to === 'X' ? st.from : st.to;
});

const robotCoords = computed(() => {
  const [r, c] = POS_MAP[robotCell.value];
  return { x: c * 102 + 62, y: r * 102 + 6 };
});

function selectEpisode(id: number) {
  stopAnim();
  selectedId.value = id;
  animStep.value = 0;
  isSlip.value = false;
  const ep = CROSS_EPISODES.find((e) => e.id === id)!;
  animTimer = setInterval(() => {
    if (animStep.value < ep.steps.length) {
      animStep.value++;
      if (id === 4 && animStep.value === 2) {
        isSlip.value = true;
      }
    } else {
      stopAnim();
    }
  }, 550);
}

function nextEpisode() {
  const nextId = selectedId.value >= CROSS_EPISODES.length ? 1 : selectedId.value + 1;
  selectEpisode(nextId);
}

const highlightedStates = computed<Set<CrossStateId>>(() => {
  const s = new Set<CrossStateId>();
  for (const st of activeEpisode.value.steps) {
    s.add(st.from);
    if (st.to !== 'X') s.add(st.to);
  }
  return s;
});

function cellSubtext(id: CrossStateId): string {
  if (props.mode === 'model-based') {
    if (id === 'A') return 'Thoát: −10';
    if (id === 'D') return 'Thoát: +10';
    if (id === 'C') return '→ Đông';
    if (id === 'B') return '→ Đông';
    return '↑ Bắc';
  }
  if (!showAggregate.value) {
    const r = activeEpisode.value.returnsFrom[id];
    return r !== undefined ? `G = ${r > 0 ? '+' + r : r < 0 ? '−' + Math.abs(r) : r}` : '—';
  }
  const v = DIRECT_EVALUATION_VALUES[id];
  return `V = ${v > 0 ? '+' + v : '−' + Math.abs(v)}`;
}
</script>

<template>
  <div class="cm-wrap" @click.stop @pointerdown.stop @keydown.stop>
    <!-- Left: Pure White 3x3 Cross Map + Monochrome Robot -->
    <div class="cm-left">
      <div class="cm-map-title">Bản đồ Chữ thập (γ = 1)</div>

      <div class="cm-grid-box cm-clickable" title="Bấm để chạy lượt kế tiếp" @click="nextEpisode">
        <div class="cm-grid" role="grid" aria-label="Bản đồ 5 trạng thái A B C D E">
          <div class="cm-cell cm-wall"></div>
          <div class="cm-cell cm-bad" :class="{ 'cm-active': highlightedStates.has('A') }">
            <span class="cm-id">A</span>
            <span class="cm-sub fit-num">{{ cellSubtext('A') }}</span>
          </div>
          <div class="cm-cell cm-wall"></div>

          <div class="cm-cell" :class="{ 'cm-active': highlightedStates.has('B') }">
            <span class="cm-id">B</span>
            <span class="cm-sub fit-num">{{ cellSubtext('B') }}</span>
          </div>
          <div class="cm-cell" :class="{ 'cm-active': highlightedStates.has('C') }">
            <span class="cm-id">C</span>
            <span class="cm-sub fit-num">{{ cellSubtext('C') }}</span>
          </div>
          <div class="cm-cell cm-good" :class="{ 'cm-active': highlightedStates.has('D') }">
            <span class="cm-id">D</span>
            <span class="cm-sub fit-num">{{ cellSubtext('D') }}</span>
          </div>

          <div class="cm-cell cm-wall"></div>
          <div class="cm-cell" :class="{ 'cm-active': highlightedStates.has('E') }">
            <span class="cm-id">E</span>
            <span class="cm-sub fit-num">{{ cellSubtext('E') }}</span>
          </div>
          <div class="cm-cell cm-wall"></div>
        </div>

        <!-- Gliding Robot Overlay -->
        <div
          class="cm-robot"
          :style="{ transform: `translate(${robotCoords.x}px, ${robotCoords.y}px)` }"
        >
          <svg viewBox="0 0 48 48" class="cm-robot-svg">
            <rect x="10" y="14" width="28" height="22" rx="5" fill="#004B8D" />
            <line x1="24" y1="6" x2="24" y2="14" stroke="#004B8D" stroke-width="3" />
            <circle cx="24" cy="5" r="3.5" fill="#004B8D" />
            <circle cx="18" cy="24" r="3.5" fill="#FFFFFF" />
            <circle cx="30" cy="24" r="3.5" fill="#FFFFFF" />
          </svg>
          <span v-if="isSlip" class="cm-slip-badge">Trượt!</span>
        </div>
      </div>

      <div class="cm-map-note">
        Mỗi bước: <strong>−1</strong> · Bấm vào bản đồ để chạy lượt tiếp
      </div>
    </div>

    <!-- Right: Episodes & Clean Academic Calculation -->
    <div class="cm-right">
      <div class="cm-ep-tabs">
        <button class="fit-btn fit-btn-primary fit-btn-lg cm-next-btn" @click="nextEpisode">
          Lượt tiếp → ({{ selectedId }}/4)
        </button>
        <div class="cm-ep-pills">
          <button
            v-for="ep in CROSS_EPISODES"
            :key="ep.id"
            class="fit-step-pill cm-ep-pill"
            :class="{ 'fit-step-pill-on': selectedId === ep.id }"
            @click="selectEpisode(ep.id)"
          >
            L{{ ep.id }}
          </button>
        </div>
      </div>

      <div class="cm-trace">
        <div class="cm-trace-head">
          <span>{{ activeEpisode.title }} đã quan sát:</span>
          <span v-if="mode === 'direct'" class="fit-chip">
            Từ C: {{ activeEpisode.returnsFrom.C! > 0 ? '+' : '' }}{{ activeEpisode.returnsFrom.C }}
          </span>
        </div>
        <div class="cm-steps">
          <div
            v-for="(st, idx) in activeEpisode.steps"
            :key="idx"
            class="cm-step-line fit-num"
            :class="{ 'cm-step-now': animStep === idx + 1 }"
          >
            {{ st.from }} <span style="color: #004B8D;">({{ st.action }})</span> → {{ st.to }} :
            <strong :style="{ color: st.reward > 0 ? '#1E6B43' : '#9E2A2B' }">
              {{ st.reward > 0 ? '+' + st.reward : '−' + Math.abs(st.reward) }}
            </strong>
          </div>
        </div>
      </div>

      <div v-if="mode === 'model-based'" class="cm-summary">
        <div class="cm-sum-title">Đếm mẫu tại (C, Đông) để ước lượng xác suất T:</div>
        <div class="cm-prob-row fit-num">
          <span>T(C, Đông, D) = <strong>3 / 4 = 0.75</strong></span>
          <span>T(C, Đông, A) = <strong>1 / 4 = 0.25</strong></span>
        </div>
        <div class="cm-sum-sub">
          Sau khi ước lượng được T và R, tác tử giải MDP như bài trước.
        </div>
      </div>

      <div v-else class="cm-summary">
        <div class="cm-trace-head">
          <span class="cm-sum-title">Trung bình tổng thưởng thực nhận từ C:</span>
          <button class="fit-btn cm-mini-btn" @click="showAggregate = !showAggregate">
            {{ showAggregate ? 'Xem từng lượt' : 'Xem TB 4 lượt' }}
          </button>
        </div>
        <div class="cm-math-big fit-num">
          V(C) ≈ (9 + 9 + 9 − 11) / 4 = <strong>4</strong>
        </div>
        <div class="cm-sum-sub fit-num">
          Tương tự: V(B) = <strong>+8</strong> · V(E) = <strong>−2</strong> (không cần biết T, R).
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cm-wrap {
  display: grid;
  grid-template-columns: 330px 1fr;
  gap: 36px;
  align-items: start;
}

.cm-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.cm-map-title {
  font-size: 22px;
  font-weight: 700;
  color: var(--fit-blue);
}

.cm-grid-box {
  position: relative;
  width: 300px;
  height: 300px;
}

.cm-grid {
  display: grid;
  grid-template-columns: repeat(3, 94px);
  grid-template-rows: repeat(3, 94px);
  gap: 8px;
}

.cm-cell {
  border: 1.5px solid #A1A1AA;
  background: #FFFFFF;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
}

.cm-wall {
  background: #3F3F46;
  border-color: #27272A;
}

.cm-good {
  background: #FFFFFF;
  border: 1.5px solid var(--fit-pos);
}

.cm-bad {
  background: #FFFFFF;
  border: 1.5px solid var(--fit-neg);
}

.cm-active {
  outline: 3px solid var(--fit-blue);
  outline-offset: 1px;
}

.cm-id {
  font-size: 26px;
  font-weight: 900;
  color: var(--fit-ink);
  line-height: 1;
}

.cm-sub {
  font-size: 18px;
  font-weight: 700;
  color: var(--fit-muted);
}

.cm-good .cm-sub { color: var(--fit-pos); }
.cm-bad .cm-sub { color: var(--fit-neg); }

.cm-robot {
  position: absolute;
  top: 0;
  left: 0;
  width: 26px;
  height: 26px;
  transition: transform 320ms ease;
  pointer-events: none;
  z-index: 4;
}

.cm-robot-svg {
  width: 26px;
  height: 26px;
  display: block;
}

.cm-slip-badge {
  position: absolute;
  top: -16px;
  right: -28px;
  background: var(--fit-neg);
  color: #FFFFFF;
  font-size: 15px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 2px;
}

.cm-map-note {
  font-size: 20px;
  color: var(--fit-muted);
  text-align: center;
}

.cm-right {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.cm-clickable {
  cursor: pointer;
}

.cm-ep-tabs {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.cm-next-btn {
  min-width: 240px;
}

.cm-ep-pills {
  display: flex;
  gap: 8px;
}

.cm-ep-pill {
  min-width: 52px;
  font-size: 18px;
  padding: 8px 12px;
  text-align: center;
}

.cm-trace {
  border-top: 1.5px solid var(--fit-ink);
  border-bottom: 1px solid var(--fit-rule);
  padding: 12px 4px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cm-trace-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 22px;
  font-weight: 700;
  gap: 10px;
}

.cm-steps {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.cm-step-line {
  padding: 7px 14px;
  background: #FFFFFF;
  border-left: 3px solid transparent;
  font-size: 22px;
  font-weight: 500;
}

.cm-step-now {
  background: var(--fit-blue-soft);
  border-left-color: var(--fit-blue);
  font-weight: 700;
}

.cm-summary {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 18px;
  background: var(--fit-tint);
  border-left: 3px solid var(--fit-blue);
}

.cm-sum-title {
  font-size: 21px;
  font-weight: 700;
  color: var(--fit-blue);
}

.cm-prob-row {
  display: flex;
  gap: 32px;
  font-size: 24px;
}

.cm-math-big {
  font-size: 28px;
  font-weight: 500;
}

.cm-sum-sub {
  font-size: 20px;
  color: var(--fit-muted);
}

.cm-mini-btn {
  font-size: 18px;
  min-height: 40px;
  padding: 6px 14px;
}
</style>
