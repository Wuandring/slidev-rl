import { ACTION_META, type Action } from './rl-engine';

export interface Pos {
  r: number;
  c: number;
}

export interface PacmanMap {
  id: string;
  label: string;
  subtitle: string;
  agentStart: Pos;
  foods: Pos[];
  ghost: Pos;
  walls: Pos[];
  isDeadEndDemo?: boolean;
}

export interface ApproxActionEval {
  action: Action;
  name: string;
  arrow: string;
  blocked: boolean;
  nextPos: Pos;
  features: [number, number, number]; // [f0=1, f1=foodProximity, f2=ghostProximity]
  qValue: number;
}

export const APPROX_MAPS: readonly PacmanMap[] = [
  {
    id: 'map1',
    label: 'Bản đồ 1',
    subtitle: 'Trạng thái quen — mồi ở góc trên phải',
    agentStart: { r: 2, c: 1 },
    foods: [{ r: 0, c: 4 }],
    ghost: { r: 3, c: 2 },
    walls: [
      { r: 1, c: 1 },
      { r: 1, c: 3 },
      { r: 3, c: 1 },
    ],
  },
  {
    id: 'map2',
    label: 'Bản đồ 2 (Mới)',
    subtitle: 'Chưa từng gặp — mồi và ma đổi vị trí',
    agentStart: { r: 3, c: 3 },
    foods: [{ r: 1, c: 0 }],
    ghost: { r: 2, c: 3 },
    walls: [
      { r: 2, c: 1 },
      { r: 3, c: 1 },
      { r: 1, c: 3 },
    ],
  },
  {
    id: 'map3',
    label: 'Bản đồ 3 (Mới)',
    subtitle: '2 chấm mồi — tự chọn hướng né ma, ăn mồi gần',
    agentStart: { r: 2, c: 2 },
    foods: [
      { r: 0, c: 1 },
      { r: 4, c: 4 },
    ],
    ghost: { r: 2, c: 3 },
    walls: [
      { r: 1, c: 2 },
      { r: 3, c: 2 },
    ],
  },
  {
    id: 'deadend',
    label: 'Hạn chế: Ngõ cụt',
    subtitle: 'Đi Lên (ngõ cụt) và Xuống (đường mở) có f giống hệt nhau nên Q bằng nhau!',
    agentStart: { r: 2, c: 2 },
    foods: [{ r: 2, c: 4 }],
    ghost: { r: 2, c: 0 },
    walls: [
      { r: 0, c: 2 },
      { r: 1, c: 1 },
      { r: 1, c: 3 },
      { r: 2, c: 3 },
    ],
    isDeadEndDemo: true,
  },
];

export const DEFAULT_APPROX_WEIGHTS: readonly [number, number, number] = [0.5, 4.0, -5.0];

export function samePos(a: Pos, b: Pos): boolean {
  return a.r === b.r && a.c === b.c;
}

export function manhattan(a: Pos, b: Pos): number {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c);
}

/** Computes features [1, 1/(1+d_food), 1/(1+d_ghost)] for taking action `a` from `agentPos`. */
export function computeApproxFeatures(
  map: PacmanMap,
  agentPos: Pos,
  foods: Pos[],
  action: Action
): { blocked: boolean; nextPos: Pos; features: [number, number, number] } {
  const { dr, dc } = ACTION_META[action];
  const nr = agentPos.r + dr;
  const nc = agentPos.c + dc;
  const outOfBounds = nr < 0 || nr >= 5 || nc < 0 || nc >= 5;
  const hitWall = !outOfBounds && map.walls.some((w) => w.r === nr && w.c === nc);
  const blocked = outOfBounds || hitWall;
  const nextPos: Pos = blocked ? { ...agentPos } : { r: nr, c: nc };

  const minFoodDist =
    foods.length === 0
      ? 8
      : Math.min(...foods.map((f) => manhattan(nextPos, f)));
  const ghostDist = manhattan(nextPos, map.ghost);

  const f0 = 1;
  const f1 = 1 / (1 + minFoodDist);
  const f2 = 1 / (1 + ghostDist);

  return { blocked, nextPos, features: [f0, f1, f2] };
}

export function dotProduct(
  weights: readonly [number, number, number],
  features: readonly [number, number, number]
): number {
  return weights[0] * features[0] + weights[1] * features[1] + weights[2] * features[2];
}

export function evaluateApproxActions(
  map: PacmanMap,
  agentPos: Pos,
  foods: Pos[],
  weights: readonly [number, number, number]
): { actions: ApproxActionEval[]; bestAction: Action } {
  const actions: ApproxActionEval[] = ([0, 1, 2, 3] as Action[]).map((action) => {
    const { blocked, nextPos, features } = computeApproxFeatures(map, agentPos, foods, action);
    const qValue = dotProduct(weights, features);
    return {
      action,
      name: ACTION_META[action].name,
      arrow: ACTION_META[action].arrow,
      blocked,
      nextPos,
      features,
      qValue,
    };
  });

  // Prefer unblocked actions if all tied, otherwise pick highest Q among legal actions (or all)
  const legal = actions.filter((a) => !a.blocked);
  const pool = legal.length > 0 ? legal : actions;
  let best = pool[0];
  for (const cand of pool) {
    if (cand.qValue > best.qValue + 1e-9) {
      best = cand;
    }
  }
  return { actions, bestAction: best.action };
}

/** Deterministic "Bị Ma Bắt" weight-update walkthrough for Slide 26. */
export function computeApproxWalkthroughExample() {
  const f: [number, number, number] = [1, 0, 2];
  const oldW: [number, number, number] = [1, 2, -0.5];
  const r = -10;
  const alpha = 0.1;
  const oldQ = dotProduct(oldW, f); // 1*1 + 2*0 + (-0.5)*2 = 0
  const target = r; // terminal => y = r = -10
  const delta = target - oldQ; // -10
  const newW: [number, number, number] = [
    oldW[0] + alpha * delta * f[0], // 1 + 0.1*(-10)*1 = 0
    oldW[1] + alpha * delta * f[1], // 2 + 0.1*(-10)*0 = 2
    oldW[2] + alpha * delta * f[2], // -0.5 + 0.1*(-10)*2 = -2.5
  ];
  const newQ = dotProduct(newW, f); // 0*1 + 2*0 + (-2.5)*2 = -5.0
  return { f, oldW, r, alpha, oldQ, target, delta, newW, newQ };
}
