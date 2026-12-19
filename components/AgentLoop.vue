<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { useSafeSlideLeave } from '../lib/slide-hook';

type Phase = 0 | 1 | 2 | 3;
const phase = ref<Phase>(0);
const stepIdx = ref(0); // 0 -> 1 -> 2 -> 3 (treasure!) -> loops back to 0
const playing = ref(false);
let timer: ReturnType<typeof setInterval> | null = null;

// Mini 4-tile story strip: 0=Start, 1=Path (-1), 2=Path (-1), 3=Treasure (+20)
const tiles = [
  { id: 0, label: 'Ô 1', reward: null, type: 'start' },
  { id: 1, label: 'Ô 2', reward: '−1', type: 'normal' },
  { id: 2, label: 'Ô 3', reward: '−1', type: 'normal' },
  { id: 3, label: 'Đích', reward: '+20', type: 'goal' },
];

const robotTile = computed(() => {
  if (phase.value <= 1) return stepIdx.value;
  return Math.min(3, stepIdx.value + 1);
});

const currentTuple = computed(() => {
  const s = `Ô ${stepIdx.value + 1}`;
  const sNext = stepIdx.value + 1 === 3 ? 'Đích' : `Ô ${stepIdx.value + 2}`;
  const r = stepIdx.value + 1 === 3 ? '+20' : '−1';
  return `(${s}, Phải →, ${r}, ${sNext})`;
});

const lastRewardText = computed(() => (stepIdx.value + 1 === 3 ? '+20' : '−1'));

function stopTimer() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  playing.value = false;
}

function nextBeat() {
  if (phase.value === 0) {
    phase.value = 1;
  } else if (phase.value === 1) {
    phase.value = 2;
  } else if (phase.value === 2) {
    phase.value = 3;
  } else {
    stepIdx.value = stepIdx.value >= 2 ? 0 : stepIdx.value + 1;
    phase.value = 1;
  }
}

function setPhase(p: Phase) {
  stopTimer();
  phase.value = p;
}

function toggleAuto() {
  if (playing.value) {
    stopTimer();
    return;
  }
  playing.value = true;
  if (phase.value === 0) phase.value = 1;
  timer = setInterval(nextBeat, 950);
}

function resetDemo() {
  stopTimer();
  phase.value = 0;
  stepIdx.value = 0;
}

onUnmounted(stopTimer);
useSafeSlideLeave(stopTimer);

const stepsMeta = [
  { id: 1 as Phase, label: '1. Quan sát s', desc: 'Robot nhận biết mình đang đứng ở ô nào.' },
  { id: 2 as Phase, label: '2. Chọn hành động a', desc: 'Robot bước thử sang phải để tìm kho báu.' },
  { id: 3 as Phase, label: '3. Nhận thưởng r & s′', desc: 'Môi trường chuyển vị trí và trả thưởng phản hồi.' },
];
</script>

