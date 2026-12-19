<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import {
  APPROX_MAPS,
  DEFAULT_APPROX_WEIGHTS,
  evaluateApproxActions,
  manhattan,
  samePos,
  type Pos,
} from '../lib/approx-q';
import { type Action } from '../lib/rl-engine';
import { useSafeSlideLeave } from '../lib/slide-hook';

const mapIndex = ref(1); // Start on Unseen Map 2
const currentMap = computed(() => APPROX_MAPS[mapIndex.value]);

const agentPos = ref<Pos>({ ...currentMap.value.agentStart });
const foods = ref<Pos[]>(currentMap.value.foods.map((f) => ({ ...f })));
const w1 = ref<number>(DEFAULT_APPROX_WEIGHTS[1]);
const w2 = ref<number>(DEFAULT_APPROX_WEIGHTS[2]);
const hoveredAction = ref<Action | null>(null);
const statusText = ref<string>('Di chuột hoặc chọn hướng để xem tia đo khoảng cách tới Mồi & Ma.');
const autoRunning = ref(false);
let playTimer: ReturnType<typeof setInterval> | null = null;

function stopAuto() {
  if (playTimer) {
    clearInterval(playTimer);
    playTimer = null;
  }
  autoRunning.value = false;
}

onUnmounted(stopAuto);
useSafeSlideLeave(stopAuto);

const weights = computed<[number, number, number]>(() => [DEFAULT_APPROX_WEIGHTS[0], w1.value, w2.value]);

const evaluation = computed(() =>
  evaluateApproxActions(currentMap.value, agentPos.value, foods.value, weights.value)
);

// Inspect action for live measurement rays (defaults to bestAction)
const inspectedActionEval = computed(() => {
  const targetId = hoveredAction.value ?? evaluation.value.bestAction;
  return evaluation.value.actions.find((a) => a.action === targetId) ?? evaluation.value.actions[0];
});

// Ray endpoints from inspected candidate nextPos to closest food & ghost (cell size 60px + 4px gap = 64px, center +30)
const rayData = computed(() => {
  const from = inspectedActionEval.value.nextPos;
  const fx = from.c * 64 + 30;
  const fy = from.r * 64 + 30;

  let closestFood: Pos | null = null;
  let minFoodD = 99;
  for (const f of foods.value) {
    const d = manhattan(from, f);
    if (d < minFoodD) {
      minFoodD = d;
      closestFood = f;
    }
  }
  const ghost = currentMap.value.ghost;
  const ghostD = manhattan(from, ghost);

  return {
    fx,
    fy,
    foodLine: closestFood ? { x2: closestFood.c * 64 + 30, y2: closestFood.r * 64 + 30, d: minFoodD } : null,
    ghostLine: { x2: ghost.c * 64 + 30, y2: ghost.r * 64 + 30, d: ghostD },
  };
});

function loadMap(idx: number) {
  stopAuto();
  mapIndex.value = idx;
  hoveredAction.value = null;
  const m = APPROX_MAPS[idx];
  agentPos.value = { ...m.agentStart };
  foods.value = m.foods.map((f) => ({ ...f }));
  statusText.value = m.isDeadEndDemo
    ? 'Ngõ cụt: đi Lên và Xuống có độ dài tia tới Mồi & Ma bằng hệt nhau.'
    : `Đã mở ${m.label}: ${m.subtitle}`;
}

function resetMap() {
  loadMap(mapIndex.value);
}

function stepAgent() {
  if (samePos(agentPos.value, currentMap.value.ghost) || foods.value.length === 0) {
    stopAuto();
    return;
  }
  const bestId = evaluation.value.bestAction;
  const chosen = evaluation.value.actions.find((a) => a.action === bestId)!;
  agentPos.value = { ...chosen.nextPos };
  foods.value = foods.value.filter((f) => !samePos(f, agentPos.value));

  if (samePos(agentPos.value, currentMap.value.ghost)) {
    statusText.value = 'Đụng ma! Hãy kéo w₂ âm hơn để né ma.';
    stopAuto();
  } else if (foods.value.length === 0) {
    statusText.value = 'Đã ăn hết mồi an toàn nhờ dùng chung vector trọng số w!';
    stopAuto();
  } else {
    statusText.value = `Đi ${chosen.arrow} ${chosen.name} (Q = ${chosen.qValue.toFixed(2)})`;
  }
}

