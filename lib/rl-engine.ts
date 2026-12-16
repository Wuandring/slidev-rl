export const ROWS = 5;
export const COLS = 5;
export const START = 10; // (2, 0)
export const SMALL = 23; // (4, 3)
export const GOAL = 4; // (0, 4)
export const TRAP = 9; // (1, 4)
export const WALLS: readonly number[] = [11, 12, 17];

export const STEP_REWARD = -1;
export const SMALL_REWARD = 6;
export const GOAL_REWARD = 20;
export const TRAP_REWARD = -20;
export const OPTIMAL_REWARD = 15;
export const OPTIMAL_STEPS = 6;
export const MAX_STEPS = 100;

export const DEFAULT_ALPHA = 0.3;
export const DEFAULT_GAMMA = 0.95;
export const DEFAULT_SEED = 42;
export const EVAL_SEED = 31415;
export const EXPLORE_K = 20;
export const EXPLORE_CAP = 25;

export type Action = 0 | 1 | 2 | 3;
export type LearnMode = 'eps' | 'explore';

export const ACTION_META: ReadonlyArray<{
  id: Action;
  name: string;
  arrow: string;
  dr: number;
  dc: number;
}> = [
  { id: 0, name: 'Lên', arrow: '↑', dr: -1, dc: 0 },
  { id: 1, name: 'Phải', arrow: '→', dr: 0, dc: 1 },
  { id: 2, name: 'Xuống', arrow: '↓', dr: 1, dc: 0 },
  { id: 3, name: 'Trái', arrow: '←', dr: 0, dc: -1 },
];

export interface TransitionResult {
  next: number;
  reward: number;
  terminal: boolean;
}

export interface QUpdateResult {
  target: number;
  newQ: number;
}

export interface StepRecord {
  s: number;
  a: Action;
  explored: boolean;
  next: number;
  reward: number;
  terminal: boolean;
  oldQ: number;
  maxNext: number;
  target: number;
  newQ: number;
  episode: number;
  stepInEpisode: number;
  totalReward: number;
  done: boolean;
  truncated: boolean;
}

export interface EpisodeSummary {
  episode: number;
  total: number;
  steps: number;
  endState: number;
  goalReached: boolean;
  smallReached: boolean;
  trapHit: boolean;
  truncated: boolean;
}

export interface EvaluationResult {
  path: number[];
  actions: Action[];
  rewards: number[];
  total: number;
  steps: number;
  endState: number;
  goalReached: boolean;
  smallReached: boolean;
  trapHit: boolean;
  truncated: boolean;
}

export interface StrategyBenchmark {
  id: string;
  label: string;
  mode: LearnMode;
  epsilon: number;
  evalResult: EvaluationResult;
  meanLast50: number;
  totalRegret: number;
  rollingCurve: Array<{ episode: number; meanReward: number }>;
  policyArrows: Array<string>;
}