<template>
  <div class="loop-wrap" @click.stop @pointerdown.stop @keydown.stop>
    <div class="loop-controls">
      <div class="loop-main-btns">
        <button class="fit-btn fit-btn-primary fit-btn-lg" @click="nextBeat">Bước tiếp →</button>
        <button class="fit-btn" :class="{ 'fit-btn-active': playing }" @click="toggleAuto">
          {{ playing ? 'Dừng' : 'Tự chạy' }}
        </button>
        <button class="fit-btn" @click="resetDemo">Đặt lại</button>
      </div>
      <div class="fit-step-strip" aria-label="Tiến trình vòng lặp">
        <button
          v-for="item in stepsMeta"
          :key="item.id"
          class="fit-step-pill"
          :class="{
            'fit-step-pill-on': phase === item.id,
            'fit-step-pill-done': phase > item.id,
          }"
          @click="setPhase(item.id)"
        >
          {{ item.label }}
        </button>
      </div>
    </div>

    <div class="loop-grid">
      <!-- Left: Monochrome + FIT Blue Agent <-> Environment Loop -->
      <div class="loop-diagram-box">
        <svg viewBox="0 0 650 285" class="loop-svg" aria-label="Vòng lặp Tác tử và Môi trường">
          <defs>
            <marker id="al-blue" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
              <path d="M1,1 L9,5 L1,9 Z" fill="#004B8D" />
            </marker>
            <marker id="al-gray" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
              <path d="M1,1 L9,5 L1,9 Z" fill="#A1A1AA" />
            </marker>
          </defs>

          <!-- Top Arc: Action a -->
          <path
            d="M 205 110 C 275 45, 385 45, 445 110"
            fill="none"
            :stroke="phase === 2 ? '#004B8D' : '#A1A1AA'"
            :stroke-width="phase === 2 ? 4.5 : 2.5"
            :marker-end="phase === 2 ? 'url(#al-blue)' : 'url(#al-gray)'"
          />
          <rect
            x="235"
            y="18"
            width="180"
            height="42"
            rx="3"
            :fill="phase === 2 ? '#F0F4F8' : '#FFFFFF'"
            :stroke="phase === 2 ? '#004B8D' : '#D4D4D8'"
            stroke-width="1.5"
          />
          <text
            x="325"
            y="46"
            text-anchor="middle"
            :fill="phase === 2 ? '#004B8D' : '#18181B'"
            style="font-size: 21px; font-weight: 700;"
          >
            Hành động a
          </text>
          <circle v-if="phase === 2" cx="325" cy="64" r="7" fill="#004B8D" />

          <!-- Bottom Arc: Reward r & State s' -->
          <path
            d="M 445 182 C 385 245, 275 245, 205 182"
            fill="none"
            :stroke="phase === 3 || phase === 1 ? '#004B8D' : '#A1A1AA'"
            :stroke-width="phase === 3 || phase === 1 ? 4.5 : 2.5"
            :marker-end="phase === 3 || phase === 1 ? 'url(#al-blue)' : 'url(#al-gray)'"
          />
          <rect
            x="195"
            y="224"
            width="260"
            height="44"
            rx="3"
            :fill="phase === 3 || phase === 1 ? '#F0F4F8' : '#FFFFFF'"
            :stroke="phase === 3 || phase === 1 ? '#004B8D' : '#D4D4D8'"
            stroke-width="1.5"
          />
          <text
            x="325"
            y="253"
            text-anchor="middle"
            :fill="phase === 3 || phase === 1 ? '#004B8D' : '#18181B'"
            style="font-size: 21px; font-weight: 700;"
          >
            {{ phase === 1 ? 'Trạng thái s' : 'Thưởng r & Trạng thái s′' }}
          </text>
          <circle v-if="phase === 3" cx="365" cy="222" r="7" fill="#004B8D" />
          <circle v-if="phase === 1" cx="240" cy="208" r="7" fill="#004B8D" />

          <!-- Agent Node -->
          <rect
            x="18"
            y="96"
            width="186"
            height="96"
            rx="4"
            :fill="phase === 1 || phase === 2 ? '#F0F4F8' : '#FFFFFF'"
            :stroke="phase === 1 || phase === 2 ? '#004B8D' : '#52525B'"
            :stroke-width="phase === 1 || phase === 2 ? 2.5 : 1.5"
          />
          <text x="111" y="138" text-anchor="middle" fill="#004B8D" style="font-size: 26px; font-weight: 700;">Tác tử</text>
          <text x="111" y="170" text-anchor="middle" fill="#52525B" style="font-size: 19px; font-weight: 500;">(Agent)</text>

          <!-- Environment Node -->
          <rect
            x="446"
            y="96"
            width="186"
            height="96"
            rx="4"
            :fill="phase === 3 ? '#F0F4F8' : '#FFFFFF'"
            :stroke="phase === 3 ? '#004B8D' : '#52525B'"
            :stroke-width="phase === 3 ? 2.5 : 1.5"
          />
          <text x="539" y="138" text-anchor="middle" fill="#18181B" style="font-size: 26px; font-weight: 700;">Môi trường</text>
          <text x="539" y="170" text-anchor="middle" fill="#52525B" style="font-size: 19px; font-weight: 500;">(Environment)</text>
        </svg>
      </div>

      <!-- Right: Clean Mini-World Strip -->
      <div class="loop-world-box loop-clickable" title="Bấm để đi bước tiếp theo" @click="nextBeat">
        <div class="loop-world-title">Minh họa: Robot tìm kho báu</div>

        <div class="loop-strip">
          <div
            v-for="t in tiles"
            :key="t.id"
            class="loop-tile"
            :class="{
              'tile-goal': t.type === 'goal',
              'tile-active': robotTile === t.id,
            }"
          >
            <span class="tile-lbl">{{ t.label }}</span>
            <span v-if="t.type === 'goal'" class="tile-prize fit-num">+20</span>
            <span v-else-if="t.reward" class="tile-step-r fit-num">{{ t.reward }}</span>
          </div>

          <!-- Sliding SVG Robot -->
          <div
            class="loop-robot"
            :style="{ transform: `translateX(${robotTile * 116}px)` }"
          >
            <svg viewBox="0 0 48 48" class="robot-icon">
              <rect x="10" y="14" width="28" height="22" rx="5" fill="#004B8D" />
              <line x1="24" y1="6" x2="24" y2="14" stroke="#004B8D" stroke-width="3" />
              <circle cx="24" cy="5" r="3.5" fill="#004B8D" />
              <circle cx="18" cy="24" r="3.5" fill="#FFFFFF" />
              <circle cx="30" cy="24" r="3.5" fill="#FFFFFF" />
              <rect x="17" y="30" width="14" height="3" rx="1.5" fill="#CBD5E1" />
            </svg>
            <div
              v-if="phase === 3"
              class="pop-reward fit-num"
              :class="lastRewardText === '+20' ? 'pop-good' : 'pop-step'"
            >
              {{ lastRewardText }}
            </div>
          </div>
        </div>

        <div class="loop-tuple-box fit-num">
          <div class="tuple-lbl">Mẫu kinh nghiệm vừa tạo:</div>
          <div class="tuple-val">{{ phase === 0 ? '(s, a, r, s′)' : currentTuple }}</div>
        </div>
      </div>
    </div>

    <div class="loop-caption">
      <strong>{{ phase === 0 ? 'Gợi ý:' : stepsMeta[phase - 1].label + ':' }}</strong>
      {{
        phase === 0
          ? 'Bấm “Bước tiếp →” hoặc “Tự chạy” để xem Robot đi từng bước và tạo mẫu (s, a, r, s′).'
          : stepsMeta[phase - 1].desc
      }}
    </div>
  </div>
