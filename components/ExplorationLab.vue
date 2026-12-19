<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import {
  GOAL,
  SMALL,
  START,
  TRAP,
  WALLS,
  runExplorationBenchmark,
  type StrategyBenchmark,
} from '../lib/rl-engine';
import { useSafeSlideLeave } from '../lib/slide-hook';

const benchmarks = ref<StrategyBenchmark[]>(runExplorationBenchmark(500));
const selectedId = ref<string>('eps-0');
const rerunCount = ref(0);
const replayStep = ref(0);
const replaying = ref(false);
let replayTimer: ReturnType<typeof setInterval> | null = null;

function stopReplay() {
  if (replayTimer) {
    clearInterval(replayTimer);
    replayTimer = null;
  }
  replaying.value = false;
}

onUnmounted(stopReplay);
useSafeSlideLeave(stopReplay);

const selected = computed(
  () => benchmarks.value.find((b) => b.id === selectedId.value) ?? benchmarks.value[0]
);

const miniRobotPos = computed(() => {
  const path = selected.value.evalResult.path;
  return path[Math.min(replayStep.value, path.length - 1)] ?? START;
});

const miniRobotStyle = computed(() => {
  const r = Math.floor(miniRobotPos.value / 5);
  const c = miniRobotPos.value % 5;
  return { transform: `translate(${c * 38 + 7.5}px, ${r * 38 + 7.5}px)` };
});

function selectAndReplay(id: string) {
  stopReplay();
  selectedId.value = id;
  replayStep.value = 0;
  replaying.value = true;
  const pathLen = (benchmarks.value.find((b) => b.id === id)?.evalResult.path.length ?? 1) - 1;
  replayTimer = setInterval(() => {
    if (replayStep.value < pathLen) {
      replayStep.value++;
    } else {
      stopReplay();
    }
  }, 260);
}

function nextStrategy() {
  const idx = benchmarks.value.findIndex((b) => b.id === selectedId.value);
  const next = benchmarks.value[(idx + 1) % benchmarks.value.length];
  selectAndReplay(next.id);
}

const nextStrategyLabel = computed(() => {
  const idx = benchmarks.value.findIndex((b) => b.id === selectedId.value);
  const next = benchmarks.value[(idx + 1) % benchmarks.value.length];
  return SHORT_LABELS[next.id] ?? next.label;
});

const SHORT_LABELS: Record<string, string> = {
  'eps-0': 'ε = 0 (Chỉ khai thác)',
  'eps-0.2': 'ε = 0.2 (Cân bằng)',
  'eps-0.8': 'ε = 0.8 (Thử quá nhiều)',
  explore: 'f(u, n) = u + k/n',
};

const COLORS: Record<string, string> = {
  'eps-0': '#8C6D1F',
  'eps-0.2': '#004B8D',
  'eps-0.8': '#9E2A2B',
  'explore': '#1E6B43',
};