/** Deterministic LCG pseudo-random generator returning [0, 1). */
export function createRng(seed: number): () => number {
  let x = seed >>> 0;
  return () => {
    x = (1664525 * x + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

export function isTerminalState(s: number): boolean {
  return s === GOAL || s === TRAP || s === SMALL;
}

export function isWall(s: number): boolean {
  return WALLS.includes(s);
}

export function stateLabel(s: number): string {
  const r = Math.floor(s / COLS) + 1;
  const c = (s % COLS) + 1;
  return `(${r},${c})`;
}

/** Pure gridworld transition function matching Two-Goal 5x5 rules. */
export function transition(s: number, a: Action): TransitionResult {
  if (isTerminalState(s)) {
    return { next: s, reward: 0, terminal: true };
  }
  const row = Math.floor(s / COLS);
  const col = s % COLS;
  const { dr, dc } = ACTION_META[a];
  const nr = row + dr;
  const nc = col + dc;
  let next = nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS ? s : nr * COLS + nc;
  if (WALLS.includes(next)) {
    next = s;
  }
  if (next === GOAL) return { next, reward: GOAL_REWARD, terminal: true };
  if (next === TRAP) return { next, reward: TRAP_REWARD, terminal: true };
  if (next === SMALL) return { next, reward: SMALL_REWARD, terminal: true };
  return { next, reward: STEP_REWARD, terminal: false };
}

/** Computes TD target and updated Q-value; terminal states never bootstrap. */
export function computeQUpdate(
  oldQ: number,
  reward: number,
  maxNext: number,
  terminal: boolean,
  alpha: number,
  gamma: number
): QUpdateResult {
  const target = reward + (terminal ? 0 : gamma * maxNext);
  const newQ = oldQ + alpha * (target - oldQ);
  return { target, newQ };
}

export interface GridLearnerOptions {
  mode?: LearnMode;
  epsilon?: number;
  k?: number;
  alpha?: number;
  gamma?: number;
  seed?: number;
}

/** Deterministic tabular Q-learning & exploration-function learner. */
export class GridLearner {
  mode: LearnMode;
  epsilon: number;
  k: number;
  alpha: number;
  gamma: number;
  seed: number;

  private rng!: () => number;
  q!: number[][];
  visits!: number[][];
  history!: EpisodeSummary[];
  last!: StepRecord | null;
  state!: number;
  total!: number;
  steps!: number;
  done!: boolean;
  episodeCount!: number;

  constructor(options: GridLearnerOptions = {}) {
    this.mode = options.mode ?? 'eps';
    this.epsilon = options.epsilon ?? 0.2;
    this.k = options.k ?? EXPLORE_K;
    this.alpha = options.alpha ?? DEFAULT_ALPHA;
    this.gamma = options.gamma ?? DEFAULT_GAMMA;
    this.seed = options.seed ?? DEFAULT_SEED;
    this.reset(this.seed);
  }

  reset(seed = this.seed): void {
    this.seed = seed;
    this.rng = createRng(seed);
    this.q = Array.from({ length: ROWS * COLS }, () => [0, 0, 0, 0]);
    this.visits = Array.from({ length: ROWS * COLS }, () => [0, 0, 0, 0]);
    this.history = [];
    this.last = null;
    this.episodeCount = 0;
    this.newEpisode();
  }

  newEpisode(): void {
    this.state = START;
    this.total = 0;
    this.steps = 0;
    this.done = false;
  }

  fVal(s: number, a: Action): number {
    const n = this.visits[s][a];
    return n === 0 ? EXPLORE_CAP : this.q[s][a] + this.k / n;
  }

  chooseAction(
    s: number,
    isEval: boolean,
    rngFn: () => number = this.rng
  ): { action: Action; explored: boolean } {
    if (!isEval && this.mode === 'eps' && rngFn() < this.epsilon) {
      return { action: Math.floor(rngFn() * 4) as Action, explored: true };
    }
    const scores = ([0, 1, 2, 3] as Action[]).map((a) =>
      !isEval && this.mode === 'explore' ? this.fVal(s, a) : this.q[s][a]
    );
    const best = Math.max(...scores);
    const candidates = ([0, 1, 2, 3] as Action[]).filter(
      (a) => Math.abs(scores[a] - best) < 1e-9
    );
    const picked = candidates[Math.floor(rngFn() * candidates.length)];
    return { action: picked, explored: false };
  }

  step(): StepRecord {
    if (this.done) {
      this.newEpisode();
    }
    const s = this.state;
    const { action: a, explored } = this.chooseAction(s, false, this.rng);
    const t = transition(s, a);
    const oldQ = this.q[s][a];
    const maxNext =
      this.mode === 'explore'
        ? Math.max(
            ...([0, 1, 2, 3] as Action[]).map((ap) =>
              Math.min(EXPLORE_CAP, this.fVal(t.next, ap))
            )
          )
        : Math.max(...this.q[t.next]);

    const { target, newQ } = computeQUpdate(
      oldQ,
      t.reward,
      maxNext,
      t.terminal,
      this.alpha,
      this.gamma
    );

    this.q[s][a] = newQ;
    this.visits[s][a]++;
    this.state = t.next;
    this.total += t.reward;
    this.steps++;

    const truncated = !t.terminal && this.steps >= MAX_STEPS;
    this.done = t.terminal || truncated;

    if (this.done) {
      this.episodeCount++;
      this.history.push({
        episode: this.episodeCount,
        total: this.total,
        steps: this.steps,
        endState: t.next,
        goalReached: t.next === GOAL,
        smallReached: t.next === SMALL,
        trapHit: t.next === TRAP,
        truncated,
      });
    }

    const record: StepRecord = {
      s,
      a,
      explored,
      next: t.next,
      reward: t.reward,
      terminal: t.terminal,
      oldQ,
      maxNext,
      target,
      newQ,
      episode: this.done ? this.episodeCount : this.episodeCount + 1,
      stepInEpisode: this.steps,
      totalReward: this.total,
      done: this.done,
      truncated,
    };
    this.last = record;
    return record;
  }

  trainEpisodes(n: number): EpisodeSummary[] {
    const startIdx = this.history.length;
    for (let i = 0; i < n; i++) {
      this.newEpisode();
      while (!this.done) {
        this.step();
      }
    }
    return this.history.slice(startIdx);
  }

  /** Evaluates frozen greedy policy without mutating Q, visits, history, or training RNG. */
  evaluate(evalSeed = EVAL_SEED): EvaluationResult {
    const erand = createRng(evalSeed);
    let s = START;
    let total = 0;
    const path: number[] = [START];
    const actions: Action[] = [];
    const rewards: number[] = [];

    for (let k = 0; k < MAX_STEPS; k++) {
      const { action } = this.chooseAction(s, true, erand);
      const t = transition(s, action);
      actions.push(action);
      rewards.push(t.reward);
      total += t.reward;
      s = t.next;
      path.push(s);
      if (t.terminal) {
        return {
          path,
          actions,
          rewards,
          total,
          steps: k + 1,
          endState: s,
          goalReached: s === GOAL,
          smallReached: s === SMALL,
          trapHit: s === TRAP,
          truncated: false,
        };
      }
    }

    return {
      path,
      actions,
      rewards,
      total,
      steps: MAX_STEPS,
      endState: s,
      goalReached: false,
      smallReached: false,
      trapHit: false,
      truncated: true,
    };
  }

  /** Returns '?' when tied/unexplored, or arrow of strictly unique/leading action. */
  policyArrowAt(s: number): string {
    if (isWall(s)) return '#';
    if (s === GOAL) return '+20';
    if (s === SMALL) return '+6';
    if (s === TRAP) return '−20';
    const scores = this.q[s];
    const maxVal = Math.max(...scores);
    const minVal = Math.min(...scores);
    if (Math.abs(maxVal - minVal) < 1e-6) return '?';
    const best = ([0, 1, 2, 3] as Action[]).filter(
      (a) => Math.abs(scores[a] - maxVal) < 1e-6
    );
    if (best.length > 1) return '?';
    return ACTION_META[best[0]].arrow;
  }

  clone(): GridLearner {
    const copy = new GridLearner({
      mode: this.mode,
      epsilon: this.epsilon,
      k: this.k,
      alpha: this.alpha,
      gamma: this.gamma,
      seed: this.seed,
    });
    copy.q = this.q.map((row) => [...row]);
    copy.visits = this.visits.map((row) => [...row]);
    copy.history = this.history.map((h) => ({ ...h }));
    copy.last = this.last ? { ...this.last } : null;
    copy.state = this.state;
    copy.total = this.total;
    copy.steps = this.steps;
    copy.done = this.done;
    copy.episodeCount = this.episodeCount;
    return copy;
  }
}

/** Positions a learner right at cell (0,3)=3 so the next step enters GOAL=4 (+20). */
export function createNearGoalCheckpoint(): GridLearner {
  const learner = new GridLearner({ mode: 'eps', epsilon: 0.0, seed: DEFAULT_SEED });
  learner.trainEpisodes(3);
  // Seed a clean partial run ending right next to Goal so the presenter can demonstrate +20 terminal update & backup
  learner.newEpisode();
  learner.state = 3; // (0, 3) adjacent to GOAL=4
  learner.steps = 5;
  learner.total = -5;
  learner.q[3][1] = 0; // Ensure Q((0,3), Phải) starts clean or shows a vivid jump to +6.0+
  learner.q[3][0] = -1.2;
  learner.q[3][2] = -1.0;
  learner.q[3][3] = -1.1;
  return learner;
}

/** Runs all 4 exploration strategies cleanly from seed=42 for Slide 21 comparison. */
export function runExplorationBenchmark(episodes = 500): StrategyBenchmark[] {
  const specs: Array<{ id: string; label: string; mode: LearnMode; epsilon: number }> = [
    { id: 'eps-0', label: 'ε = 0 (Chỉ khai thác)', mode: 'eps', epsilon: 0 },
    { id: 'eps-0.2', label: 'ε = 0.2 (Cân bằng)', mode: 'eps', epsilon: 0.2 },
    { id: 'eps-0.8', label: 'ε = 0.8 (Thử quá nhiều)', mode: 'eps', epsilon: 0.8 },
    { id: 'explore', label: 'f(u,n) = u + k/n (Tối ưu)', mode: 'explore', epsilon: 0 },
  ];

  return specs.map((spec) => {
    const learner = new GridLearner({
      mode: spec.mode,
      epsilon: spec.epsilon,
      seed: DEFAULT_SEED,
    });
    learner.trainEpisodes(episodes);
    const evalResult = learner.evaluate(EVAL_SEED);
    const last50 = learner.history.slice(-50);
    const meanLast50 =
      last50.reduce((sum, h) => sum + h.total, 0) / Math.max(1, last50.length);
    const totalRegret = Math.round(
      learner.history.reduce((sum, h) => sum + (OPTIMAL_REWARD - h.total), 0)
    );

    const windowSize = 25;
    const rollingCurve: Array<{ episode: number; meanReward: number }> = [];
    for (let i = 0; i < learner.history.length; i += 10) {
      const start = Math.max(0, i - windowSize + 1);
      const slice = learner.history.slice(start, i + 1);
      const avg = slice.reduce((s, h) => s + h.total, 0) / slice.length;
      rollingCurve.push({ episode: i + 1, meanReward: avg });
    }
    // Ensure final episode point is included
    if (rollingCurve.at(-1)?.episode !== episodes && learner.history.length > 0) {
      const slice = learner.history.slice(-windowSize);
      rollingCurve.push({
        episode: learner.history.length,
        meanReward: slice.reduce((s, h) => s + h.total, 0) / slice.length,
      });
    }

    const policyArrows = Array.from({ length: ROWS * COLS }, (_, s) =>
      learner.policyArrowAt(s)
    );

    return {
      id: spec.id,
      label: spec.label,
      mode: spec.mode,
      epsilon: spec.epsilon,
      evalResult,
      meanLast50,
      totalRegret,
      rollingCurve,
      policyArrows,
    };
  });
}