function toggleAuto() {
  if (autoRunning.value) {
    stopAuto();
    return;
  }
  if (foods.value.length === 0 || samePos(agentPos.value, currentMap.value.ghost)) {
    resetMap();
  }
  autoRunning.value = true;
  playTimer = setInterval(stepAgent, 420);
}

const mapTabs = [
  { idx: 0, label: 'Bản đồ 1 (Quen)' },
  { idx: 1, label: 'Bản đồ 2 (Mới)' },
  { idx: 3, label: 'Hạn chế: Ngõ cụt' },
];

function toggleGhostFear() {
  w2.value = Math.abs(w2.value) < 0.01 ? DEFAULT_APPROX_WEIGHTS[2] : 0;
  statusText.value =
    w2.value === 0
      ? 'Đã đặt w₂ = 0: Pacman không còn sợ ma.'
      : `Đã khôi phục w₂ = ${w2.value.toFixed(1)}: Pacman biết né ma.`;
}

function isWall(r: number, c: number): boolean {
  return currentMap.value.walls.some((w) => w.r === r && w.c === c);
}
function isFood(r: number, c: number): boolean {
  return foods.value.some((f) => f.r === r && f.c === c);
}
function isGhost(r: number, c: number): boolean {
  return currentMap.value.ghost.r === r && currentMap.value.ghost.c === c;
}
function isAgent(r: number, c: number): boolean {
  return agentPos.value.r === r && agentPos.value.c === c;
}
</script>

