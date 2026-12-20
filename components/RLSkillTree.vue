<script setup lang="ts">
import { computed, ref } from 'vue';

export type SkillStage = 'overview' | 'after-td' | 'part1-done' | 'explore-done' | 'complete';

export type SkillId =
  | 'root'
  | 'model_based'
  | 'direct_eval'
  | 'td_learning'
  | 'q_learning'
  | 'eps_greedy'
  | 'explore_func'
  | 'approx_q'
  | 'policy_search';

const props = withDefaults(
  defineProps<{
    stage: SkillStage;
    interactive?: boolean;
  }>(),
  {
    interactive: true,
  }
);

interface SkillNodeMeta {
  id: SkillId;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub: string;
  barrier: string;
  coreIdea: string;
  part: 1 | 2;
}

const NODES: readonly SkillNodeMeta[] = [
  {
    id: 'root',
    x: 398,
    y: 6,
    w: 340,
    h: 66,
    title: '1. Nền tảng RL',
    sub: 'Vòng lặp (s, a, r, s′) · MDP · γ',
    barrier: 'Chưa biết xác suất chuyển T và phần thưởng R của môi trường.',
    coreIdea: 'Tác tử tự thử hành động, thu mẫu (s, a, r, s′) để tối đa hóa tổng thưởng chiết khấu.',
    part: 1,
  },
  {
    id: 'model_based',
    x: 24,
    y: 112,
    w: 290,
    h: 68,
    title: '2a. Model-Based',
    sub: 'Ước lượng T, R → giải MDP',
    barrier: 'Cần đánh giá chính sách hoặc tìm đường tối ưu khi T, R bị ẩn.',
    coreIdea: 'Đếm tần suất kết quả để dựng lại mô hình T, R xấp xỉ rồi giải bằng Value Iteration.',
    part: 1,
  },
  {
    id: 'direct_eval',
    x: 408,
    y: 112,
    w: 300,
    h: 68,
    title: '2b. Direct Evaluation',
    sub: 'Bỏ T, R · chờ hết lượt',
    barrier: 'Model-Based tốn bộ nhớ lưu bảng T và tốn nhiều mẫu khi không gian lớn.',
    coreIdea: 'Không dựng mô hình T: đi theo π, cộng tổng thưởng cuối mỗi lượt tại từng ô rồi lấy trung bình.',
    part: 1,
  },
  {
    id: 'td_learning',
    x: 804,
    y: 112,
    w: 308,
    h: 68,
    title: '3. TD Learning',
    sub: 'Học từng bước V(s) · EMA',
    barrier: 'Direct Evaluation học cô lập từng ô và phải đợi kết thúc cả lượt mới cập nhật.',
    coreIdea: 'Cập nhật V(s) ngay sau mỗi bước đi nhờ mục tiêu r + γ V(s′) để giá trị lan truyền ngược.',
    part: 1,
  },
  {
    id: 'q_learning',
    x: 388,
    y: 220,
    w: 360,
    h: 68,
    title: '4. Q-Learning (dạng bảng)',
    sub: 'Học Q(s, a) · tự chọn · Off-policy',
    barrier: 'Chỉ có V(s) chưa chọn được hành động tối ưu nếu không biết T, R.',
    coreIdea: 'Chấm điểm trực tiếp từng cặp (s, a) với mục tiêu max Q(s′, a′); có thể học Q* từ dữ liệu khám phá khi đủ điều kiện hội tụ.',
    part: 1,
  },
  {
    id: 'eps_greedy',
    x: 16,
    y: 336,
    w: 248,
    h: 68,
    title: '5a. Quy tắc ε-Greedy',
    sub: 'Thử ngẫu nhiên tỷ lệ ε',
    barrier: 'Lúc đang học, nếu chỉ chọn Q cao nhất dễ kẹt sớm ở phần thưởng nhỏ gần nhất.',
    coreIdea: 'Dành xác suất ε thử ngẫu nhiên để dò bản đồ mới, còn 1 − ε đi theo Q cao nhất.',
    part: 2,
  },
  {
    id: 'explore_func',
    x: 304,
    y: 336,
    w: 250,
    h: 68,
    title: '5b. Hàm f(u, n) & Regret',
    sub: 'Ưu tiên ít thử · đo học phí',
    barrier: 'ε cố định vẫn đi bừa sau khi đã học xong, làm tăng sai lầm (Regret).',
    coreIdea: 'Cộng điểm thưởng k/n cho hướng ít được thử (n nhỏ) và truyền bonus về những trạng thái dẫn tới hướng đó.',
    part: 2,
  },
  {
    id: 'approx_q',
    x: 592,
    y: 336,
    w: 256,
    h: 68,
    title: '6a. Q-Learning xấp xỉ',
    sub: 'Đặc trưng fᵢ · trọng số chung w',
    barrier: 'Bài toán thực tế có hàng triệu trạng thái, bảng Q không thể chứa hết hay khái quát hóa.',
    coreIdea: 'Biểu diễn Q(s, a) = Σ wᵢ fᵢ(s, a) qua vài đặc trưng quan trọng để chia sẻ kinh nghiệm giữa các trạng thái có đặc trưng tương tự.',
    part: 2,
  },
  {
    id: 'policy_search',
    x: 888,
    y: 336,
    w: 232,
    h: 68,
    title: '6b. Policy Search',
    sub: 'Nhích trực tiếp trọng số w',
    barrier: 'Hàm Q khớp sát số điểm chưa chắc xếp đúng thứ tự hành động tốt nhất.',
    coreIdea: 'Điều chỉnh trực tiếp vector w theo tổng thưởng thực tế cuối ván thay vì giảm sai số bình phương.',
    part: 2,
  },
];