</template>

<style scoped>
.loop-wrap {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.loop-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.loop-main-btns {
  display: flex;
  align-items: center;
  gap: 10px;
}

.loop-clickable {
  cursor: pointer;
}

.loop-grid {
  display: grid;
  grid-template-columns: 580px 1fr;
  gap: 28px;
  align-items: center;
}

.loop-diagram-box {
  border: 1px solid var(--fit-rule);
  padding: 10px 12px;
  background: #FFFFFF;
}

.loop-svg {
  width: 100%;
  height: 265px;
  display: block;
}

.loop-world-box {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 16px 20px;
  border-left: 3px solid var(--fit-blue);
  background: var(--fit-tint);
}

.loop-world-title {
  font-size: 22px;
  font-weight: 700;
  color: var(--fit-blue);
}

.loop-strip {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, 108px);
  gap: 8px;
  height: 112px;
}

.loop-tile {
  border: 1.5px solid #A1A1AA;
  background: #FFFFFF;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  padding: 8px 6px;
}

.tile-goal {
  background: #FFFFFF;
  border: 2px double var(--fit-blue);
}

.tile-active {
  border-color: var(--fit-blue);
  border-width: 2.5px;
}

.tile-lbl {
  font-size: 18px;
  font-weight: 700;
  color: var(--fit-muted);
}

.tile-prize {
  font-size: 21px;
  font-weight: 900;
  color: var(--fit-blue);
}

.tile-step-r {
  font-size: 18px;
  font-weight: 700;
  color: var(--fit-subtle);
}

.loop-robot {
  position: absolute;
  top: 32px;
  left: 26px;
  width: 56px;
  height: 56px;
  transition: transform 280ms ease;
  pointer-events: none;
}

.robot-icon {
  width: 56px;
  height: 56px;
  display: block;
}

.pop-reward {
  position: absolute;
  top: 10px;
  right: -24px;
  padding: 2px 8px;
  border-radius: 3px;
  font-size: 19px;
  font-weight: 900;
  color: #FFFFFF;
}

.pop-good { background: var(--fit-blue); }
.pop-step { background: var(--fit-muted); }

.loop-tuple-box {
  border-top: 1px solid var(--fit-rule);
  padding-top: 12px;
}

.tuple-lbl {
  font-size: 18px;
  color: var(--fit-muted);
}

.tuple-val {
  font-size: 24px;
  font-weight: 700;
  color: var(--fit-blue);
  margin-top: 2px;
}

.loop-caption {
  font-size: 23px;
  color: var(--fit-ink);
  padding-top: 12px;
  border-top: 1px solid var(--fit-rule-light);
}
</style>
