<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import {
  ACTION_META,
  DEFAULT_SEED,
  EVAL_SEED,
  GOAL,
  GridLearner,
  SMALL,
  START,
  TRAP,
  WALLS,
  createNearGoalCheckpoint,
  stateLabel,
  type Action,
  type EvaluationResult,
  type LearnMode,
  type StepRecord,
} from '../lib/rl-engine';
import { useSafeSlideLeave } from '../lib/slide-hook';

const props = defineProps<{
  mode: 'rules' | 'stepper' | 'trainer';
}>();

const learner = ref(new GridLearner({ mode: 'eps', epsilon: 0.2, seed: DEFAULT_SEED }));
const viewMode = ref<'policy' | 'q-triangles'>('policy');
const selectedCell = ref<number>(START);
const highlightGroup = ref<'all' | 'start' | 'small' | 'goal' | 'trap' | 'wall' | 'step'>('all');

// Stepper mode (0=idle, 1=choose, 2=move+r, 3=target, 4=update)
const stepperPhase = ref<0 | 1 | 2 | 3 | 4>(0);
const activeRecord = ref<StepRecord | null>(null);
const preStepQ = ref<number[][] | null>(null);

// Trainer & evaluation state
const strategyId = ref<'eps-0' | 'eps-0.2' | 'eps-0.8' | 'explore'>('eps-0.2');
const isTraining = ref(false);
const isEvaluating = ref(false);
const evalResult = ref<EvaluationResult | null>(null);
const evalStepIdx = ref(0);
const statusNotice = ref('');

let chunkTimer: ReturnType<typeof setTimeout> | null = null;
let evalTimer: ReturnType<typeof setInterval> | null = null;

function stopAllTimers() {
  if (chunkTimer) {
    clearTimeout(chunkTimer);
    chunkTimer = null;
  }
  if (evalTimer) {
    clearInterval(evalTimer);
    evalTimer = null;
  }
  isTraining.value = false;
  isEvaluating.value = false;
}

onUnmounted(stopAllTimers);
useSafeSlideLeave(stopAllTimers);

const displayedQ = computed(() => {
  if (props.mode === 'stepper' && stepperPhase.value > 0 && stepperPhase.value < 4 && preStepQ.value) {
    return preStepQ.value;
  }
  return learner.value.q;
});

const agentPos = computed(() => {
  if (isEvaluating.value && evalResult.value) {
    return evalResult.value.path[evalStepIdx.value] ?? START;
  }
  if (evalResult.value && !isTraining.value && props.mode !== 'stepper') {
    return evalResult.value.endState;
  }
  if (props.mode === 'stepper' && activeRecord.value) {
    return stepperPhase.value >= 2 ? activeRecord.value.next : activeRecord.value.s;
  }
  return learner.value.state;
});

// Cell step size = 80px cell + 5px gap = 85px
const robotStyle = computed(() => {
  const r = Math.floor(agentPos.value / 5);
  const c = agentPos.value % 5;
  return {
    transform: `translate(${c * 85 + 49}px, ${r * 85 + 4}px)`,
  };
});

// Floating reward chip on stepper phase 2-4 or eval
const floatingReward = computed<{ text: string; good: boolean } | null>(() => {
  if (props.mode === 'stepper' && activeRecord.value && stepperPhase.value >= 2) {
    const rw = activeRecord.value.reward;
    return { text: rw > 0 ? `+${rw}` : `${rw}`, good: rw > 0 };
  }
  if ((isEvaluating.value || evalResult.value) && evalResult.value && evalStepIdx.value > 0) {
    const rw = evalResult.value.rewards[evalStepIdx.value - 1];
    if (rw !== undefined) {
      return { text: rw > 0 ? `+${rw}` : `${rw}`, good: rw > 0 };
    }
  }
  return null;
});

// Trail SVG points for evaluation path
const trailPoints = computed(() => {
  if (!evalResult.value) return '';
  const slice = evalResult.value.path.slice(0, evalStepIdx.value + 1);
  if (slice.length < 2) return '';
  return slice
    .map((s) => {
      const r = Math.floor(s / 5);
      const c = s % 5;
      return `${c * 85 + 40},${r * 85 + 40}`;
    })
    .join(' ');
});