function toPolylinePoints(curve: Array<{ episode: number; meanReward: number }>): string {
  return curve
    .map((pt) => {
      const x = 44 + ((pt.episode - 1) / 499) * 395;
      const clamped = Math.max(-30, Math.min(20, pt.meanReward));
      const y = 14 + ((20 - clamped) / 50) * 145;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

function yCoord(val: number): number {
  return 14 + ((20 - val) / 50) * 145;
}
</script>

<template>
  <div class="lab-wrap" @click.stop @pointerdown.stop @keydown.stop>
    <!-- Left: Pure Academic Booktabs Table -->
    <div class="lab-left">
      <table class="fit-table lab-table">
        <thead>
          <tr>
            <th>Chiến lược</th>
            <th>Đánh giá</th>
            <th>TB 50 lượt cuối</th>
            <th>Regret</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in benchmarks"
            :key="row.id"
            class="lab-row"
            :class="{ 'lab-row-active': selectedId === row.id }"
            @click="selectAndReplay(row.id)"
          >
            <td>
              <span class="lab-swatch" :style="{ background: COLORS[row.id] }"></span>
              <strong>{{ SHORT_LABELS[row.id] ?? row.label }}</strong>
            </td>
            <td
              class="fit-num lab-eval-cell"
              :style="{ color: row.evalResult.goalReached ? '#1E6B43' : '#8C6D1F', fontWeight: 700 }"
            >
              +{{ row.evalResult.total }}
              <span class="lab-eval-tag">({{ row.evalResult.goalReached ? 'Đích +20' : 'Kẹt +6' }})</span>
            </td>
            <td
              class="fit-num"
              :style="{ color: row.meanLast50 < 0 ? '#9E2A2B' : '#18181B', fontWeight: 700 }"
            >
              {{ row.meanLast50.toFixed(2) }}
            </td>
            <td class="fit-num">{{ row.totalRegret.toLocaleString('en-US') }}</td>
          </tr>
        </tbody>
      </table>

      <div class="lab-bottom-bar">
        <button class="fit-btn fit-btn-primary fit-btn-lg" @click="nextStrategy">
          Xem chiến lược tiếp → {{ nextStrategyLabel }}
        </button>
        <span class="lab-hint">
          Hoặc bấm trực tiếp từng dòng trong bảng để xem Robot chạy thử.
        </span>
      </div>
    </div>

    <!-- Right: Learning Curve + Pure White Mini-Grid -->
    <div class="lab-right">
      <div class="lab-chart-box">
        <div class="lab-subhead">Đường cong học (Trung bình trượt 25 lượt)</div>
        <svg viewBox="0 0 455 186" class="lab-svg">
          <g v-for="tick in [15, 0, -15]" :key="tick">
            <line
              x1="44"
              :y1="yCoord(tick)"
              x2="439"
              :y2="yCoord(tick)"
              stroke="#E4E4E7"
              stroke-dasharray="4 4"
            />
            <text x="36" :y="yCoord(tick) + 5" text-anchor="end" fill="#52525B" style="font-size: 14px;">
              {{ tick > 0 ? '+' + tick : tick }}
            </text>
          </g>
          <text x="44" y="178" fill="#52525B" style="font-size: 14px;">Lượt 1</text>
          <text x="439" y="178" text-anchor="end" fill="#52525B" style="font-size: 14px;">Lượt 500</text>

          <polyline
            v-for="b in benchmarks"
            :key="b.id"
            fill="none"
            :stroke="COLORS[b.id]"
            :stroke-width="selectedId === b.id ? 3.8 : 1.8"
            :stroke-dasharray="b.id === 'eps-0.8' ? '6 3' : undefined"
            :opacity="selectedId === b.id ? 1 : 0.45"
            :points="toPolylinePoints(b.rollingCurve)"
          />
        </svg>
      </div>

      <div class="lab-mini-box">
        <div class="lab-mini-head">
          <span><strong>{{ selected.label }}</strong></span>
          <button class="fit-btn lab-play-btn" @click="selectAndReplay(selectedId)">
            {{ replaying ? 'Đang chạy...' : 'Chạy thử đường đi' }}
          </button>
        </div>

        <div class="lab-minigrid-wrap">
          <div class="lab-minigrid">
            <div
              v-for="(sym, idx) in selected.policyArrows"
              :key="idx"
              class="lab-mcell"
              :class="{
                'm-wall': WALLS.includes(idx),
                'm-goal': idx === GOAL,
                'm-small': idx === SMALL,
                'm-trap': idx === TRAP,
                'm-start': idx === START,
              }"
            >
              {{ sym }}
            </div>
          </div>

          <div class="lab-mini-robot" :style="miniRobotStyle"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.lab-wrap {
  display: grid;
  grid-template-columns: 650px 1fr;
  gap: 24px;
  align-items: start;
}

.lab-left {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.lab-table th {
  font-size: 19px;
  padding: 11px 10px;
}

.lab-table td {
  font-size: 19px;
  padding: 12px 10px;
  white-space: nowrap;
}

.lab-eval-tag {
  font-size: 17px;
  font-weight: 600;
}

.lab-row {
  cursor: pointer;
}

.lab-row:hover td {
  background: var(--fit-tint);
}

.lab-row-active td {
  background: var(--fit-blue-soft) !important;
}

.lab-swatch {
  display: inline-block;
  width: 11px;
  height: 11px;
  margin-right: 8px;
  vertical-align: middle;
}

.lab-bottom-bar {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.lab-hint {
  font-size: 19px;
  color: var(--fit-muted);
}

.lab-right {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.lab-chart-box {
  border-top: 1.5px solid var(--fit-ink);
  border-bottom: 1px solid var(--fit-rule);
  padding: 10px 6px;
}

.lab-subhead {
  font-size: 19px;
  font-weight: 700;
  color: var(--fit-blue);
  margin-bottom: 4px;
}

.lab-svg {
  width: 100%;
  height: 152px;
  display: block;
}

.lab-mini-box {
  border-bottom: 1px solid var(--fit-rule);
  padding: 6px 6px 10px 6px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.lab-mini-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 19px;
}

.lab-play-btn {
  font-size: 17px;
  min-height: 40px;
  padding: 5px 14px;
}

.lab-minigrid-wrap {
  position: relative;
  width: 187px;
  height: 187px;
  margin: 0 auto;
}

.lab-minigrid {
  display: grid;
  grid-template-columns: repeat(5, 35px);
  grid-template-rows: repeat(5, 35px);
  gap: 3px;
}

.lab-mcell {
  border: 1px solid #A1A1AA;
  background: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 17px;
  font-weight: 800;
}

.m-wall { background: #3F3F46; color: #D4D4D8; font-size: 14px; }
.m-goal { background: #FFFFFF; color: var(--fit-pos); border-color: var(--fit-pos); border-width: 1.5px; font-size: 12px; }
.m-small { background: #FFFFFF; color: var(--fit-warn); border-color: var(--fit-warn); border-width: 1.5px; font-size: 13px; }
.m-trap { background: #FFFFFF; color: var(--fit-neg); border-color: var(--fit-neg); border-width: 1.5px; font-size: 12px; }
.m-start { outline: 2px solid var(--fit-blue); }

.lab-mini-robot {
  position: absolute;
  top: 0;
  left: 0;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--fit-blue);
  border: 2px solid #FFFFFF;
  box-shadow: 0 0 0 1.5px #18181B;
  transition: transform 220ms ease;
  pointer-events: none;
}
</style>
