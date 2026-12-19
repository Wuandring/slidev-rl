export type CrossStateId = 'A' | 'B' | 'C' | 'D' | 'E';

export interface CrossEpisodeStep {
  from: CrossStateId;
  action: 'Đông' | 'Bắc' | 'Thoát';
  to: CrossStateId | 'X';
  reward: number;
}

export interface CrossEpisode {
  id: number;
  title: string;
  steps: CrossEpisodeStep[];
  returnsFrom: Partial<Record<CrossStateId, number>>;
}

/** Thứ tự 4 episode giống hệt CS188 L10 (Episode 4 là lượt trượt C → A). */
export const CROSS_EPISODES: readonly CrossEpisode[] = [
  {
    id: 1,
    title: 'Lượt 1',
    steps: [
      { from: 'B', action: 'Đông', to: 'C', reward: -1 },
      { from: 'C', action: 'Đông', to: 'D', reward: -1 },
      { from: 'D', action: 'Thoát', to: 'X', reward: 10 },
    ],
    returnsFrom: { B: 8, C: 9, D: 10 },
  },
  {
    id: 2,
    title: 'Lượt 2',
    steps: [
      { from: 'B', action: 'Đông', to: 'C', reward: -1 },
      { from: 'C', action: 'Đông', to: 'D', reward: -1 },
      { from: 'D', action: 'Thoát', to: 'X', reward: 10 },
    ],
    returnsFrom: { B: 8, C: 9, D: 10 },
  },
  {
    id: 3,
    title: 'Lượt 3',
    steps: [
      { from: 'E', action: 'Bắc', to: 'C', reward: -1 },
      { from: 'C', action: 'Đông', to: 'D', reward: -1 },
      { from: 'D', action: 'Thoát', to: 'X', reward: 10 },
    ],
    returnsFrom: { E: 8, C: 9, D: 10 },
  },
  {
    id: 4,
    title: 'Lượt 4',
    steps: [
      { from: 'E', action: 'Bắc', to: 'C', reward: -1 },
      { from: 'C', action: 'Đông', to: 'A', reward: -1 },
      { from: 'A', action: 'Thoát', to: 'X', reward: -10 },
    ],
    returnsFrom: { E: -12, C: -11, A: -10 },
  },
];

export const DIRECT_EVALUATION_VALUES: Record<CrossStateId, number> = {
  A: -10,
  B: 8,
  C: 4,
  D: 10,
  E: -2,
};

export interface TDWalkthroughState {
  stepIndex: 0 | 1 | 2 | 3;
  title: string;
  transitionLabel: string;
  from: CrossStateId | null;
  to: CrossStateId | null;
  reward: number | null;
  oldV: number | null;
  nextV: number | null;
  target: number | null;
  newV: number | null;
  values: Record<CrossStateId, number>;
  explanation: string;
}

/**
 * Computes exact deterministic TD sequence on CS188 L10 P29 Cross Map for a given alpha (gamma = 1).
 * Step 0: Initial V = { A:0, B:0, C:0, D:8, E:0 }
 * Step 1: B -> C (r = -2)
 * Step 2: C -> D (r = -2)
 * Step 3: B -> C again (r = -2) showing backward propagation from C to B
 */
export function computeTDSequence(alpha: number, gamma = 1): TDWalkthroughState[] {
  const v0: Record<CrossStateId, number> = { A: 0, B: 0, C: 0, D: 8, E: 0 };

  // Step 1: B -> C, r = -2
  const y1 = -2 + gamma * v0.C;
  const vb1 = v0.B + alpha * (y1 - v0.B);
  const v1: Record<CrossStateId, number> = { ...v0, B: vb1 };

  // Step 2: C -> D, r = -2
  const y2 = -2 + gamma * v1.D;
  const vc2 = v1.C + alpha * (y2 - v1.C);
  const v2: Record<CrossStateId, number> = { ...v1, C: vc2 };

  // Step 3: B -> C again, r = -2 (value from D now propagates into B!)
  const y3 = -2 + gamma * v2.C;
  const vb3 = v2.B + alpha * (y3 - v2.B);
  const v3: Record<CrossStateId, number> = { ...v2, B: vb3 };

  return [
    {
      stepIndex: 0,
      title: 'Ban đầu',
      transitionLabel: 'Chưa có bước mới (γ = 1)',
      from: null,
      to: null,
      reward: null,
      oldV: null,
      nextV: null,
      target: null,
      newV: null,
      values: v0,
      explanation: 'D đang có giá trị 8; A, B, C, E ban đầu bằng 0.',
    },
    {
      stepIndex: 1,
      title: 'Bước 1: B → C',
      transitionLabel: 'B → C, r = −2',
      from: 'B',
      to: 'C',
      reward: -2,
      oldV: v0.B,
      nextV: v0.C,
      target: y1,
      newV: vb1,
      values: v1,
      explanation: 'C đang bằng 0 nên mẫu xấu kéo V(B) xuống âm.',
    },
    {
      stepIndex: 2,
      title: 'Bước 2: C → D',
      transitionLabel: 'C → D, r = −2',
      from: 'C',
      to: 'D',
      reward: -2,
      oldV: v1.C,
      nextV: v1.D,
      target: y2,
      newV: vc2,
      values: v2,
      explanation: 'D có giá trị 8 nên dù r = −2, mục tiêu y = +6 kéo V(C) tăng lên.',
    },
    {
      stepIndex: 3,
      title: 'Bước 3: B → C lại',
      transitionLabel: 'B → C, r = −2 (lan truyền)',
      from: 'B',
      to: 'C',
      reward: -2,
      oldV: v2.B,
      nextV: v2.C,
      target: y3,
      newV: vb3,
      values: v3,
      explanation: 'Nhờ V(C) đã tăng ở bước 2, giá trị từ D bắt đầu lan ngược về B!',
    },
  ];
}