// Training sparkline (last 60 episodes in trainer mode)
const sparklinePoints = computed(() => {
  const hist = learner.value.history.slice(-60);
  if (hist.length < 2) return '';
  return hist
    .map((h, i) => {
      const x = 6 + (i / (hist.length - 1)) * 276;
      const clamped = Math.max(-25, Math.min(20, h.total));
      const y = 6 + ((20 - clamped) / 45) * 44;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
});

const episodeCount = computed(() => learner.value.history.length);

function fmtQ(v: number): string {
  const r = Math.round(v * 10) / 10;
  return r === 0 ? '0' : r.toFixed(1);
}

function fmtExact(v: number): string {
  const r = Math.round(v * 100) / 100;
  return Number.isInteger(r) ? String(r) : r.toFixed(2);
}

// Low-saturation academic heatmap tints
function triangleFill(val: number): string {
  if (Math.abs(val) < 0.05) return '#FFFFFF';
  if (val > 0) return val > 11 ? '#D2E9DB' : '#E9F4ED';
  return Math.abs(val) > 9 ? '#F1D6D6' : '#F9ECEC';
}

function triangleTextFill(val: number): string {
  if (Math.abs(val) < 0.05) return '#71717A';
  return val > 0 ? '#1E6B43' : '#9E2A2B';
}

function cellArrow(s: number): string {
  if (WALLS.includes(s)) return '';
  if (s === GOAL || s === SMALL || s === TRAP) return '';
  const scores = displayedQ.value[s];
  const maxV = Math.max(...scores);
  const minV = Math.min(...scores);
  if (Math.abs(maxV - minV) < 1e-6) return '?';
  const best = ([0, 1, 2, 3] as Action[]).filter((a) => Math.abs(scores[a] - maxV) < 1e-6);
  if (best.length > 1) return '?';
  return ACTION_META[best[0]].arrow;
}

function isCellHighlightedByRules(s: number): boolean {
  if (props.mode !== 'rules' || highlightGroup.value === 'all') return false;
  switch (highlightGroup.value) {
    case 'start': return s === START;
    case 'small': return s === SMALL;
    case 'goal': return s === GOAL;
    case 'trap': return s === TRAP;
    case 'wall': return WALLS.includes(s);
    case 'step': return !WALLS.includes(s) && s !== GOAL && s !== SMALL && s !== TRAP;
    default: return false;
  }
}

function selectStrategy(id: 'eps-0' | 'eps-0.2' | 'eps-0.8' | 'explore') {
  stopAllTimers();
  strategyId.value = id;
  let mode: LearnMode = 'eps';
  let epsilon = 0.2;
  if (id === 'eps-0') epsilon = 0;
  else if (id === 'eps-0.2') epsilon = 0.2;
  else if (id === 'eps-0.8') epsilon = 0.8;
  else {
    mode = 'explore';
    epsilon = 0;
  }
  learner.value = new GridLearner({ mode, epsilon, seed: DEFAULT_SEED });
  evalResult.value = null;
  evalStepIdx.value = 0;
  statusNotice.value = 'Đã đặt lại về 0 lượt với cấu hình mới.';
}

function resetAll() {
  stopAllTimers();
  learner.value.reset(DEFAULT_SEED);
  stepperPhase.value = 0;
  activeRecord.value = null;
  preStepQ.value = null;
  evalResult.value = null;
  evalStepIdx.value = 0;
  selectedCell.value = START;
  statusNotice.value = 'Đã đặt lại Q = 0 và hạt giống seed = 42.';
}

function advancePhase() {
  stopAllTimers();
  evalResult.value = null;
  evalStepIdx.value = 0;
  if (stepperPhase.value === 0 || stepperPhase.value === 4) {
    preStepQ.value = learner.value.q.map((r) => [...r]);
    activeRecord.value = learner.value.step();
    selectedCell.value = activeRecord.value.s;
    stepperPhase.value = 1;
    return;
  }
  stepperPhase.value = (stepperPhase.value + 1) as 1 | 2 | 3 | 4;
}

function runOneFullStep() {
  stopAllTimers();
  evalResult.value = null;
  evalStepIdx.value = 0;
  preStepQ.value = learner.value.q.map((r) => [...r]);
  activeRecord.value = learner.value.step();
  selectedCell.value = activeRecord.value.s;
  stepperPhase.value = 4;
}

function jumpNearGoal() {
  stopAllTimers();
  evalResult.value = null;
  evalStepIdx.value = 0;
  learner.value = createNearGoalCheckpoint();
  selectedCell.value = 3;
  activeRecord.value = null;
  preStepQ.value = null;
  stepperPhase.value = 0;
  statusNotice.value = 'Đã đặt Robot tại (1,4) sát Kho báu +20. Hãy bấm “Bước pha tiếp”!';
}

function runUntrainedPreview() {
  stopAllTimers();
  learner.value.reset(DEFAULT_SEED);
  stepperPhase.value = 0;
  activeRecord.value = null;
  preStepQ.value = null;
  runFrozenEval(10);
}

function trainBatch(totalEpisodes: number) {
  if (isTraining.value) return;
  stopAllTimers();
  evalResult.value = null;
  evalStepIdx.value = 0;
  isTraining.value = true;
  statusNotice.value = `Đang huấn luyện ${totalEpisodes} lượt...`;

  let remaining = totalEpisodes;
  const chunkSize = totalEpisodes <= 20 ? totalEpisodes : 25;

  function tick() {
    if (!isTraining.value) return;
    const count = Math.min(chunkSize, remaining);
    learner.value.trainEpisodes(count);
    remaining -= count;
    if (remaining > 0) {
      chunkTimer = setTimeout(tick, 16);
    } else {
      isTraining.value = false;
      chunkTimer = null;
      statusNotice.value = `Hoàn tất ${learner.value.history.length} lượt huấn luyện.`;
    }
  }
  tick();
}

function runFrozenEval(maxPreviewSteps?: number) {
  stopAllTimers();
  const res = learner.value.evaluate(EVAL_SEED);
  const limit = maxPreviewSteps ? Math.min(maxPreviewSteps, res.path.length - 1) : res.path.length - 1;
  evalResult.value = res;
  evalStepIdx.value = 0;
  isEvaluating.value = true;
  statusNotice.value = maxPreviewSteps
    ? `Đang xem ${limit} bước đầu (Q = 0, đi ngẫu nhiên)...`
    : 'Đang chạy thử chính sách đã học (ε = 0, Q đóng băng)...';

  evalTimer = setInterval(() => {
    if (evalStepIdx.value < limit) {
      evalStepIdx.value++;
    } else {
      if (evalTimer) {
        clearInterval(evalTimer);
        evalTimer = null;
      }
      isEvaluating.value = false;
      if (maxPreviewSteps && limit < res.steps) {
        statusNotice.value = `Dừng xem sau ${limit} bước đầu (hòa Q = 0 nên chọn ngẫu nhiên).`;
      } else {
        const dest = res.goalReached
          ? 'Kho báu +20'
          : res.smallReached
            ? 'Thưởng gần +6'
            : res.trapHit
              ? 'Bẫy −20'
              : 'Hết 100 bước';
        statusNotice.value = `Tới ${dest}: ${res.steps} bước · Tổng thưởng ${res.total > 0 ? '+' + res.total : res.total}.`;
      }
    }
  }, 260);
}

function onCellClick(s: number) {
  if (props.mode === 'rules') {
    if (s === START) highlightGroup.value = 'start';
    else if (s === GOAL) highlightGroup.value = 'goal';
    else if (s === SMALL) highlightGroup.value = 'small';
    else if (s === TRAP) highlightGroup.value = 'trap';
    else if (WALLS.includes(s)) highlightGroup.value = 'wall';
    else highlightGroup.value = 'step';
    return;
  }
  selectedCell.value = s;
}

const trainerActionLabel = computed(() => {
  if (isTraining.value || isEvaluating.value) return 'Dừng';
  if (episodeCount.value === 0) return 'Huấn luyện 500 lượt';
  return 'Chạy thử chính sách (ε = 0, Q đóng băng)';
});

function onTrainerMainAction() {
  if (isTraining.value || isEvaluating.value) {
    stopAllTimers();
    return;
  }
  if (episodeCount.value === 0) {
    trainBatch(500);
    return;
  }
  runFrozenEval();
}

const evalSummaryMath = computed(() => {
  if (!evalResult.value || isEvaluating.value) return '';
  const r = evalResult.value;
  if (r.goalReached) return `${r.steps - 1}×(−1) + 20 = +${r.total}`;
  if (r.smallReached) return `${r.steps - 1}×(−1) + 6 = +${r.total}`;
  return `Tổng thưởng: ${r.total}`;
});
</script>

<template>
  <div class="gw-wrap" @click.stop @pointerdown.stop @keydown.stop>
    <!-- Left: Clean Pure-White 5x5 Visual Gridworld -->
    <div class="gw-left">
      <div class="gw-grid-header">
        <span class="gw-grid-title">Gridworld 5×5</span>
        <div v-if="mode !== 'rules'" class="gw-view-toggle">
          <button
            class="fit-btn gw-mini-btn"
            :class="{ 'fit-btn-primary': viewMode === 'policy' }"
            @click="viewMode = 'policy'"
          >
            Chính sách
          </button>
          <button
            class="fit-btn gw-mini-btn"
            :class="{ 'fit-btn-primary': viewMode === 'q-triangles' }"
            @click="viewMode = 'q-triangles'"
          >
            Bảng Q 4 hướng
          </button>
        </div>
      </div>

      <div class="gw-board-wrap">
        <div class="gw-grid" role="grid" aria-label="Bản đồ Gridworld 5 nhân 5">
          <div
            v-for="s in 25"
            :key="s - 1"
            class="gw-cell"
            :class="{
              'gw-wall': WALLS.includes(s - 1),
              'gw-goal': s - 1 === GOAL,
              'gw-small': s - 1 === SMALL,
              'gw-trap': s - 1 === TRAP,
              'gw-start': s - 1 === START,
              'gw-selected': mode !== 'rules' && selectedCell === s - 1,
              'gw-rule-hl': isCellHighlightedByRules(s - 1),
              'gw-step-from': mode === 'stepper' && stepperPhase >= 1 && activeRecord?.s === s - 1,
            }"
            @click="onCellClick(s - 1)"
          >
            <!-- Wall -->
            <template v-if="WALLS.includes(s - 1)">
              <div class="gw-wall-hatch"></div>
            </template>

            <!-- Goal (+20) -->
            <template v-else-if="s - 1 === GOAL">
              <svg viewBox="0 0 28 28" class="gw-cell-icon">
                <polygon points="14,2 17.5,10 26,10.8 19.5,16.5 21.5,25 14,20.5 6.5,25 8.5,16.5 2,10.8 10.5,10" fill="#1E6B43" />
              </svg>
              <span class="gw-term-val fit-num" style="color: #1E6B43;">+20</span>
            </template>

            <!-- Small Goal (+6) -->
            <template v-else-if="s - 1 === SMALL">
              <svg viewBox="0 0 28 28" class="gw-cell-icon">
                <circle cx="14" cy="14" r="10.5" fill="none" stroke="#8C6D1F" stroke-width="2.2" />
                <text x="14" y="18.5" text-anchor="middle" fill="#8C6D1F" style="font-size: 13px; font-weight: 900;">$</text>
              </svg>
              <span class="gw-term-val fit-num" style="color: #8C6D1F;">+6</span>
            </template>

            <!-- Trap (-20) -->
            <template v-else-if="s - 1 === TRAP">
              <svg viewBox="0 0 28 28" class="gw-cell-icon">
                <polygon points="14,3 26,24 2,24" fill="none" stroke="#9E2A2B" stroke-width="2.2" />
                <line x1="14" y1="10" x2="14" y2="17" stroke="#9E2A2B" stroke-width="2.2" />
                <circle cx="14" cy="20.5" r="1.4" fill="#9E2A2B" />
              </svg>
              <span class="gw-term-val fit-num" style="color: #9E2A2B;">−20</span>
            </template>

            <!-- Normal Cell: 4-Triangle Q-Heatmap OR Policy Arrow -->
            <template v-else-if="viewMode === 'q-triangles' && mode !== 'rules'">
              <svg viewBox="0 0 90 90" class="gw-tri-svg">
                <polygon points="0,0 90,0 45,45" :fill="triangleFill(displayedQ[s - 1][0])" stroke="#D4D4D8" stroke-width="1" />
                <text x="45" y="18" text-anchor="middle" style="font-size: 13.5px; font-weight: 700;" :fill="triangleTextFill(displayedQ[s - 1][0])">
                  {{ fmtQ(displayedQ[s - 1][0]) }}
                </text>
                <polygon points="90,0 90,90 45,45" :fill="triangleFill(displayedQ[s - 1][1])" stroke="#D4D4D8" stroke-width="1" />
                <text x="72" y="49" text-anchor="middle" style="font-size: 13.5px; font-weight: 700;" :fill="triangleTextFill(displayedQ[s - 1][1])">
                  {{ fmtQ(displayedQ[s - 1][1]) }}
                </text>
                <polygon points="0,90 90,90 45,45" :fill="triangleFill(displayedQ[s - 1][2])" stroke="#D4D4D8" stroke-width="1" />
                <text x="45" y="81" text-anchor="middle" style="font-size: 13.5px; font-weight: 700;" :fill="triangleTextFill(displayedQ[s - 1][2])">
                  {{ fmtQ(displayedQ[s - 1][2]) }}
                </text>
                <polygon points="0,0 0,90 45,45" :fill="triangleFill(displayedQ[s - 1][3])" stroke="#D4D4D8" stroke-width="1" />
                <text x="18" y="49" text-anchor="middle" style="font-size: 13.5px; font-weight: 700;" :fill="triangleTextFill(displayedQ[s - 1][3])">
                  {{ fmtQ(displayedQ[s - 1][3]) }}
                </text>
              </svg>
            </template>

            <template v-else>
              <span v-if="s - 1 === START" class="gw-start-tag">S</span>
              <span class="gw-arrow" :class="{ 'gw-arrow-q': cellArrow(s - 1) === '?' }">
                {{ mode === 'rules' ? (s - 1 === START ? '' : '·') : cellArrow(s - 1) }}
              </span>
            </template>
          </div>
        </div>

        <!-- Evaluation Dotted Trail Overlay -->
        <svg v-if="trailPoints" viewBox="0 0 420 420" class="gw-trail-svg">
          <polyline
            :points="trailPoints"
            fill="none"
            stroke="#004B8D"
            stroke-width="3.5"
            stroke-dasharray="7 5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>

        <!-- Monochrome FIT Blue Robot Overlay -->
        <div class="gw-robot" :style="robotStyle" aria-label="Robot">
          <svg viewBox="0 0 40 40" class="gw-robot-svg">
            <rect x="6" y="10" width="28" height="24" rx="5" fill="#004B8D" stroke="#FFFFFF" stroke-width="2" />
            <line x1="20" y1="3" x2="20" y2="10" stroke="#004B8D" stroke-width="2.5" />
            <circle cx="20" cy="3" r="3" fill="#004B8D" />
            <circle cx="14.5" cy="20" r="3" fill="#FFFFFF" />
            <circle cx="25.5" cy="20" r="3" fill="#FFFFFF" />
          </svg>
          <span
            v-if="floatingReward"
            class="gw-pop fit-num"
            :class="floatingReward.good ? 'gw-pop-good' : 'gw-pop-bad'"
          >
            {{ floatingReward.text }}
          </span>
        </div>
      </div>

      <div class="gw-grid-foot">
        <span v-if="mode === 'rules'">Bấm vào các nút chú giải bên phải để tô sáng ô trên lưới.</span>
        <span v-else class="fit-num">
          Bấm ô bất kỳ để xem 4 giá trị Q · Đang chọn ô {{ stateLabel(selectedCell) }}
        </span>
      </div>
    </div>

    <!-- Right Panel by Mode -->
    <!-- MODE 1: RULES -->
    <div v-if="mode === 'rules'" class="gw-right">
      <div class="gw-section-box">
        <div class="gw-subhead">Luật chơi Hai Đích (bấm để xem vị trí):</div>
        <div class="gw-legend-grid">
          <button class="fit-btn gw-leg-btn" :class="{ 'fit-btn-active': highlightGroup === 'start' }" @click="highlightGroup = 'start'">
            <span class="gw-dot gw-dot-blue"></span> Bắt đầu S (3,1)
          </button>
          <button class="fit-btn gw-leg-btn" :class="{ 'fit-btn-active': highlightGroup === 'small' }" @click="highlightGroup = 'small'">
            <span class="gw-dot gw-dot-warn"></span> Thưởng gần: +6
          </button>
          <button class="fit-btn gw-leg-btn" :class="{ 'fit-btn-active': highlightGroup === 'goal' }" @click="highlightGroup = 'goal'">
            <span class="gw-dot gw-dot-pos"></span> Kho báu lớn: +20
          </button>
          <button class="fit-btn gw-leg-btn" :class="{ 'fit-btn-active': highlightGroup === 'trap' }" @click="highlightGroup = 'trap'">
            <span class="gw-dot gw-dot-neg"></span> Bẫy lửa: −20
          </button>
          <button class="fit-btn gw-leg-btn" :class="{ 'fit-btn-active': highlightGroup === 'step' }" @click="highlightGroup = 'step'">
            <span class="gw-dot gw-dot-slate"></span> Mỗi bước: −1
          </button>
          <button class="fit-btn gw-leg-btn" :class="{ 'fit-btn-active': highlightGroup === 'wall' }" @click="highlightGroup = 'wall'">
            <span class="gw-dot gw-dot-wall"></span> Tường: đứng yên (−1)
          </button>
        </div>
      </div>

      <div class="gw-prompt-box">
        <div class="gw-q-title">Câu hỏi nhanh cho lớp:</div>
        <div class="gw-q-text">Vì sao mỗi bước đi thường lại bị trừ <strong>−1</strong>?</div>
        <div class="gw-q-ans">
          → Để Robot tìm <strong>đường ngắn nhất</strong> tới +20, không đi lòng vòng.
        </div>
      </div>

      <div class="gw-rules-note fit-num">
        α = 0.3 · γ = 0.95 · Đường tối ưu tới Kho báu: <strong>6 bước</strong> (5×(−1) + 20 = <strong>+15</strong>).
      </div>
    </div>

    <!-- MODE 2: STEPPER -->
    <div v-else-if="mode === 'stepper'" class="gw-right">
      <div class="gw-btn-row gw-stepper-row">
        <button class="fit-btn fit-btn-primary fit-btn-lg gw-step-main" @click="advancePhase">
          {{ stepperPhase === 0 || stepperPhase === 4 ? 'Pha tiếp (1/4) →' : `Pha tiếp (${stepperPhase + 1}/4) →` }}
        </button>
        <button class="fit-btn" @click="jumpNearGoal">Tới sát Kho báu (+20)</button>
        <button class="fit-btn" @click="resetAll">Đặt lại</button>
      </div>

      <div class="gw-phase-box">
        <div class="gw-phase-header">
          <span>
            {{ activeRecord ? `Lượt ${activeRecord.episode} · Bước ${activeRecord.stepInEpisode}` : 'Chưa chạy bước nào (Q = 0)' }}
          </span>
          <span v-if="activeRecord" class="fit-chip">
            {{ activeRecord.explored ? 'Khám phá (ngẫu nhiên)' : 'Khai thác (Q cao nhất)' }}
          </span>
        </div>

        <div v-if="!activeRecord" class="gw-phase-empty">
          {{ statusNotice || 'Bấm “Pha tiếp” để xem Robot chọn hướng → nhận thưởng → tính y → sửa Q, hoặc bấm “Tới sát Kho báu (+20)”.' }}
        </div>

        <div v-else class="gw-phases-list fit-num">
          <div class="gw-phase-item" :class="{ 'gw-phase-on': stepperPhase === 1 }">
            <strong>1. Chọn:</strong> Tại {{ stateLabel(activeRecord.s) }} chọn
            <strong style="color: #004B8D;">{{ ACTION_META[activeRecord.a].name }} {{ ACTION_META[activeRecord.a].arrow }}</strong>
          </div>
          <div class="gw-phase-item" :class="{ 'gw-phase-on': stepperPhase === 2, 'gw-phase-dim': stepperPhase < 2 }">
            <strong>2. Đi &amp; r:</strong> → {{ stateLabel(activeRecord.next) }}, nhận r =
            <strong :style="{ color: activeRecord.reward > 0 ? '#1E6B43' : '#9E2A2B' }">
              {{ activeRecord.reward > 0 ? '+' + activeRecord.reward : activeRecord.reward }}
            </strong>
            <span v-if="activeRecord.terminal"> (Kết thúc)</span>
          </div>
          <div class="gw-phase-item" :class="{ 'gw-phase-on': stepperPhase === 3, 'gw-phase-dim': stepperPhase < 3 }">
            <strong>3. Tính y:</strong>
            <template v-if="activeRecord.terminal">
              y = r = <strong>{{ fmtExact(activeRecord.target) }}</strong> (terminal: bỏ tương lai)
            </template>
            <template v-else>
              y = {{ activeRecord.reward }} + 0.95 × {{ fmtExact(activeRecord.maxNext) }} = <strong>{{ fmtExact(activeRecord.target) }}</strong>
            </template>
          </div>
          <div class="gw-phase-item" :class="{ 'gw-phase-on': stepperPhase === 4, 'gw-phase-dim': stepperPhase < 4 }">
            <strong>4. Sửa Q:</strong>
            {{ fmtExact(activeRecord.oldQ) }} → <strong style="color: #004B8D; font-size: 23px;">{{ fmtExact(activeRecord.newQ) }}</strong>
          </div>
        </div>
      </div>

      <div class="gw-q-inspect">
        <div class="gw-inspect-title fit-num">4 giá trị Q tại ô {{ stateLabel(selectedCell) }}:</div>
        <div class="gw-q4-grid fit-num">
          <div v-for="meta in ACTION_META" :key="meta.id" class="gw-q4-chip">
            <span>{{ meta.arrow }} {{ meta.name }}</span>
            <strong>{{ fmtExact(displayedQ[selectedCell][meta.id]) }}</strong>
          </div>
        </div>
      </div>
    </div>

    <!-- MODE 3: TRAINER -->
    <div v-else class="gw-right">
      <div class="gw-strat-row">
        <button
          v-for="opt in [
            { id: 'eps-0', label: 'ε = 0' },
            { id: 'eps-0.2', label: 'ε = 0.2' },
            { id: 'eps-0.8', label: 'ε = 0.8' },
            { id: 'explore', label: 'f(u, n)' },
          ]"
          :key="opt.id"
          class="fit-btn gw-strat-btn"
          :class="{ 'fit-btn-active': strategyId === opt.id }"
          :disabled="isTraining"
          @click="selectStrategy(opt.id as any)"
        >
          {{ opt.label }}
        </button>
      </div>

      <div class="gw-trainer-main-row">
        <button class="fit-btn fit-btn-primary fit-btn-lg gw-eval-btn" @click="onTrainerMainAction">
          {{ trainerActionLabel }}
        </button>
        <button class="fit-btn" @click="resetAll">Đặt lại</button>
      </div>

      <div class="gw-stats-box">
        <div class="gw-stats-top fit-num">
          <div>
            <div>Số lượt đã học: <strong>{{ episodeCount }}</strong></div>
            <div style="margin-top: 6px;">
              <span class="fit-chip">
                {{ evalResult ? 'Đánh giá: không cập nhật Q' : 'Huấn luyện (seed = 42)' }}
              </span>
            </div>
          </div>

          <!-- Live Training Sparkline -->
          <div class="gw-spark-wrap">
            <div class="gw-spark-lbl">Thưởng 60 lượt gần nhất</div>
            <svg viewBox="0 0 288 56" class="gw-spark-svg">
              <line x1="0" y1="26" x2="288" y2="26" stroke="#E4E4E7" stroke-dasharray="3 3" />
              <polyline
                v-if="sparklinePoints"
                :points="sparklinePoints"
                fill="none"
                stroke="#004B8D"
                stroke-width="2"
              />
            </svg>
          </div>
        </div>

        <div v-if="evalResult && !isEvaluating" class="gw-eval-result fit-num">
          <span>
            Kết quả: <strong>{{ evalResult.steps }} bước</strong> · Tổng thưởng
            <strong style="color: #004B8D;">{{ evalResult.total > 0 ? '+' + evalResult.total : evalResult.total }}</strong>
          </span>
          <span style="color: #004B8D; font-weight: 700;">{{ evalSummaryMath }}</span>
        </div>
        <div v-else class="gw-status-line">
          {{ statusNotice || 'Bấm “Huấn luyện 500 lượt”, sau đó bấm lại cùng nút đó để chạy thử chính sách.' }}
        </div>
      </div>

      <div class="gw-q-inspect">
        <div class="gw-inspect-title fit-num">4 giá trị Q tại ô {{ stateLabel(selectedCell) }}:</div>
        <div class="gw-q4-grid fit-num">
          <div v-for="meta in ACTION_META" :key="meta.id" class="gw-q4-chip">
            <span>{{ meta.arrow }} {{ meta.name }}</span>
            <strong>{{ fmtExact(displayedQ[selectedCell][meta.id]) }}</strong>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gw-wrap {
  display: grid;
  grid-template-columns: 440px 1fr;
  gap: 30px;
  align-items: start;
}