const UNLOCKED_BY_STAGE: Record<SkillStage, SkillId[]> = {
  overview: ['root', 'model_based', 'direct_eval', 'td_learning', 'q_learning', 'eps_greedy', 'explore_func', 'approx_q', 'policy_search'],
  'after-td': ['root', 'model_based', 'direct_eval', 'td_learning'],
  'part1-done': ['root', 'model_based', 'direct_eval', 'td_learning', 'q_learning'],
  'explore-done': ['root', 'model_based', 'direct_eval', 'td_learning', 'q_learning', 'eps_greedy', 'explore_func'],
  complete: ['root', 'model_based', 'direct_eval', 'td_learning', 'q_learning', 'eps_greedy', 'explore_func', 'approx_q', 'policy_search'],
};

const NEXT_BY_STAGE: Record<SkillStage, SkillId[]> = {
  overview: [],
  'after-td': ['q_learning'],
  'part1-done': ['eps_greedy', 'approx_q'],
  'explore-done': ['approx_q'],
  complete: [],
};

const DEFAULT_SELECTED: Record<SkillStage, SkillId> = {
  overview: 'root',
  'after-td': 'td_learning',
  'part1-done': 'q_learning',
  'explore-done': 'explore_func',
  complete: 'q_learning',
};

const selectedId = ref<SkillId>(DEFAULT_SELECTED[props.stage]);

const selectedNode = computed(
  () => NODES.find((n) => n.id === selectedId.value) ?? NODES[0]
);

function nodeStatus(id: SkillId): 'unlocked' | 'next' | 'locked' | 'roadmap' {
  if (props.stage === 'overview') return 'roadmap';
  if (UNLOCKED_BY_STAGE[props.stage].includes(id)) return 'unlocked';
  if (NEXT_BY_STAGE[props.stage].includes(id)) return 'next';
  return 'locked';
}

function selectNode(id: SkillId) {
  if (!props.interactive) return;
  selectedId.value = id;
}

function rectFill(id: SkillId): string {
  const st = nodeStatus(id);
  if (st === 'roadmap') {
    return id === 'root' || id === 'q_learning' ? '#F0F4F8' : '#FFFFFF';
  }
  if (st === 'unlocked') return '#F0F4F8';
  if (st === 'next') return '#FFFFFF';
  return '#FAFAFA';
}