<template>
  <div class="ap-wrap" @click.stop @pointerdown.stop @keydown.stop>
    <div class="ap-top-tabs">
      <button
        v-for="tab in mapTabs"
        :key="tab.idx"
        class="fit-btn"
        :class="{ 'fit-btn-primary': mapIndex === tab.idx }"
        @click="loadMap(tab.idx)"
      >
        {{ tab.label }}
      </button>
    </div>

    <div class="ap-main">
      <!-- Left: Clean Pure-White 5x5 Mini-Pacman with Crisp Rays -->
      <div class="ap-left">
        <div class="ap-board-wrap">
          <div class="ap-grid" role="grid" aria-label="Bản đồ Mini Pacman 5x5">
            <template v-for="r in 5" :key="r">
              <div
                v-for="c in 5"
                :key="`${r}-${c}`"
                class="ap-cell"
                :class="{
                  'ap-wall': isWall(r - 1, c - 1),
                  'ap-ghost-cell': isGhost(r - 1, c - 1),
                  'ap-agent-cell': isAgent(r - 1, c - 1),
                  'ap-cand-cell': samePos(inspectedActionEval.nextPos, { r: r - 1, c: c - 1 }) && !isAgent(r - 1, c - 1),
                }"
              >
                <div v-if="isWall(r - 1, c - 1)" class="ap-wall-hatch"></div>

                <!-- SVG Pacman -->
                <svg v-else-if="isAgent(r - 1, c - 1)" viewBox="0 0 36 36" class="ap-char-svg">
                  <path d="M18,18 L32,10 A15,15 0 1,0 32,26 Z" fill="#D97706" stroke="#78350F" stroke-width="1.4" />
                  <circle cx="19" cy="10" r="2.2" fill="#18181B" />
                </svg>

                <!-- SVG Ghost -->
                <svg v-else-if="isGhost(r - 1, c - 1)" viewBox="0 0 36 36" class="ap-char-svg">
                  <path d="M6,30 L6,16 A12,12 0 0,1 30,16 L30,30 L25,26 L21,30 L18,26 L15,30 L11,26 Z" fill="#9E2A2B" />
                  <circle cx="14" cy="15" r="3" fill="#FFFFFF" />
                  <circle cx="22" cy="15" r="3" fill="#FFFFFF" />
                  <circle cx="14.5" cy="15.5" r="1.4" fill="#18181B" />
                  <circle cx="22.5" cy="15.5" r="1.4" fill="#18181B" />
                </svg>

                <!-- Food Pellet -->
                <svg v-else-if="isFood(r - 1, c - 1)" viewBox="0 0 36 36" class="ap-char-svg">
                  <circle cx="18" cy="18" r="6" fill="#004B8D" />
                </svg>
              </div>
            </template>
          </div>

          <!-- Dashed Distance Measurement Rays SVG -->
          <svg viewBox="0 0 316 316" class="ap-rays-svg">
            <line
              v-if="rayData.foodLine"
              :x1="rayData.fx"
              :y1="rayData.fy"
              :x2="rayData.foodLine.x2"
              :y2="rayData.foodLine.y2"
              stroke="#1E6B43"
              stroke-width="2.6"
              stroke-dasharray="5 4"
            />
            <line
              :x1="rayData.fx"
              :y1="rayData.fy"
              :x2="rayData.ghostLine.x2"
              :y2="rayData.ghostLine.y2"
              stroke="#9E2A2B"
              stroke-width="2.6"
              stroke-dasharray="5 4"
            />
            <circle :cx="rayData.fx" :cy="rayData.fy" r="4.5" fill="#004B8D" />
          </svg>
        </div>

        <div class="ap-play-btns">
          <button class="fit-btn fit-btn-primary fit-btn-lg" @click="toggleAuto">
            {{ autoRunning ? 'Dừng' : 'Tự đi' }}
          </button>
          <button class="fit-btn" @click="resetMap">Đặt lại</button>
        </div>
      </div>

      <!-- Right: Clean White Comparison + Sliders + Ray Inspection Table -->
      <div class="ap-right">
        <div class="ap-compare-bar">
          <div class="ap-cmp-col">
            <div class="ap-card-lbl">Bảng Q (Tabular)</div>
            <div class="ap-tabular-val" style="color: #52525B;">
              {{ mapIndex === 0 ? 'Đã gặp khi học' : '? (Chưa có trong bảng — bản đồ mới)' }}
            </div>
          </div>

          <div class="ap-cmp-col ap-cmp-right">
            <div class="ap-card-lbl" style="color: #004B8D;">Q Xấp Xỉ (Dùng chung w)</div>
            <div class="ap-tabular-val fit-num">
              w = (0.5, {{ w1.toFixed(1) }}, {{ w2.toFixed(1) }})
            </div>
          </div>
        </div>

        <div class="ap-sliders fit-num">
          <div class="ap-sl-item">
            <label for="ap-w1">w₁ (mồi): <strong>+{{ w1.toFixed(1) }}</strong></label>
            <input id="ap-w1" v-model.number="w1" type="range" min="0" max="8" step="0.5" @keydown.stop />
          </div>
          <div class="ap-sl-item">
            <label for="ap-w2">w₂ (ma): <strong>{{ w2.toFixed(1) }}</strong></label>
            <input id="ap-w2" v-model.number="w2" type="range" min="-8" max="0" step="0.5" @keydown.stop />
          </div>
          <button
            class="fit-btn ap-preset-btn"
            :class="{ 'fit-btn-active': w2 === 0 }"
            @click="toggleGhostFear"
          >
            {{ w2 === 0 ? 'Khôi phục w₂ = −5' : 'Thử w₂ = 0 (hết sợ ma)' }}
          </button>
        </div>

        <table class="fit-table ap-table">
          <thead>
            <tr>
              <th>Hướng thử (tia đo)</th>
              <th>f₁ (mồi)</th>
              <th>f₂ (ma)</th>
              <th>Q(s, a)</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="act in evaluation.actions"
              :key="act.action"
              :class="{
                'ap-best-row': act.action === evaluation.bestAction && !act.blocked,
                'ap-blocked-row': act.blocked,
              }"
              @mouseenter="hoveredAction = act.action"
              @mouseleave="hoveredAction = null"
              @click="hoveredAction = act.action"
            >
              <td>
                <strong>{{ act.arrow }} {{ act.name }}</strong>
                <span v-if="act.blocked" class="ap-blk-tag"> (tường)</span>
              </td>
              <td class="fit-num">{{ act.features[1].toFixed(2) }}</td>
              <td class="fit-num">{{ act.features[2].toFixed(2) }}</td>
              <td class="fit-num">
                <strong>{{ act.qValue.toFixed(2) }}</strong>
                <span v-if="act.action === evaluation.bestAction && !act.blocked" class="ap-pick">
                  ← Chọn
                </span>
              </td>
            </tr>
          </tbody>
        </table>

        <div class="ap-status">{{ statusText }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ap-wrap {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ap-top-tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.ap-top-tabs .fit-btn {
  font-size: 20px;
  min-height: 44px;
  padding: 8px 14px;
}

.ap-main {
  display: grid;
  grid-template-columns: 332px 1fr;
  gap: 28px;
  align-items: start;
}

.ap-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.ap-board-wrap {
  position: relative;
  width: 316px;
  height: 316px;
}

.ap-grid {
  display: grid;
  grid-template-columns: repeat(5, 60px);
  grid-template-rows: repeat(5, 60px);
  gap: 4px;
}

.ap-cell {
  border: 1.5px solid #A1A1AA;
  background: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.ap-wall {
  background: #3F3F46;
  border-color: #27272A;
}

.ap-wall-hatch {
  width: 100%;
  height: 100%;
  background: repeating-linear-gradient(
    -45deg,
    #3F3F46,
    #3F3F46 6px,
    #52525B 6px,
    #52525B 9px
  );
}

.ap-agent-cell {
  background: #FFFFFF;
  border-color: var(--fit-blue);
  border-width: 2px;
}

.ap-ghost-cell {
  background: #FFFFFF;
  border-color: var(--fit-neg);
  border-width: 2px;
}

.ap-cand-cell {
  outline: 2px dashed var(--fit-blue);
  outline-offset: -3px;
}

.ap-char-svg {
  width: 38px;
  height: 38px;
  display: block;
}

.ap-rays-svg {
  position: absolute;
  inset: 0;
  width: 316px;
  height: 316px;
  pointer-events: none;
  z-index: 3;
}

.ap-play-btns {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 10px;
  width: 316px;
}

.ap-play-btns .fit-btn {
  font-size: 20px;
  padding: 8px 10px;
}

.ap-right {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ap-compare-bar {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  border-top: 1.5px solid var(--fit-ink);
  border-bottom: 1px solid var(--fit-rule);
  padding: 10px 4px;
}

.ap-cmp-col {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ap-cmp-right {
  border-left: 1px solid var(--fit-rule-light);
  padding-left: 20px;
}

.ap-card-lbl {
  font-size: 17px;
  font-weight: 700;
  color: var(--fit-muted);
}

.ap-tabular-val {
  font-size: 20px;
  font-weight: 700;
  color: var(--fit-ink);
}

.ap-sliders {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 14px;
  align-items: center;
  padding: 8px 12px;
  background: var(--fit-tint);
  border-top: 1px solid var(--fit-rule-light);
  border-bottom: 1px solid var(--fit-rule-light);
}

.ap-sl-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
}

.ap-sl-item input {
  flex: 1;
  min-width: 72px;
  accent-color: var(--fit-blue);
  cursor: pointer;
}

.ap-preset-btn {
  font-size: 16px;
  min-height: 38px;
  padding: 6px 12px;
  white-space: nowrap;
}

.ap-table th {
  font-size: 19px;
  padding: 9px 10px;
}

.ap-table td {
  font-size: 20px;
  padding: 10px 10px;
  cursor: pointer;
}

.ap-best-row td {
  background: var(--fit-blue-soft) !important;
}

.ap-blocked-row {
  opacity: 0.42;
}

.ap-blk-tag {
  font-size: 16px;
  color: var(--fit-muted);
}

.ap-pick {
  font-size: 17px;
  font-weight: 700;
  color: var(--fit-blue);
  margin-left: 8px;
}

.ap-status {
  font-size: 20px;
  font-weight: 500;
  color: var(--fit-blue);
}
</style>