.gw-left {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.gw-grid-header {
  width: 420px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.gw-grid-title {
  font-size: 22px;
  font-weight: 700;
  color: var(--fit-blue);
}

.gw-view-toggle {
  display: flex;
  gap: 6px;
}

.gw-mini-btn {
  font-size: 17px;
  min-height: 36px;
  padding: 5px 12px;
}

.gw-stepper-row {
  display: flex;
  flex-wrap: nowrap;
  gap: 10px;
  align-items: center;
}

.gw-step-main {
  flex: 1;
}

.gw-trainer-main-row {
  display: flex;
  gap: 10px;
  align-items: stretch;
}

.gw-trainer-main-row .gw-eval-btn {
  flex: 1;
}

.gw-board-wrap {
  position: relative;
  width: 420px;
  height: 420px;
}

.gw-grid {
  display: grid;
  grid-template-columns: repeat(5, 80px);
  grid-template-rows: repeat(5, 80px);
  gap: 5px;
}

.gw-cell {
  position: relative;
  border: 1.5px solid #A1A1AA;
  background: #FFFFFF;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  overflow: hidden;
  user-select: none;
}

.gw-wall {
  background: #3F3F46;
  border-color: #27272A;
}

.gw-wall-hatch {
  width: 100%;
  height: 100%;
  background: repeating-linear-gradient(
    -45deg,
    #3F3F46,
    #3F3F46 7px,
    #52525B 7px,
    #52525B 10px
  );
}

.gw-goal {
  background: #FFFFFF;
  border: 2px solid var(--fit-pos);
}

.gw-small {
  background: #FFFFFF;
  border: 2px solid var(--fit-warn);
}

.gw-trap {
  background: #FFFFFF;
  border: 2px solid var(--fit-neg);
}

.gw-start {
  background: #FFFFFF;
}

.gw-selected {
  outline: 2.5px solid var(--fit-blue);
  outline-offset: 1px;
  z-index: 2;
}

.gw-rule-hl {
  outline: 3px solid var(--fit-blue);
  outline-offset: 1px;
  z-index: 2;
}

.gw-step-from {
  outline: 2.5px dashed var(--fit-ink);
  outline-offset: 1px;
  z-index: 2;
}

.gw-cell-icon {
  width: 24px;
  height: 24px;
  display: block;
}

.gw-term-val {
  font-size: 21px;
  font-weight: 900;
  line-height: 1.1;
}

.gw-start-tag {
  position: absolute;
  top: 4px;
  left: 6px;
  font-size: 16px;
  font-weight: 900;
  color: var(--fit-blue);
}

.gw-arrow {
  font-size: 31px;
  font-weight: 900;
  color: var(--fit-ink);
  line-height: 1;
}

.gw-arrow-q {
  font-size: 23px;
  color: #A1A1AA;
}

.gw-tri-svg {
  width: 100%;
  height: 100%;
  display: block;
}

.gw-trail-svg {
  position: absolute;
  inset: 0;
  width: 420px;
  height: 420px;
  pointer-events: none;
  z-index: 3;
}

.gw-robot {
  position: absolute;
  top: 0;
  left: 0;
  width: 28px;
  height: 28px;
  transition: transform 240ms ease;
  pointer-events: none;
  z-index: 4;
}

.gw-robot-svg {
  width: 28px;
  height: 28px;
  display: block;
}

.gw-pop {
  position: absolute;
  top: -18px;
  right: -24px;
  padding: 1px 6px;
  border-radius: 2px;
  font-size: 15px;
  font-weight: 900;
  color: #FFFFFF;
}

.gw-pop-good { background: var(--fit-pos); }
.gw-pop-bad { background: var(--fit-muted); }

.gw-grid-foot {
  font-size: 18px;
  color: var(--fit-muted);
}

.gw-right {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.gw-section-box {
  border-top: 1.5px solid var(--fit-ink);
  border-bottom: 1px solid var(--fit-rule);
  padding: 14px 4px;
}

.gw-subhead {
  font-size: 23px;
  font-weight: 700;
  color: var(--fit-blue);
  margin-bottom: 12px;
}

.gw-legend-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.gw-leg-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: flex-start;
  font-size: 20px;
  padding: 8px 12px;
}

.gw-dot { width: 13px; height: 13px; border-radius: 2px; flex-shrink: 0; }
.gw-dot-blue { background: var(--fit-blue); }
.gw-dot-warn { background: var(--fit-warn); }
.gw-dot-pos { background: var(--fit-pos); }
.gw-dot-neg { background: var(--fit-neg); }
.gw-dot-slate { background: #FFFFFF; border: 1.5px solid #71717A; }
.gw-dot-wall { background: #3F3F46; }

.gw-prompt-box {
  padding: 14px 18px;
  background: var(--fit-tint);
  border-left: 3px solid var(--fit-blue);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.gw-q-title { font-size: 20px; font-weight: 700; color: var(--fit-blue); }
.gw-q-text { font-size: 25px; font-weight: 700; }
.gw-q-ans { font-size: 22px; color: var(--fit-ink); }

.gw-rules-note {
  font-size: 20px;
  color: var(--fit-muted);
  padding-top: 8px;
  border-top: 1px solid var(--fit-rule-light);
}

.gw-btn-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.gw-btn-row .fit-btn {
  font-size: 18px;
  padding: 7px 11px;
}

.gw-strat-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.gw-strat-btn {
  font-size: 19px;
  padding: 6px 10px;
}

.gw-phase-box {
  border-top: 1.5px solid var(--fit-ink);
  border-bottom: 1px solid var(--fit-rule);
  padding: 12px 6px;
  min-height: 198px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.gw-phase-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 21px;
  font-weight: 700;
}

.gw-phase-empty {
  font-size: 21px;
  color: var(--fit-muted);
  line-height: 1.45;
  margin: auto 0;
}

.gw-phases-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 20px;
}

.gw-phase-item {
  padding: 5px 10px;
  border-left: 3px solid transparent;
}

.gw-phase-on {
  background: var(--fit-blue-soft);
  border-left-color: var(--fit-blue);
}

.gw-phase-dim { opacity: 0.35; }

.gw-stats-box {
  border-top: 1.5px solid var(--fit-ink);
  border-bottom: 1px solid var(--fit-rule);
  padding: 12px 4px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.gw-stats-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 20px;
  gap: 14px;
}

.gw-spark-wrap {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.gw-spark-lbl {
  font-size: 15px;
  color: var(--fit-muted);
}

.gw-spark-svg {
  width: 288px;
  height: 56px;
  border: 1px solid var(--fit-rule-light);
  background: var(--fit-tint);
}

.gw-eval-btn {
  width: 100%;
  font-size: 20px;
}

.gw-eval-result {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 9px 14px;
  background: var(--fit-tint);
  border-left: 3px solid var(--fit-blue);
  font-size: 20px;
}

.gw-status-line {
  font-size: 19px;
  color: var(--fit-muted);
  min-height: 28px;
}

.gw-q-inspect {
  padding: 10px 14px;
  background: var(--fit-tint);
  border: 1px solid var(--fit-rule-light);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.gw-inspect-title {
  font-size: 19px;
  font-weight: 700;
  color: var(--fit-blue);
}

.gw-q4-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.gw-q4-chip {
  background: #FFFFFF;
  border: 1px solid var(--fit-rule);
  padding: 6px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-size: 18px;
}

.gw-q4-chip strong {
  font-size: 21px;
  color: var(--fit-ink);
}
</style>