function rectStroke(id: SkillId): string {
  const st = nodeStatus(id);
  if (selectedId.value === id && props.interactive) return '#004B8D';
  if (st === 'roadmap') return id === 'root' || id === 'q_learning' ? '#004B8D' : '#71717A';
  if (st === 'unlocked' || st === 'next') return '#004B8D';
  return '#A1A1AA';
}

function rectStrokeWidth(id: SkillId): number {
  const st = nodeStatus(id);
  if (st === 'next') return 2.6;
  if (selectedId.value === id && props.interactive) return 2.4;
  return st === 'unlocked' ? 1.8 : 1.5;
}

function rectDash(id: SkillId): string | undefined {
  return nodeStatus(id) === 'locked' ? '6 4' : undefined;
}

function titleColor(id: SkillId): string {
  const st = nodeStatus(id);
  if (st === 'locked') return '#71717A';
  if (st === 'roadmap' && id !== 'root' && id !== 'q_learning') return '#18181B';
  return '#004B8D';
}

function subColor(id: SkillId): string {
  return nodeStatus(id) === 'locked' ? '#A1A1AA' : '#52525B';
}

function edgeStroke(toId: SkillId): string {
  const st = nodeStatus(toId);
  return st === 'locked' ? '#D4D4D8' : '#52525B';
}

function edgeDash(toId: SkillId): string | undefined {
  return nodeStatus(toId) === 'locked' ? '5 4' : undefined;
}

const stageBanner = computed(() => {
  switch (props.stage) {
    case 'overview':
      return 'Lộ trình 2 phần: Phần 1 xây dựng nền tảng tới Q-Learning bảng; Phần 2 giải quyết bài toán khám phá và khái quát bản đồ mới.';
    case 'after-td':
      return 'Chặng 1: Đã mở khóa đánh giá V(s) không cần mô hình. Bước kế tiếp: tự chọn hành động với Q-Learning.';
    case 'part1-done':
      return 'Hết Phần 1: Đã có Q-Learning bảng. Phần 2 mở tiếp hai nhánh: cách chọn hành động khi học (ε-Greedy) và mở rộng sang Q xấp xỉ.';
    case 'explore-done':
      return 'Chặng 2: Đã hoàn thành nhánh Khám phá & Regret. Bước tiếp theo: thay bảng Q bằng đặc trưng cho bài toán lớn.';
    case 'complete':
      return 'Đã mở khóa toàn bộ 9 kỹ năng. Bấm vào từng ô trên cây để xem nhanh vai trò và ý tưởng cốt lõi.';
  }
});
</script>

<template>
  <div class="st-wrap" @click.stop @pointerdown.stop @keydown.stop>
    <svg viewBox="0 0 1136 412" class="st-svg" aria-label="Cây kỹ năng Học tăng cường">
      <defs>
        <marker id="st-arr" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
          <path d="M1,1 L8,4.5 L1,8 Z" fill="#52525B" />
        </marker>
        <marker id="st-arr-dim" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
          <path d="M1,1 L8,4.5 L1,8 Z" fill="#D4D4D8" />
        </marker>
      </defs>

      <!-- Divider between Part 1 and Part 2 -->
      <line x1="16" y1="300" x2="1120" y2="300" stroke="#D4D4D8" stroke-width="1.2" stroke-dasharray="5 5" />
      <text x="1116" y="291" text-anchor="end" fill="#71717A" style="font-size: 12.5px; font-weight: 700; letter-spacing: 0.03em;">
        PHẦN 1 · BÙI PHƯƠNG NAM
      </text>
      <text x="1116" y="321" text-anchor="end" fill="#71717A" style="font-size: 12.5px; font-weight: 700; letter-spacing: 0.03em;">
        PHẦN 2 · NGUYỄN LÊ MINH QUÂN
      </text>

      <!-- Edges: Part 1 -->
      <!-- root -> model_based -->
      <path
        d="M 454 72 L 454 92 L 169 92 L 169 106"
        fill="none"
        :stroke="edgeStroke('model_based')"
        stroke-width="2"
        :stroke-dasharray="edgeDash('model_based')"
        :marker-end="nodeStatus('model_based') === 'locked' ? 'url(#st-arr-dim)' : 'url(#st-arr)'"
      />
      <rect x="242" y="80" width="128" height="22" rx="2" fill="#FFFFFF" />
      <text x="306" y="96" text-anchor="middle" fill="#52525B" style="font-size: 14px; font-weight: 600;">
        ước lượng T, R
      </text>

      <!-- root -> direct_eval -->
      <path
        d="M 558 72 L 558 106"
        fill="none"
        :stroke="edgeStroke('direct_eval')"
        stroke-width="2"
        :stroke-dasharray="edgeDash('direct_eval')"
        :marker-end="nodeStatus('direct_eval') === 'locked' ? 'url(#st-arr-dim)' : 'url(#st-arr)'"
      />
      <rect x="570" y="80" width="106" height="22" rx="2" fill="#FFFFFF" />
      <text x="623" y="96" text-anchor="middle" fill="#52525B" style="font-size: 14px; font-weight: 600;">
        bỏ qua T, R
      </text>

      <!-- direct_eval -> td_learning -->
      <path
        d="M 708 146 L 798 146"
        fill="none"
        :stroke="edgeStroke('td_learning')"
        stroke-width="2"
        :stroke-dasharray="edgeDash('td_learning')"
        :marker-end="nodeStatus('td_learning') === 'locked' ? 'url(#st-arr-dim)' : 'url(#st-arr)'"
      />
      <rect x="716" y="119" width="80" height="20" rx="2" fill="#FFFFFF" />
      <text x="756" y="134" text-anchor="middle" fill="#52525B" style="font-size: 14px; font-weight: 600;">
        từng bước
      </text>

      <!-- td_learning -> q_learning -->
      <path
        d="M 958 180 L 958 254 L 754 254"
        fill="none"
        :stroke="edgeStroke('q_learning')"
        stroke-width="2"
        :stroke-dasharray="edgeDash('q_learning')"
        :marker-end="nodeStatus('q_learning') === 'locked' ? 'url(#st-arr-dim)' : 'url(#st-arr)'"
      />
      <rect x="782" y="242" width="146" height="22" rx="2" fill="#FFFFFF" />
      <text x="855" y="258" text-anchor="middle" fill="#52525B" style="font-size: 14px; font-weight: 600;">
        tự chọn hành động
      </text>

      <!-- Edges: Part 2 -->
      <!-- q_learning -> eps_greedy -->
      <path
        d="M 480 288 L 480 314 L 140 314 L 140 330"
        fill="none"
        :stroke="edgeStroke('eps_greedy')"
        stroke-width="2"
        :stroke-dasharray="edgeDash('eps_greedy')"
        :marker-end="nodeStatus('eps_greedy') === 'locked' ? 'url(#st-arr-dim)' : 'url(#st-arr)'"
      />
      <rect x="234" y="303" width="136" height="22" rx="2" fill="#FFFFFF" />
      <text x="302" y="319" text-anchor="middle" fill="#52525B" style="font-size: 14px; font-weight: 600;">
        lúc học đi sao?
      </text>

      <!-- eps_greedy -> explore_func -->
      <path
        d="M 264 370 L 298 370"
        fill="none"
        :stroke="edgeStroke('explore_func')"
        stroke-width="2"
        :stroke-dasharray="edgeDash('explore_func')"
        :marker-end="nodeStatus('explore_func') === 'locked' ? 'url(#st-arr-dim)' : 'url(#st-arr)'"
      />

      <!-- q_learning -> approx_q -->
      <path
        d="M 656 288 L 656 314 L 720 314 L 720 330"
        fill="none"
        :stroke="edgeStroke('approx_q')"
        stroke-width="2"
        :stroke-dasharray="edgeDash('approx_q')"
        :marker-end="nodeStatus('approx_q') === 'locked' ? 'url(#st-arr-dim)' : 'url(#st-arr)'"
      />
      <rect x="740" y="303" width="144" height="22" rx="2" fill="#FFFFFF" />
      <text x="812" y="319" text-anchor="middle" fill="#52525B" style="font-size: 14px; font-weight: 600;">
        triệu trạng thái?
      </text>

      <!-- approx_q -> policy_search -->
      <path
        d="M 848 370 L 882 370"
        fill="none"
        :stroke="edgeStroke('policy_search')"
        stroke-width="2"
        :stroke-dasharray="edgeDash('policy_search')"
        :marker-end="nodeStatus('policy_search') === 'locked' ? 'url(#st-arr-dim)' : 'url(#st-arr)'"
      />

      <!-- Nodes -->
      <g
        v-for="node in NODES"
        :key="node.id"
        :style="{ cursor: interactive ? 'pointer' : 'default' }"
        @click="selectNode(node.id)"
      >
        <rect
          :x="node.x"
          :y="node.y"
          :width="node.w"
          :height="node.h"
          rx="4"
          :fill="rectFill(node.id)"
          :stroke="rectStroke(node.id)"
          :stroke-width="rectStrokeWidth(node.id)"
          :stroke-dasharray="rectDash(node.id)"
        />
        <text
          :x="node.x + node.w / 2"
          :y="node.y + 27"
          text-anchor="middle"
          :fill="titleColor(node.id)"
          style="font-size: 18px; font-weight: 700;"
        >
          {{ node.title }}
        </text>
        <text
          :x="node.x + node.w / 2"
          :y="node.y + 52"
          text-anchor="middle"
          :fill="subColor(node.id)"
          style="font-size: 14.5px; font-weight: 500;"
        >
          {{ node.sub }}
        </text>

        <!-- Unlocked indicator dot -->
        <circle
          v-if="nodeStatus(node.id) === 'unlocked'"
          :cx="node.x + node.w - 13"
          :cy="node.y + 13"
          r="4.5"
          fill="#004B8D"
        />

        <!-- Next step pill -->
        <g v-if="nodeStatus(node.id) === 'next'">
          <rect
            :x="node.x + node.w - 66"
            :y="node.y - 10"
            width="62"
            height="19"
            rx="2"
            fill="#004B8D"
          />
          <text
            :x="node.x + node.w - 35"
            :y="node.y + 3"
            text-anchor="middle"
            fill="#FFFFFF"
            style="font-size: 11.5px; font-weight: 700;"
          >
            Sắp mở
          </text>
        </g>
      </g>
    </svg>

    <!-- Detail / Stage Summary Bar -->
    <div class="st-detail">
      <template v-if="interactive">
        <div class="st-detail-head">
          <strong>{{ selectedNode.title }}</strong>
          <span class="st-detail-tag">
            {{ selectedNode.part === 1 ? 'Phần 1' : 'Phần 2' }}
            <template v-if="stage !== 'overview'">
              · {{ nodeStatus(selectedNode.id) === 'unlocked' ? 'Đã mở khóa' : nodeStatus(selectedNode.id) === 'next' ? 'Bước tiếp theo' : 'Chưa học tới' }}
            </template>
          </span>
        </div>
        <div class="st-detail-body">
          <span><strong>Cần giải quyết:</strong> {{ selectedNode.barrier }}</span>
          <span class="st-sep">·</span>
          <span><strong>Ý tưởng:</strong> {{ selectedNode.coreIdea }}</span>
        </div>
      </template>
      <div v-else class="st-banner">{{ stageBanner }}</div>
    </div>
  </div>
</template>

<style scoped>
.st-wrap {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.st-svg {
  width: 100%;
  height: 392px;
  display: block;
}

.st-detail {
  padding: 10px 16px;
  background: var(--fit-tint);
  border-left: 3px solid var(--fit-blue);
  border-top: 1px solid var(--fit-rule-light);
  border-bottom: 1px solid var(--fit-rule-light);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.st-detail-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 19px;
  color: var(--fit-blue);
}

.st-detail-tag {
  font-size: 16px;
  font-weight: 600;
  color: var(--fit-muted);
}

.st-detail-body {
  font-size: 18px;
  line-height: 1.42;
  color: var(--fit-ink);
}

.st-sep {
  margin: 0 8px;
  color: var(--fit-subtle);
}

.st-banner {
  font-size: 20px;
  font-weight: 500;
  color: var(--fit-ink);
  line-height: 1.45;
}
</style>
